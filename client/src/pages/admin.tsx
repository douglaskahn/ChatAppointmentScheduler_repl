import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Settings, Calendar, Clock, Edit2, Trash2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { ThemeToggle } from "@/components/theme-toggle";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Service, BusinessSettings } from "@shared/schema";
import { queryClient, apiRequest } from "@/lib/queryClient";

export default function AdminPage() {
  const { toast } = useToast();
  const [isServiceDialogOpen, setIsServiceDialogOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);

  const { data: services = [] } = useQuery<Service[]>({
    queryKey: ["/api/services"],
  });

  const { data: settings } = useQuery<BusinessSettings>({
    queryKey: ["/api/settings"],
  });

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b bg-card">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-md bg-primary flex items-center justify-center">
              <Calendar className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-semibold" data-testid="text-app-title">
                AppointmentBot Admin
              </h1>
              <p className="text-xs text-muted-foreground">Manage your scheduling system</p>
            </div>
          </div>
          <ThemeToggle />
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        <Tabs defaultValue="services" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-3">
            <TabsTrigger value="services" data-testid="tab-services">
              <Calendar className="h-4 w-4 mr-2" />
              Services
            </TabsTrigger>
            <TabsTrigger value="appointments" data-testid="tab-appointments">
              <Clock className="h-4 w-4 mr-2" />
              Appointments
            </TabsTrigger>
            <TabsTrigger value="settings" data-testid="tab-settings">
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </TabsTrigger>
          </TabsList>

          {/* Services Tab */}
          <TabsContent value="services" className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-semibold">Services</h2>
                <p className="text-muted-foreground">Manage the services you offer</p>
              </div>
              <Dialog open={isServiceDialogOpen} onOpenChange={setIsServiceDialogOpen}>
                <DialogTrigger asChild>
                  <Button data-testid="button-add-service">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Service
                  </Button>
                </DialogTrigger>
                <ServiceDialog
                  service={editingService}
                  onClose={() => {
                    setIsServiceDialogOpen(false);
                    setEditingService(null);
                  }}
                />
              </Dialog>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {services.map((service) => (
                <ServiceCard
                  key={service.id}
                  service={service}
                  onEdit={(s) => {
                    setEditingService(s);
                    setIsServiceDialogOpen(true);
                  }}
                />
              ))}
              {services.length === 0 && (
                <Card className="col-span-full p-12">
                  <div className="text-center space-y-3">
                    <Calendar className="h-12 w-12 mx-auto text-muted-foreground" />
                    <h3 className="text-lg font-medium">No services yet</h3>
                    <p className="text-muted-foreground text-sm">
                      Add your first service to start accepting appointments
                    </p>
                  </div>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Appointments Tab */}
          <TabsContent value="appointments" className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold">Appointments</h2>
              <p className="text-muted-foreground">View and manage all appointments</p>
            </div>
            <AppointmentsList />
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold">Business Settings</h2>
              <p className="text-muted-foreground">Configure your business information and preferences</p>
            </div>
            <SettingsForm settings={settings} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

function ServiceCard({
  service,
  onEdit,
}: {
  service: Service;
  onEdit: (service: Service) => void;
}) {
  const { toast } = useToast();

  const toggleActiveMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("PATCH", `/api/services/${service.id}`, {
        isActive: !service.isActive,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/services"] });
      toast({
        title: "Service updated",
        description: `${service.name} is now ${!service.isActive ? "active" : "inactive"}`,
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("DELETE", `/api/services/${service.id}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/services"] });
      toast({
        title: "Service deleted",
        description: `${service.name} has been removed`,
      });
    },
  });

  return (
    <Card className="hover-elevate" data-testid={`card-service-${service.id}`}>
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-3">
        <div className="flex-1">
          <CardTitle className="text-base font-semibold">{service.name}</CardTitle>
          <CardDescription className="text-sm mt-1.5">{service.description}</CardDescription>
        </div>
        <Badge variant={service.isActive ? "default" : "secondary"} className="ml-2">
          {service.isActive ? "Active" : "Inactive"}
        </Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Clock className="h-4 w-4" />
          <span>{service.duration} minutes</span>
        </div>
        <Separator />
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Label htmlFor={`active-${service.id}`} className="text-sm">
              Active
            </Label>
            <Switch
              id={`active-${service.id}`}
              checked={service.isActive}
              onCheckedChange={() => toggleActiveMutation.mutate()}
              data-testid={`switch-service-active-${service.id}`}
            />
          </div>
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onEdit(service)}
              data-testid={`button-edit-service-${service.id}`}
            >
              <Edit2 className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => deleteMutation.mutate()}
              data-testid={`button-delete-service-${service.id}`}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ServiceDialog({
  service,
  onClose,
}: {
  service: Service | null;
  onClose: () => void;
}) {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: service?.name || "",
    description: service?.description || "",
    duration: service?.duration?.toString() || "30",
    isActive: service?.isActive ?? true,
  });

  const mutation = useMutation({
    mutationFn: async () => {
      const data = {
        ...formData,
        duration: parseInt(formData.duration),
      };

      if (service) {
        return await apiRequest("PATCH", `/api/services/${service.id}`, data);
      } else {
        return await apiRequest("POST", "/api/services", data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/services"] });
      toast({
        title: service ? "Service updated" : "Service created",
        description: `${formData.name} has been ${service ? "updated" : "added"} successfully`,
      });
      onClose();
    },
  });

  return (
    <DialogContent data-testid="dialog-service">
      <DialogHeader>
        <DialogTitle>{service ? "Edit Service" : "Add New Service"}</DialogTitle>
        <DialogDescription>
          {service ? "Update service details" : "Create a new service for customers to book"}
        </DialogDescription>
      </DialogHeader>
      <div className="space-y-4 py-4">
        <div className="space-y-2">
          <Label htmlFor="name">Service Name</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g., Consultation"
            data-testid="input-service-name"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <Input
            id="description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Brief description of the service"
            data-testid="input-service-description"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="duration">Duration (minutes)</Label>
          <Input
            id="duration"
            type="number"
            value={formData.duration}
            onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
            min="15"
            step="15"
            data-testid="input-service-duration"
          />
        </div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onClose} data-testid="button-cancel">
          Cancel
        </Button>
        <Button
          onClick={() => mutation.mutate()}
          disabled={!formData.name || !formData.description || mutation.isPending}
          data-testid="button-save-service"
        >
          {mutation.isPending ? "Saving..." : service ? "Update" : "Create"}
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}

function AppointmentsList() {
  const { data: appointments = [] } = useQuery({
    queryKey: ["/api/appointments"],
  });

  if (appointments.length === 0) {
    return (
      <Card className="p-12">
        <div className="text-center space-y-3">
          <Clock className="h-12 w-12 mx-auto text-muted-foreground" />
          <h3 className="text-lg font-medium">No appointments yet</h3>
          <p className="text-muted-foreground text-sm">
            Appointments will appear here once customers start booking
          </p>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {appointments.map((appointment: any) => (
        <Card key={appointment.id} className="hover-elevate" data-testid={`card-appointment-${appointment.id}`}>
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div className="space-y-3 flex-1">
                <div className="flex items-center gap-3">
                  <Badge variant={appointment.status === "confirmed" ? "default" : "secondary"}>
                    {appointment.status}
                  </Badge>
                  <span className="font-mono text-sm text-muted-foreground">
                    {appointment.appointmentId}
                  </span>
                </div>
                <div>
                  <h3 className="font-semibold">{appointment.customerName}</h3>
                  <p className="text-sm text-muted-foreground">{appointment.customerEmail}</p>
                </div>
                <div className="flex flex-wrap gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span>{new Date(appointment.scheduledAt).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span>{new Date(appointment.scheduledAt).toLocaleTimeString()}</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function SettingsForm({ settings }: { settings?: BusinessSettings }) {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    businessName: settings?.businessName || "",
    businessEmail: settings?.businessEmail || "",
    businessPhone: settings?.businessPhone || "",
    calendarId: settings?.calendarId || "",
    notificationEmails: settings?.notificationEmails?.join(", ") || "",
    notificationPhones: settings?.notificationPhones?.join(", ") || "",
    workingHoursStart: settings?.workingHoursStart || "09:00",
    workingHoursEnd: settings?.workingHoursEnd || "17:00",
  });

  const mutation = useMutation({
    mutationFn: async () => {
      const data = {
        ...formData,
        notificationEmails: formData.notificationEmails.split(",").map((e) => e.trim()).filter(Boolean),
        notificationPhones: formData.notificationPhones.split(",").map((p) => p.trim()).filter(Boolean),
      };
      return await apiRequest("POST", "/api/settings", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
      toast({
        title: "Settings saved",
        description: "Your business settings have been updated",
      });
    },
  });

  return (
    <Card>
      <CardContent className="pt-6 space-y-6">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="businessName">Business Name</Label>
            <Input
              id="businessName"
              value={formData.businessName}
              onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
              data-testid="input-business-name"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="businessEmail">Business Email</Label>
            <Input
              id="businessEmail"
              type="email"
              value={formData.businessEmail}
              onChange={(e) => setFormData({ ...formData, businessEmail: e.target.value })}
              data-testid="input-business-email"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="businessPhone">Business Phone</Label>
            <Input
              id="businessPhone"
              value={formData.businessPhone}
              onChange={(e) => setFormData({ ...formData, businessPhone: e.target.value })}
              data-testid="input-business-phone"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="calendarId">Google Calendar ID</Label>
            <Input
              id="calendarId"
              value={formData.calendarId}
              onChange={(e) => setFormData({ ...formData, calendarId: e.target.value })}
              placeholder="your-calendar@group.calendar.google.com"
              data-testid="input-calendar-id"
            />
          </div>
        </div>

        <Separator />

        <div className="space-y-4">
          <h3 className="text-sm font-medium">Working Hours</h3>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="workingHoursStart">Start Time</Label>
              <Input
                id="workingHoursStart"
                type="time"
                value={formData.workingHoursStart}
                onChange={(e) => setFormData({ ...formData, workingHoursStart: e.target.value })}
                data-testid="input-working-hours-start"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="workingHoursEnd">End Time</Label>
              <Input
                id="workingHoursEnd"
                type="time"
                value={formData.workingHoursEnd}
                onChange={(e) => setFormData({ ...formData, workingHoursEnd: e.target.value })}
                data-testid="input-working-hours-end"
              />
            </div>
          </div>
        </div>

        <Separator />

        <div className="space-y-4">
          <h3 className="text-sm font-medium">Notifications</h3>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="notificationEmails">Notification Emails (comma-separated)</Label>
              <Input
                id="notificationEmails"
                value={formData.notificationEmails}
                onChange={(e) => setFormData({ ...formData, notificationEmails: e.target.value })}
                placeholder="admin@business.com, manager@business.com"
                data-testid="input-notification-emails"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="notificationPhones">Notification Phones (comma-separated)</Label>
              <Input
                id="notificationPhones"
                value={formData.notificationPhones}
                onChange={(e) => setFormData({ ...formData, notificationPhones: e.target.value })}
                placeholder="+1234567890, +0987654321"
                data-testid="input-notification-phones"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <Button
            onClick={() => mutation.mutate()}
            disabled={mutation.isPending}
            data-testid="button-save-settings"
          >
            <Save className="h-4 w-4 mr-2" />
            {mutation.isPending ? "Saving..." : "Save Settings"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
