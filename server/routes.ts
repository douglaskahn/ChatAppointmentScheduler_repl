import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertServiceSchema, insertBusinessSettingsSchema, insertAppointmentSchema } from "@shared/schema";
import { openai } from "./openai-client";
import { getUncachableGoogleCalendarClient } from "./google-calendar";
import { getUncachableGmailClient } from "./gmail";
import { getTwilioClient, getTwilioFromPhoneNumber } from "./twilio";
import { randomBytes } from "crypto";

export async function registerRoutes(app: Express): Promise<Server> {
  // Services endpoints
  app.get("/api/services", async (req: Request, res: Response) => {
    try {
      const services = await storage.getServices();
      res.json(services);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/services/:id", async (req: Request, res: Response) => {
    try {
      const service = await storage.getService(req.params.id);
      if (!service) {
        return res.status(404).json({ error: "Service not found" });
      }
      res.json(service);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/services", async (req: Request, res: Response) => {
    try {
      const validatedData = insertServiceSchema.parse(req.body);
      const service = await storage.createService(validatedData);
      res.json(service);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.patch("/api/services/:id", async (req: Request, res: Response) => {
    try {
      const service = await storage.updateService(req.params.id, req.body);
      res.json(service);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/services/:id", async (req: Request, res: Response) => {
    try {
      await storage.deleteService(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Business Settings endpoints
  app.get("/api/settings", async (req: Request, res: Response) => {
    try {
      const settings = await storage.getSettings();
      res.json(settings);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/settings", async (req: Request, res: Response) => {
    try {
      const validatedData = insertBusinessSettingsSchema.parse(req.body);
      const settings = await storage.upsertSettings(validatedData);
      res.json(settings);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Appointments endpoints
  app.get("/api/appointments", async (req: Request, res: Response) => {
    try {
      const appointments = await storage.getAppointments();
      res.json(appointments);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/appointments/:id", async (req: Request, res: Response) => {
    try {
      const appointment = await storage.getAppointment(req.params.id);
      if (!appointment) {
        return res.status(404).json({ error: "Appointment not found" });
      }
      res.json(appointment);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Chat conversation endpoint - handles the AI-powered chat flow
  app.post("/api/chat", async (req: Request, res: Response) => {
    try {
      const { sessionId, message, conversationState } = req.body;

      // Get or create chat session
      let session = sessionId ? await storage.getChatSession(sessionId) : null;
      
      if (!session) {
        session = await storage.createChatSession({
          conversationState: conversationState || { step: "welcome" },
        });
      }

      const state = session.conversationState as any;
      const services = await storage.getServices();
      const activeServices = services.filter(s => s.isActive);

      // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
      const systemPrompt = `You are an appointment scheduling assistant. Your goal is to help users book appointments naturally and efficiently.
      
Available services: ${activeServices.map(s => `${s.name} (${s.duration} minutes)`).join(", ")}

Current conversation step: ${state.step}
Collected information: ${JSON.stringify(state, null, 2)}

Guide the user through these steps:
1. Service selection
2. Collect name
3. Collect email
4. Collect phone number
5. Collect address (optional but recommended)
6. Date preference
7. Time selection
8. Confirm appointment

Be conversational, friendly, and efficient. Extract information from natural language responses.
Respond with JSON in this format:
{
  "message": "Your response to the user",
  "nextStep": "service|name|email|phone|address|date|time|confirm",
  "extractedData": { "key": "value" },
  "options": [{"label": "Option", "value": "value"}] // if providing choices
}`;

      const completion = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: message },
        ],
        response_format: { type: "json_object" },
        max_completion_tokens: 1000,
      });

      // Debug log to see the raw response structure
      console.log("OpenAI raw response:", JSON.stringify(completion.choices[0].message, null, 2));

      // GPT-5 with json_object format returns structured data in message.parsed or content array
      let aiResponse;
      const responseMessage = completion.choices[0].message;
      
      if (responseMessage.parsed) {
        // Use parsed field if available (GPT-5 structured outputs)
        aiResponse = responseMessage.parsed;
      } else if (Array.isArray(responseMessage.content)) {
        // Content might be an array - join all text parts
        const textContent = responseMessage.content.map((part: any) => part.text || '').join('');
        aiResponse = JSON.parse(textContent || "{}");
      } else {
        // Fallback to string content
        aiResponse = JSON.parse(responseMessage.content || "{}");
      }

      // Ensure we have a message
      if (!aiResponse.message || aiResponse.message.trim() === "") {
        console.warn("AI response missing or empty message field. Full response:", aiResponse);
        aiResponse.message = "I'm sorry, I didn't quite understand that. Could you please rephrase?";
      }

      // Update conversation state
      const updatedState = {
        ...state,
        step: aiResponse.nextStep || state.step,
        ...aiResponse.extractedData,
      };

      await storage.updateChatSession(session.id, {
        conversationState: updatedState,
      });

      console.log("Chat response:", {
        message: aiResponse.message,
        nextStep: aiResponse.nextStep,
        options: aiResponse.options?.length || 0,
      });

      res.json({
        sessionId: session.id,
        message: aiResponse.message,
        options: aiResponse.options || [],
        conversationState: updatedState,
      });
    } catch (error: any) {
      console.error("Chat error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Check calendar availability
  app.post("/api/calendar/availability", async (req: Request, res: Response) => {
    try {
      const { date, serviceId } = req.body;
      const settings = await storage.getSettings();
      const service = await storage.getService(serviceId);

      if (!settings?.calendarId) {
        return res.status(400).json({ error: "Calendar not configured" });
      }

      if (!service) {
        return res.status(404).json({ error: "Service not found" });
      }

      const calendar = await getUncachableGoogleCalendarClient();
      
      // Get events for the specified date
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      const response = await calendar.events.list({
        calendarId: settings.calendarId,
        timeMin: startOfDay.toISOString(),
        timeMax: endOfDay.toISOString(),
        singleEvents: true,
        orderBy: 'startTime',
      });

      const bookedSlots = response.data.items || [];

      // Generate available time slots based on working hours
      const [startHour, startMinute] = settings.workingHoursStart.split(':').map(Number);
      const [endHour, endMinute] = settings.workingHoursEnd.split(':').map(Number);

      const slots = [];
      const slotDuration = service.duration;
      
      for (let hour = startHour; hour < endHour; hour++) {
        for (let minute = 0; minute < 60; minute += slotDuration) {
          if (hour === endHour && minute >= endMinute) break;
          
          const slotTime = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
          const slotDate = new Date(date);
          slotDate.setHours(hour, minute, 0, 0);
          
          // Check if slot conflicts with booked appointments
          const isBooked = bookedSlots.some((event: any) => {
            const eventStart = new Date(event.start.dateTime || event.start.date);
            const eventEnd = new Date(event.end.dateTime || event.end.date);
            const slotEnd = new Date(slotDate.getTime() + slotDuration * 60000);
            
            return (slotDate >= eventStart && slotDate < eventEnd) ||
                   (slotEnd > eventStart && slotEnd <= eventEnd);
          });

          if (!isBooked) {
            slots.push({
              time: slotTime,
              dateTime: slotDate.toISOString(),
            });
          }
        }
      }

      res.json({ availableSlots: slots });
    } catch (error: any) {
      console.error("Availability error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Create appointment with calendar event and notifications
  app.post("/api/appointments", async (req: Request, res: Response) => {
    try {
      const { serviceId, customerName, customerEmail, customerPhone, customerAddress, scheduledAt } = req.body;

      // Generate unique appointment ID
      const appointmentId = `APT-${randomBytes(4).toString('hex').toUpperCase()}`;

      const service = await storage.getService(serviceId);
      const settings = await storage.getSettings();

      if (!service) {
        return res.status(404).json({ error: "Service not found" });
      }

      // Create Google Calendar event
      let googleEventId = null;
      if (settings?.calendarId) {
        try {
          const calendar = await getUncachableGoogleCalendarClient();
          const startTime = new Date(scheduledAt);
          const endTime = new Date(startTime.getTime() + service.duration * 60000);

          const event = await calendar.events.insert({
            calendarId: settings.calendarId,
            requestBody: {
              summary: `${service.name} - ${customerName}`,
              description: `Appointment ID: ${appointmentId}\nCustomer: ${customerName}\nEmail: ${customerEmail}\nPhone: ${customerPhone}\nAddress: ${customerAddress || 'N/A'}`,
              start: { dateTime: startTime.toISOString() },
              end: { dateTime: endTime.toISOString() },
              extendedProperties: {
                private: {
                  appointmentId: appointmentId,
                  status: 'confirmed',
                },
              },
            },
          });

          googleEventId = event.data.id || null;
        } catch (error) {
          console.error("Calendar creation error:", error);
        }
      }

      // Create appointment in database
      const appointment = await storage.createAppointment({
        appointmentId,
        serviceId,
        customerName,
        customerEmail,
        customerPhone,
        customerAddress: customerAddress || null,
        scheduledAt: new Date(scheduledAt),
        status: "confirmed",
        googleEventId,
      });

      // Send email confirmation to customer
      try {
        const gmail = await getUncachableGmailClient();
        const emailContent = `Subject: Appointment Confirmation - ${appointmentId}
To: ${customerEmail}
Content-Type: text/html; charset=utf-8

<!DOCTYPE html>
<html>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
  <h2 style="color: #3b82f6;">Appointment Confirmed!</h2>
  <p>Dear ${customerName},</p>
  <p>Your appointment has been successfully scheduled.</p>
  
  <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
    <h3 style="margin-top: 0;">Appointment Details</h3>
    <p><strong>Appointment ID:</strong> ${appointmentId}</p>
    <p><strong>Service:</strong> ${service.name}</p>
    <p><strong>Date & Time:</strong> ${new Date(scheduledAt).toLocaleString()}</p>
    <p><strong>Duration:</strong> ${service.duration} minutes</p>
  </div>
  
  <p>Please keep your appointment ID for reference. If you need to reschedule or cancel, please contact us with this ID.</p>
  <p>We look forward to seeing you!</p>
  <p>Best regards,<br>${settings?.businessName || 'Your Business'}</p>
</body>
</html>`;

        const encodedEmail = Buffer.from(emailContent).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

        await gmail.users.messages.send({
          userId: 'me',
          requestBody: {
            raw: encodedEmail,
          },
        });
      } catch (error) {
        console.error("Email send error:", error);
      }

      // Send SMS to customer
      try {
        const twilioClient = await getTwilioClient();
        const fromNumber = await getTwilioFromPhoneNumber();

        await twilioClient.messages.create({
          body: `Appointment Confirmed! ID: ${appointmentId}\nService: ${service.name}\nDate: ${new Date(scheduledAt).toLocaleString()}\nThank you for booking with us!`,
          from: fromNumber,
          to: customerPhone,
        });
      } catch (error) {
        console.error("SMS send error:", error);
      }

      // Notify business contacts
      if (settings) {
        // Email notifications
        for (const email of settings.notificationEmails || []) {
          try {
            const gmail = await getUncachableGmailClient();
            const notificationContent = `Subject: New Appointment - ${appointmentId}
To: ${email}
Content-Type: text/html; charset=utf-8

<!DOCTYPE html>
<html>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
  <h2 style="color: #3b82f6;">New Appointment Booked</h2>
  <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
    <p><strong>Appointment ID:</strong> ${appointmentId}</p>
    <p><strong>Service:</strong> ${service.name}</p>
    <p><strong>Customer:</strong> ${customerName}</p>
    <p><strong>Email:</strong> ${customerEmail}</p>
    <p><strong>Phone:</strong> ${customerPhone}</p>
    <p><strong>Address:</strong> ${customerAddress || 'N/A'}</p>
    <p><strong>Scheduled:</strong> ${new Date(scheduledAt).toLocaleString()}</p>
  </div>
</body>
</html>`;

            const encodedNotification = Buffer.from(notificationContent).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

            await gmail.users.messages.send({
              userId: 'me',
              requestBody: {
                raw: encodedNotification,
              },
            });
          } catch (error) {
            console.error("Business email notification error:", error);
          }
        }

        // SMS notifications
        for (const phone of settings.notificationPhones || []) {
          try {
            const twilioClient = await getTwilioClient();
            const fromNumber = await getTwilioFromPhoneNumber();

            await twilioClient.messages.create({
              body: `New Appointment!\nID: ${appointmentId}\nCustomer: ${customerName}\nService: ${service.name}\nTime: ${new Date(scheduledAt).toLocaleString()}`,
              from: fromNumber,
              to: phone,
            });
          } catch (error) {
            console.error("Business SMS notification error:", error);
          }
        }
      }

      res.json(appointment);
    } catch (error: any) {
      console.error("Appointment creation error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Update appointment (for cancellation)
  app.patch("/api/appointments/:id", async (req: Request, res: Response) => {
    try {
      const appointment = await storage.getAppointment(req.params.id);
      if (!appointment) {
        return res.status(404).json({ error: "Appointment not found" });
      }

      // If cancelling, update Google Calendar event
      if (req.body.status === "cancelled" && appointment.googleEventId) {
        try {
          const settings = await storage.getSettings();
          if (settings?.calendarId) {
            const calendar = await getUncachableGoogleCalendarClient();
            await calendar.events.patch({
              calendarId: settings.calendarId,
              eventId: appointment.googleEventId,
              requestBody: {
                summary: `[CANCELLED] ${appointment.customerName}`,
              },
            });
          }
        } catch (error) {
          console.error("Calendar update error:", error);
        }
      }

      const updated = await storage.updateAppointment(req.params.id, req.body);
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
