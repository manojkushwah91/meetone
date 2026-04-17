import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Shield, QrCode, Clock, MapPin, AlertTriangle, CheckCircle2, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect, useCallback, useRef } from "react";
import { apiService, type Companion, type Session } from "@/services/api";

const TOTAL_SECONDS = 60 * 60; // 60 min

const ActiveSession = () => {
  const { id } = useParams();
  const completionSentRef = useRef(false);

  useEffect(() => {
    completionSentRef.current = false;
  }, [id]);

  const [session, setSession] = useState<Session | null>(null);
  const [companion, setCompanion] = useState<Companion | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState("");

  const [started, setStarted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(TOTAL_SECONDS);
  const [ended, setEnded] = useState(false);

  const fetchSessionData = useCallback(async () => {
    if (!id) return;
    try {
      const sessionData = await apiService.getSessionById(parseInt(id, 10));
      setSession(sessionData);
      const companionData = await apiService.getCompanionById(sessionData.companionId);
      setCompanion(companionData);
      if (sessionData.status === "ACTIVE") {
        setStarted(true);
      }
      if (sessionData.status === "COMPLETED" || sessionData.status === "CANCELLED") {
        setEnded(true);
      }
    } catch (error) {
      console.error("Error fetching session data:", error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void fetchSessionData();
  }, [fetchSessionData]);

  const completeSession = useCallback(async () => {
    if (!id || completionSentRef.current) return;
    completionSentRef.current = true;
    setActionError("");
    try {
      const updated = await apiService.updateSessionStatus(parseInt(id, 10), "COMPLETED");
      setSession(updated);
    } catch (e) {
      console.error(e);
      completionSentRef.current = false;
      setActionError("Could not update session status.");
    }
  }, [id]);

  useEffect(() => {
    if (!started || ended) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [started, ended]);

  useEffect(() => {
    if (!started || ended || secondsLeft !== 0) return;
    void (async () => {
      await completeSession();
      setEnded(true);
    })();
  }, [secondsLeft, started, ended, completeSession]);

  const formatTime = useCallback((s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
  }, []);

  const progress = ((TOTAL_SECONDS - secondsLeft) / TOTAL_SECONDS) * 100;

  const handleStartSession = async () => {
    if (!id) return;
    setActionError("");
    try {
      const updated = await apiService.updateSessionStatus(parseInt(id, 10), "ACTIVE");
      setSession(updated);
      setSecondsLeft(TOTAL_SECONDS);
      setStarted(true);
    } catch (e) {
      console.error(e);
      setActionError("Could not start session. Please try again.");
    }
  };

  const handleEndSession = async () => {
    await completeSession();
    setEnded(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen pb-16 flex items-center justify-center text-muted-foreground py-12">
        Loading session...
      </div>
    );
  }

  if (!companion || !session) {
    return (
      <div className="min-h-screen pb-16 flex flex-col items-center justify-center text-muted-foreground gap-4 py-12">
        <p>Session not found.</p>
        <Button variant="outline" asChild>
          <Link to="/dashboard">Back to dashboard</Link>
        </Button>
      </div>
    );
  }

  const companionImg = companion.imageUrl || "https://i.pravatar.cc/150?img=1";

  return (
    <div className="min-h-screen pb-16 bg-background py-8">
      <div className="container mx-auto px-4 max-w-lg">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          {actionError && (
            <p className="mb-4 text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-xl px-4 py-3">
              {actionError}
            </p>
          )}
          <h1 className="text-2xl font-bold text-foreground mb-1">
            {ended ? "Session Complete!" : started ? "Session in Progress" : "Your Upcoming Session"}
          </h1>
          <p className="text-muted-foreground text-sm">
            {ended ? "Hope you had a great conversation!" : `with ${companion.name}`}
          </p>
        </motion.div>

        {/* Session Details Card */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card rounded-2xl border border-border/60 p-6 mb-6"
        >
          <div className="flex items-center gap-4 mb-4">
            <img
              src={companionImg}
              alt=""
              className="w-12 h-12 rounded-xl object-cover ring-1 ring-border/60"
            />
            <div>
              <h3 className="font-semibold text-card-foreground">{companion.name}</h3>
              <p className="text-sm text-muted-foreground flex items-center gap-1">
                <MapPin className="h-3 w-3" /> {session.venueName || "Venue"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-sm text-muted-foreground bg-secondary/60 rounded-xl px-4 py-2.5">
            <Clock className="h-4 w-4 text-accent" />
            <span>
              1 hour · ₹{Math.round(Number(companion.rate))}
            </span>
          </div>
        </motion.div>

        {/* Timer / QR Section */}
        {!started && !ended && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="bg-card rounded-2xl border border-border/60 p-8 text-center mb-6"
          >
            <div className="w-32 h-32 rounded-3xl bg-muted flex items-center justify-center mx-auto mb-6">
              <QrCode className="h-16 w-16 text-muted-foreground" />
            </div>
            <h3 className="font-semibold text-card-foreground mb-2">Start Session QR Code</h3>
            <p className="text-sm text-muted-foreground mb-6">
              Scan your Companion's QR code at the cafe to verify arrival and start the timer.
            </p>
            <Button variant="hero" className="w-full" onClick={() => void handleStartSession()}>
              <Shield className="mr-2 h-5 w-5" />
              Start Session
            </Button>
          </motion.div>
        )}

        {started && !ended && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-card rounded-2xl border border-border/60 p-8 text-center mb-6"
          >
            {/* Circular Timer */}
            <div className="relative w-48 h-48 mx-auto mb-6">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50" cy="50" r="45"
                  fill="none"
                  className="stroke-muted"
                  strokeWidth="6"
                />
                <circle
                  cx="50" cy="50" r="45"
                  fill="none"
                  className="stroke-accent"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray="283"
                  strokeDashoffset={283 - (283 * progress) / 100}
                  style={{ transition: "stroke-dashoffset 1s linear" }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-bold text-card-foreground font-mono">
                  {formatTime(secondsLeft)}
                </span>
                <span className="text-xs text-muted-foreground mt-1">remaining</span>
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 text-sm text-primary font-medium mb-4">
              <CheckCircle2 className="h-4 w-4" />
              Both arrived safely
            </div>
            <Button variant="hero" className="w-full rounded-xl" asChild>
              <Link to={`/chat/${session.id}`}>
                <MessageCircle className="mr-2 h-5 w-5" />
                Open chat
              </Link>
            </Button>
          </motion.div>
        )}

        {ended && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-card rounded-2xl border border-accent/30 p-8 text-center mb-6"
          >
            <CheckCircle2 className="h-16 w-16 text-accent mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-card-foreground mb-2">Session Complete</h3>
            <p className="text-muted-foreground text-sm mb-6">
              We hope you had a wonderful conversation!
            </p>
            <Button variant="accent" asChild>
              <Link to="/discovery">Book Another Session</Link>
            </Button>
          </motion.div>
        )}

        {/* Emergency Button */}
        {started && !ended && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <Button
              variant="emergency"
              className="w-full rounded-2xl h-14 text-lg"
              onClick={() => void handleEndSession()}
            >
              <AlertTriangle className="mr-2 h-5 w-5" />
              Emergency / End Session
            </Button>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default ActiveSession;
