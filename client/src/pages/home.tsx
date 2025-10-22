import { Calendar, MessageCircle, Bell, Shield, Clock, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ChatWidget } from "@/components/chat-widget";
import { ThemeToggle } from "@/components/theme-toggle";
import { Link } from "wouter";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-md bg-primary flex items-center justify-center">
              <Calendar className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-lg font-semibold">AppointmentBot</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/admin">
              <Button variant="ghost" data-testid="link-admin">
                Admin Dashboard
              </Button>
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-6 py-20">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20">
            <div className="h-2 w-2 rounded-full bg-status-online animate-pulse" />
            <span className="text-sm font-medium text-primary">AI-Powered Scheduling</span>
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight">
            Book Appointments
            <br />
            <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              In Seconds
            </span>
          </h1>
          
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Our AI-powered chat assistant makes scheduling effortless. Just tell us what you need, 
            and we'll handle the rest with instant confirmations via email and SMS.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <Button size="lg" className="text-base px-8" data-testid="button-get-started">
              <MessageCircle className="h-5 w-5 mr-2" />
              Start Chatting
            </Button>
            <Button size="lg" variant="outline" className="text-base px-8" data-testid="button-learn-more">
              Learn More
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-6 py-16">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Why Choose AppointmentBot?</h2>
            <p className="text-muted-foreground text-lg">
              Smart scheduling powered by AI, designed for modern businesses
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <FeatureCard
              icon={<MessageCircle className="h-6 w-6" />}
              title="Conversational Interface"
              description="Natural chat experience that feels like talking to a real person. No complex forms to fill out."
            />
            <FeatureCard
              icon={<Calendar className="h-6 w-6" />}
              title="Smart Calendar Sync"
              description="Automatically checks availability in real-time and suggests the best times that work for you."
            />
            <FeatureCard
              icon={<Bell className="h-6 w-6" />}
              title="Instant Notifications"
              description="Get confirmation emails and SMS messages immediately after booking your appointment."
            />
            <FeatureCard
              icon={<Clock className="h-6 w-6" />}
              title="Flexible Scheduling"
              description="Choose by preferred date, time, or let our AI suggest the best available slots for you."
            />
            <FeatureCard
              icon={<CheckCircle className="h-6 w-6" />}
              title="Appointment IDs"
              description="Every booking gets a unique ID for easy reference and management of your appointments."
            />
            <FeatureCard
              icon={<Shield className="h-6 w-6" />}
              title="Secure & Private"
              description="Your data is encrypted and secure. We take your privacy seriously with enterprise-grade security."
            />
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="container mx-auto px-6 py-16 bg-card/50">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">How It Works</h2>
            <p className="text-muted-foreground text-lg">
              Simple, fast, and intelligent appointment scheduling
            </p>
          </div>

          <div className="space-y-8">
            <StepCard
              number="1"
              title="Start a Conversation"
              description="Click the chat button and tell us what service you're interested in. Our AI understands natural language."
            />
            <StepCard
              number="2"
              title="Share Your Details"
              description="Provide your name, email, phone, and address through a guided conversation. It's quick and easy."
            />
            <StepCard
              number="3"
              title="Pick Your Time"
              description="Choose from available dates and times, or let us suggest slots based on your preferences."
            />
            <StepCard
              number="4"
              title="Get Confirmed"
              description="Receive instant confirmation with your unique appointment ID via email and SMS."
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-6 py-20">
        <Card className="max-w-3xl mx-auto bg-primary/5 border-primary/20">
          <CardContent className="pt-12 pb-12 text-center space-y-6">
            <h2 className="text-3xl font-bold">Ready to Get Started?</h2>
            <p className="text-lg text-muted-foreground max-w-xl mx-auto">
              Join hundreds of satisfied customers who trust AppointmentBot for their scheduling needs.
              Try it now - it's free!
            </p>
            <Button size="lg" className="text-base px-8" data-testid="button-cta-start">
              <MessageCircle className="h-5 w-5 mr-2" />
              Book Your Appointment Now
            </Button>
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t bg-card">
        <div className="container mx-auto px-6 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-md bg-primary flex items-center justify-center">
                <Calendar className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="font-semibold">AppointmentBot</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2025 AppointmentBot. Your data is secure and encrypted.
            </p>
          </div>
        </div>
      </footer>

      {/* Chat Widget */}
      <ChatWidget />
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <Card className="hover-elevate transition-all">
      <CardContent className="pt-6 space-y-3">
        <div className="h-12 w-12 rounded-md bg-primary/10 flex items-center justify-center text-primary">
          {icon}
        </div>
        <h3 className="text-lg font-semibold">{title}</h3>
        <p className="text-muted-foreground text-sm leading-relaxed">{description}</p>
      </CardContent>
    </Card>
  );
}

function StepCard({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description: string;
}) {
  return (
    <div className="flex gap-6 items-start">
      <div className="h-12 w-12 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-xl flex-shrink-0">
        {number}
      </div>
      <div className="space-y-2 flex-1">
        <h3 className="text-xl font-semibold">{title}</h3>
        <p className="text-muted-foreground leading-relaxed">{description}</p>
      </div>
    </div>
  );
}
