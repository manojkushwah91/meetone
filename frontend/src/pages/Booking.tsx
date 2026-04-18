import { Link, useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, MapPin, Clock, Star, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { apiService, getApiErrorMessage, type Companion, type Wallet as WalletData } from "@/services/api";
import { Skeleton } from "@/components/ui/skeleton";

const cafes = [
  {
    id: "1",
    name: "The Brew Room",
    area: "Koramangala, Bangalore",
    address: "123, 5th Block, Koramangala",
  },
  {
    id: "2",
    name: "Café Mosaic",
    area: "Indiranagar, Bangalore",
    address: "45, 12th Main, Indiranagar",
  },
];

const timeSlots = [
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "1:00 PM",
  "2:00 PM",
  "3:00 PM",
  "4:00 PM",
  "5:00 PM",
  "6:00 PM",
];

const Booking = () => {
  const navigate = useNavigate();
  const { companionId } = useParams<{ companionId: string }>();
  const [companion, setCompanion] = useState<Companion | null>(null);
  const [wallet, setWallet] = useState<WalletData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [date, setDate] = useState<Date | undefined>();
  const [time, setTime] = useState<string>("");
  const [cafeId, setCafeId] = useState<string>("");
  const [step, setStep] = useState<"select" | "checkout">("select");

  useEffect(() => {
    const load = async () => {
      const id = Number(companionId);
      if (!companionId || Number.isNaN(id)) {
        setLoadError("Invalid companion.");
        setLoading(false);
        return;
      }
      try {
        const [c, w] = await Promise.all([apiService.getCompanionById(id), apiService.getWallet()]);
        setCompanion(c);
        setWallet(w);
      } catch (err) {
        setLoadError(getApiErrorMessage(err, "Could not load booking details."));
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [companionId]);

  if (loading) {
    return (
      <div className="min-h-screen pb-16 flex flex-col items-center justify-center px-4">
        <Skeleton className="h-10 w-64 mb-4" />
        <Skeleton className="h-96 w-full max-w-2xl rounded-2xl" />
      </div>
    );
  }

  if (loadError || !companion) {
    return (
      <div className="min-h-screen pb-16 flex flex-col items-center justify-center text-center px-4">
        <p className="text-muted-foreground mb-4">{loadError || "Companion not found."}</p>
        <Button asChild>
          <Link to="/discovery">Back to discovery</Link>
        </Button>
      </div>
    );
  }

  const selectedCafe = cafes.find((c) => c.id === cafeId);
  const canProceed = Boolean(date && time && cafeId);
  const companionRate = Math.round(Number(companion.hourlyRate ?? companion.rate));

  const handleConfirm = async () => {
    if (!companion || !date || !time || !selectedCafe || !wallet) return;

    try {
      const startTime = new Date(date);
      const [clockPart, meridiem] = time.split(" ");
      const [hourStr, minuteStr] = clockPart.split(":");
      let hour = parseInt(hourStr, 10);
      const minutes = parseInt(minuteStr, 10);
      if (meridiem === "PM" && hour !== 12) hour += 12;
      if (meridiem === "AM" && hour === 12) hour = 0;
      startTime.setHours(hour, minutes, 0, 0);
      const endTime = new Date(startTime.getTime() + 60 * 60 * 1000);

      if (startTime.getTime() < Date.now() - 60 * 1000) {
        alert("Pick a future date and time.");
        return;
      }

      if (Math.round(Number(wallet.balance)) < companionRate) {
        alert("Insufficient balance. Add funds to your wallet first.");
        navigate("/wallet");
        return;
      }

      const session = await apiService.createSession(
        companion.id,
        startTime.toISOString(),
        endTime.toISOString(),
        selectedCafe.name,
        selectedCafe.address
      );

      navigate(`/session/${session.id}`);
    } catch (e: unknown) {
      console.error("Booking failed:", e);
      const ax = e as { response?: { data?: { message?: string } } };
      const msg = ax.response?.data?.message;
      alert(typeof msg === "string" ? msg : "Booking failed. Please try again.");
    }
  };

  const avatarSrc = companion.imageUrl || "https://i.pravatar.cc/150?img=1";

  return (
    <div className="min-h-screen pb-16 bg-background">
      <div className="container mx-auto px-4 max-w-2xl py-8">
        <Link
          to="/discovery"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back to discovery
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card rounded-2xl border border-border/60 p-6 mb-6"
        >
          <div className="flex items-center gap-4">
            <img
              src={avatarSrc}
              alt=""
              className="w-14 h-14 rounded-xl object-cover ring-1 ring-border/60 shrink-0"
            />
            <div>
              <h2 className="text-xl font-semibold text-card-foreground">Book {companion.name}</h2>
              <div className="flex items-center gap-3 text-sm text-muted-foreground mt-0.5">
                <span className="flex items-center gap-1 text-accent font-medium">
                  <Star className="h-3.5 w-3.5 fill-accent text-accent" />
                  {companion.rating}
                </span>
                <span>₹{companionRate}/hr</span>
              </div>
            </div>
          </div>
        </motion.div>

        {step === "select" && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-6"
          >
            <div className="bg-card rounded-2xl border border-border/60 p-6">
              <h3 className="font-semibold text-card-foreground mb-4 flex items-center gap-2">
                <Clock className="h-4 w-4 text-accent" /> Pick a date
              </h3>
              <Calendar
                mode="single"
                selected={date}
                onSelect={setDate}
                disabled={(d) => d < new Date(new Date().setHours(0, 0, 0, 0))}
                className={cn("rounded-xl pointer-events-auto")}
              />
            </div>

            <div className="bg-card rounded-2xl border border-border/60 p-6">
              <h3 className="font-semibold text-card-foreground mb-4">Select a time</h3>
              <div className="grid grid-cols-3 gap-2">
                {timeSlots.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setTime(slot)}
                    className={cn(
                      "px-3 py-2.5 rounded-xl text-sm font-medium border transition-all",
                      time === slot
                        ? "bg-accent text-accent-foreground border-accent shadow-md"
                        : "bg-background border-border text-muted-foreground hover:border-accent/50"
                    )}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-card rounded-2xl border border-border/60 p-6">
              <h3 className="font-semibold text-card-foreground mb-4 flex items-center gap-2">
                <MapPin className="h-4 w-4 text-accent" /> Verified partner cafe
              </h3>
              <Select value={cafeId} onValueChange={setCafeId}>
                <SelectTrigger className="rounded-xl">
                  <SelectValue placeholder="Choose a cafe" />
                </SelectTrigger>
                <SelectContent>
                  {cafes.map((cafe) => (
                    <SelectItem key={cafe.id} value={cafe.id}>
                      {cafe.name} — {cafe.area}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button variant="hero" className="w-full" disabled={!canProceed} onClick={() => setStep("checkout")}>
              Continue to checkout
            </Button>
          </motion.div>
        )}

        {step === "checkout" && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-card rounded-2xl border border-border/60 p-6 space-y-5"
          >
            <h3 className="text-xl font-semibold text-card-foreground">Checkout</h3>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between py-2 border-b border-border/50">
                <span className="text-muted-foreground">Companion</span>
                <span className="font-medium text-card-foreground">{companion.name}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-border/50">
                <span className="text-muted-foreground">Date</span>
                <span className="font-medium text-card-foreground">
                  {date?.toLocaleDateString("en-IN", { weekday: "short", month: "short", day: "numeric" })}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-border/50">
                <span className="text-muted-foreground">Time</span>
                <span className="font-medium text-card-foreground">{time}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-border/50">
                <span className="text-muted-foreground">Venue</span>
                <span className="font-medium text-card-foreground">{selectedCafe?.name}</span>
              </div>
              <div className="flex justify-between py-3">
                <span className="font-semibold text-card-foreground">Total</span>
                <span className="text-2xl font-bold text-accent">₹{companionRate}</span>
              </div>
            </div>

            <Button variant="hero" className="w-full" onClick={() => void handleConfirm()}>
              <CreditCard className="mr-2 h-5 w-5" />
              Pay from wallet
            </Button>

            <button
              type="button"
              onClick={() => setStep("select")}
              className="text-sm text-muted-foreground hover:text-foreground w-full text-center"
            >
              ← Change booking details
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Booking;
