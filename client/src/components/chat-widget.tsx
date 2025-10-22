import { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send, Loader2, Calendar, User, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { cn } from "@/lib/utils";
import type { ChatMessage, ConversationState, Service } from "@shared/schema";

export function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [conversationState, setConversationState] = useState<ConversationState>({ step: "welcome" });
  const [copiedId, setCopiedId] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const { data: services = [], isSuccess: servicesLoaded } = useQuery<Service[]>({
    queryKey: ["/api/services"],
    enabled: isOpen,
  });

  const activeServices = services.filter(s => s.isActive);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Initialize welcome message when services are loaded
  useEffect(() => {
    if (isOpen && servicesLoaded && messages.length === 0) {
      // Initial welcome message with service options
      setTimeout(() => {
        const serviceOptions = activeServices.map(s => ({
          label: `${s.name} (${s.duration} min)`,
          value: s.id,
        }));

        setMessages([
          {
            id: "welcome",
            role: "assistant",
            content: "👋 Hi! I'm your appointment scheduling assistant. I can help you book an appointment quickly and easily. What service are you interested in?",
            timestamp: new Date(),
            options: serviceOptions.length > 0 ? serviceOptions : undefined,
          },
        ]);
      }, 500);
    }
  }, [isOpen, servicesLoaded, activeServices.length, messages.length]);

  const chatMutation = useMutation({
    mutationFn: async (params: { message: string; state?: ConversationState }) => {
      return await apiRequest("POST", "/api/chat", {
        sessionId,
        message: params.message,
        conversationState: params.state || conversationState,
      });
    },
    onSuccess: (data: any) => {
      setSessionId(data.sessionId);
      setConversationState(data.conversationState);

      const botMessage: ChatMessage = {
        id: Date.now().toString(),
        role: "assistant",
        content: data.message,
        timestamp: new Date(),
        options: data.options,
      };

      setMessages((prev) => [...prev, botMessage]);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to send message",
        variant: "destructive",
      });
    },
  });

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || chatMutation.isPending) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: text,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");

    chatMutation.mutate({ message: text });
  };

  const handleOptionClick = (option: { label: string; value: string }) => {
    // If this is a service selection, update state and send with new context
    const service = activeServices.find(s => s.id === option.value);
    if (service) {
      const updatedState = {
        ...conversationState,
        serviceId: option.value,
        serviceName: service.name,
        step: "name" as const,
      };
      setConversationState(updatedState);
      
      // Send message with updated state immediately
      const userMessage: ChatMessage = {
        id: Date.now().toString(),
        role: "user",
        content: option.label,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, userMessage]);

      // Use the updated state directly in the mutation
      chatMutation.mutate({
        message: option.label,
        state: updatedState,
      });
    } else {
      handleSendMessage(option.label);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
    toast({
      title: "Copied!",
      description: "Appointment ID copied to clipboard",
    });
  };

  // Extract appointment ID from message if present
  const extractAppointmentId = (content: string | undefined): string | null => {
    if (!content) return null;
    const match = content.match(/APT-[A-F0-9]{8}/);
    return match ? match[0] : null;
  };

  return (
    <>
      {/* Chat Toggle Button */}
      {!isOpen && (
        <Button
          size="icon"
          className="fixed bottom-6 right-6 h-16 w-16 rounded-full shadow-xl hover:scale-105 transition-transform z-50"
          onClick={() => setIsOpen(true)}
          data-testid="button-chat-toggle"
        >
          <MessageCircle className="h-7 w-7" />
          <span className="sr-only">Open chat</span>
        </Button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <Card className="fixed bottom-6 right-6 w-[420px] h-[600px] shadow-2xl flex flex-col z-50 overflow-hidden border-border md:w-[420px] max-md:w-screen max-md:h-screen max-md:bottom-0 max-md:right-0 max-md:rounded-none">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b bg-card sticky top-0 z-10">
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10 bg-primary">
                <AvatarFallback className="bg-primary text-primary-foreground">
                  <Calendar className="h-5 w-5" />
                </AvatarFallback>
              </Avatar>
              <div>
                <h3 className="font-semibold text-base" data-testid="text-chat-title">
                  Appointment Assistant
                </h3>
                <div className="flex items-center gap-1.5">
                  <div className="h-2 w-2 rounded-full bg-status-online" />
                  <span className="text-xs text-muted-foreground">Online</span>
                </div>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsOpen(false)}
              data-testid="button-chat-close"
            >
              <X className="h-5 w-5" />
              <span className="sr-only">Close chat</span>
            </Button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-background">
            {messages.map((message) => {
              const appointmentId = extractAppointmentId(message.content);

              return (
                <div
                  key={message.id}
                  className={cn(
                    "flex gap-3",
                    message.role === "user" ? "justify-end" : "justify-start"
                  )}
                >
                  {message.role === "assistant" && (
                    <Avatar className="h-8 w-8 bg-card flex-shrink-0">
                      <AvatarFallback className="bg-card text-foreground border">
                        <Calendar className="h-4 w-4" />
                      </AvatarFallback>
                    </Avatar>
                  )}
                  <div
                    className={cn(
                      "rounded-2xl px-4 py-3 max-w-[280px]",
                      message.role === "user"
                        ? "bg-primary text-primary-foreground rounded-tr-sm"
                        : "bg-card border rounded-tl-sm"
                    )}
                    data-testid={`message-${message.role}`}
                  >
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">
                      {message.content}
                    </p>

                    {appointmentId && (
                      <div className="mt-3 p-3 bg-background/50 rounded-md border">
                        <div className="flex items-center justify-between gap-2">
                          <code className="font-mono text-xs font-semibold text-primary">
                            {appointmentId}
                          </code>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => copyToClipboard(appointmentId)}
                            data-testid="button-copy-appointment-id"
                          >
                            {copiedId ? (
                              <Check className="h-3 w-3" />
                            ) : (
                              <Copy className="h-3 w-3" />
                            )}
                          </Button>
                        </div>
                      </div>
                    )}

                    {message.options && message.options.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {message.options.map((option) => (
                          <Button
                            key={option.value}
                            variant="outline"
                            size="sm"
                            className="rounded-full text-xs"
                            onClick={() => handleOptionClick(option)}
                            disabled={chatMutation.isPending}
                            data-testid={`button-option-${option.value}`}
                          >
                            {option.label}
                          </Button>
                        ))}
                      </div>
                    )}
                    <div className={cn(
                      "mt-1.5 text-xs opacity-60",
                      message.role === "user" ? "text-primary-foreground" : ""
                    )}>
                      {message.timestamp.toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                  </div>
                  {message.role === "user" && (
                    <Avatar className="h-8 w-8 bg-primary flex-shrink-0">
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        <User className="h-4 w-4" />
                      </AvatarFallback>
                    </Avatar>
                  )}
                </div>
              );
            })}
            {chatMutation.isPending && (
              <div className="flex gap-3 justify-start">
                <Avatar className="h-8 w-8 bg-card flex-shrink-0">
                  <AvatarFallback className="bg-card text-foreground border">
                    <Calendar className="h-4 w-4" />
                  </AvatarFallback>
                </Avatar>
                <div className="bg-card border rounded-2xl rounded-tl-sm px-4 py-3">
                  <div className="flex gap-1">
                    <div className="h-2 w-2 bg-muted-foreground rounded-full animate-bounce" />
                    <div className="h-2 w-2 bg-muted-foreground rounded-full animate-bounce [animation-delay:0.2s]" />
                    <div className="h-2 w-2 bg-muted-foreground rounded-full animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-4 border-t bg-card sticky bottom-0">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage(inputValue);
              }}
              className="flex gap-2"
            >
              <Input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Type your message..."
                className="flex-1"
                disabled={chatMutation.isPending}
                data-testid="input-chat-message"
              />
              <Button
                type="submit"
                size="icon"
                disabled={!inputValue.trim() || chatMutation.isPending}
                data-testid="button-send-message"
              >
                {chatMutation.isPending ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Send className="h-5 w-5" />
                )}
                <span className="sr-only">Send message</span>
              </Button>
            </form>
            <p className="text-xs text-muted-foreground mt-2 text-center">
              Your data is secure and encrypted
            </p>
          </div>
        </Card>
      )}
    </>
  );
}
