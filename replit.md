# AppointmentBot - AI-Powered Scheduling Assistant

## Overview
AppointmentBot is a conversational AI-powered appointment scheduling tool designed for small business websites. It uses natural language processing to guide customers through booking appointments, automatically checking calendar availability, and sending confirmations via email and SMS.

## Key Features
- **AI-Powered Chat Interface**: Natural conversation flow using OpenAI GPT-5
- **Google Calendar Integration**: Real-time availability checking and event management
- **Automated Notifications**: Email (Gmail) and SMS (Twilio) confirmations
- **Admin Dashboard**: Manage services, view appointments, configure business settings
- **Unique Appointment IDs**: Each booking gets a trackable identifier (APT-XXXXXXXX)
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Dark Mode Support**: Complete theme switching capability

## Architecture

### Frontend (React + TypeScript)
- **Pages**:
  - `/` - Landing page with chat widget
  - `/admin` - Admin dashboard for managing services and appointments
- **Key Components**:
  - `ChatWidget` - Main conversational interface with AI-powered responses
  - `ThemeProvider` - Dark/light mode management
  - Admin panels for services, appointments, and settings

### Backend (Express + PostgreSQL)
- **Database Models**:
  - `services` - Services offered by the business
  - `businessSettings` - Business configuration (calendar ID, notifications, working hours)
  - `appointments` - Scheduled appointments with customer details
  - `chatSessions` - Conversation state tracking

- **API Endpoints**:
  - `POST /api/chat` - AI conversation processing
  - `GET/POST /api/services` - Service management
  - `GET/POST /api/appointments` - Appointment CRUD
  - `POST /api/calendar/availability` - Check calendar slots
  - `GET/POST /api/settings` - Business settings

### Integrations
1. **OpenAI (GPT-5)**: Powers the conversational AI for natural appointment booking
2. **Google Calendar**: Real-time availability checking and event creation
3. **Gmail**: Sends appointment confirmations to customers
4. **Twilio**: SMS notifications to customers and business contacts
5. **PostgreSQL**: Data persistence for all entities

## Conversation Flow
1. **Welcome** - Greet user and show available services
2. **Service Selection** - User chooses a service
3. **Information Collection** - AI naturally extracts:
   - Name
   - Email
   - Phone number
   - Address (optional)
4. **Date/Time Selection** - Check availability and offer slots
5. **Confirmation** - Create appointment, send notifications

## Setup Requirements

### Environment Variables
- `DATABASE_URL` - PostgreSQL connection string (auto-configured)
- `OPENAI_API_KEY` - OpenAI API key for GPT-5
- `SESSION_SECRET` - Session encryption key

### External Integrations (via Replit Connectors)
- Google Calendar connection (authorized)
- Gmail connection (authorized)
- Twilio connection (authorized)

## Admin Dashboard Features
- **Services Tab**: Create, edit, toggle active status, delete services
- **Appointments Tab**: View all bookings with customer details
- **Settings Tab**: Configure business info, calendar ID, working hours, notification contacts

## Database Schema
All tables use UUID primary keys. Run `npm run db:push` to sync schema changes.

## Recent Changes
- Implemented complete AI chat flow with OpenAI GPT-5
- Added Google Calendar availability checking and event creation
- Integrated Gmail for email confirmations
- Integrated Twilio for SMS notifications
- Created admin dashboard with full CRUD operations
- Added theme switching (dark/light mode)
- Configured all external service integrations

## Development Workflow
1. Start server: `npm run dev` (auto-configured workflow)
2. Database changes: `npm run db:push`
3. Access admin: Navigate to `/admin`
4. Test chat: Click the chat bubble on homepage

## User Preferences
- Professional, clean design following Material Design principles
- Chat-focused interface with conversational UX
- Emphasis on trust and security for user data
- Mobile-first responsive approach
