import { useState, useEffect, useRef } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Send, MessageCircle, User, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiService, type Message, type Session } from "@/services/api";
import { useAuth } from "@/contexts/AuthContext";
import { Skeleton } from "@/components/ui/skeleton";

const Chat = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    void fetchSessionData();
    const interval = setInterval(() => {
      void fetchMessages();
    }, 3000);
    return () => clearInterval(interval);
  }, [id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const fetchSessionData = async () => {
    if (!id) return;
    setError("");
    try {
      const [sessionData, messagesData] = await Promise.all([
        apiService.getSessionById(Number(id)),
        apiService.getSessionMessages(Number(id)),
      ]);
      setSession(sessionData);
      setMessages(messagesData);
    } catch {
      setError("Failed to load session.");
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async () => {
    if (!id) return;
    try {
      const messagesData = await apiService.getSessionMessages(Number(id));
      setMessages(messagesData);
    } catch {
      /* polling: ignore */
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !session) return;
    if (session.status !== "ACTIVE") {
      setError("You can only message during an active session.");
      return;
    }

    setSending(true);
    setError("");
    try {
      const messageData = await apiService.sendMessage(session.id, newMessage.trim());
      setMessages((prev) => [...prev, messageData]);
      setNewMessage("");
    } catch (err: unknown) {
      const ax = err as { response?: { data?: { message?: string } } };
      const msg = ax.response?.data?.message;
      setError(typeof msg === "string" ? msg : "Failed to send message.");
    } finally {
      setSending(false);
    }
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const isCurrentUser = (message: Message) => {
    return user != null && message.senderId === user.id;
  };

  if (loading) {
    return (
      <div className="min-h-screen pb-16 bg-background flex items-center justify-center px-4">
        <div className="w-full max-w-4xl space-y-4">
          <Skeleton className="h-16 w-full rounded-t-2xl" />
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen pb-16 bg-background flex items-center justify-center">
        <div className="text-center px-4">
          <p className="text-muted-foreground mb-4">Session not found</p>
          <Button onClick={() => navigate("/dashboard")}>Back to dashboard</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-16 bg-background">
      <div className="container mx-auto px-4 max-w-4xl h-[calc(100vh-8rem)]">
        <div className="bg-card rounded-t-2xl border border-border/60 p-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-4 min-w-0">
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors shrink-0"
              >
                <ArrowLeft className="h-4 w-4" /> Back
              </Link>
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-accent flex items-center justify-center shrink-0">
                  <User className="h-5 w-5 text-accent-foreground" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-semibold text-card-foreground truncate">{session.companionName}</h3>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="h-3 w-3 shrink-0" />
                    {session.status === "ACTIVE" ? "Active session" : `Status: ${session.status}`}
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`px-2 py-1 rounded-full text-xs font-medium ${
                  session.status === "ACTIVE" ? "bg-green-100 text-green-800" : "bg-blue-100 text-blue-800"
                }`}
              >
                {session.status}
              </span>
              {session.status === "ACTIVE" && (
                <Button size="sm" variant="outline" asChild>
                  <Link to={`/session/${session.id}`}>Session details</Link>
                </Button>
              )}
            </div>
          </div>
        </div>

        <div className="bg-card border-l border-r border-border/60 flex-1 overflow-y-auto p-4 h-[calc(100%-8rem)]">
          <div className="space-y-4">
            {messages.length === 0 ? (
              <div className="text-center py-8">
                <MessageCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No messages yet. Start the conversation!</p>
              </div>
            ) : (
              messages.map((message) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${isCurrentUser(message) ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-xs lg:max-w-md ${
                      isCurrentUser(message)
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                    } rounded-2xl px-4 py-2`}
                  >
                    <p className="text-sm">{message.content}</p>
                    <p
                      className={`text-xs mt-1 ${
                        isCurrentUser(message) ? "text-primary-foreground/70" : "text-muted-foreground/70"
                      }`}
                    >
                      {formatTime(message.timestamp)}
                    </p>
                  </div>
                </motion.div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        <div className="bg-card rounded-b-2xl border border-border/60 p-4">
          {error && (
            <div className="mb-3 p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSendMessage} className="flex gap-2">
            <Input
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type your message..."
              className="flex-1 rounded-xl"
              disabled={session.status !== "ACTIVE"}
            />
            <Button
              type="submit"
              size="icon"
              disabled={!newMessage.trim() || sending || session.status !== "ACTIVE"}
              className="rounded-xl"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>

          {session.status !== "ACTIVE" && (
            <p className="text-xs text-muted-foreground mt-2 text-center">
              Messaging is only available when the session is active. Open the session screen and start the session
              first.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Chat;
