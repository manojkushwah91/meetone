import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, MapPin, Clock, Star, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { apiService, type Companion, type Wallet as WalletData } from "@/services/api";

// Temporary hardcoded data - in a real app, these would come from the backend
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
  "10:00 AM", "11:00 AM", "12:00 PM",
  "1:00 PM", "2:00 PM", "3:00 PM",
  "4:00 PM", "5:00 PM", "6:00 PM",
];

const Booking = () => {
  const navigate = useNavigate();
  const [companions, setCompanions] = useState<Companion[]>([]);
  const [selectedCompanion, setSelectedCompanion] = useState<Companion | null>(null);
  const [wallet, setWallet] = useState<WalletData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [companionsData, walletData] = await Promise.all([
        apiService.getCompanions(),
        apiService.getWallet()
      ]);
      setCompanions(companionsData);
      setWallet(walletData);
      if (companionsData.length > 0) {
        setSelectedCompanion(companionsData[0]); // Select first companion by default
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const [date, setDate] = useState<Date | undefined>();
  const [time, setTime] = useState<string>("");
  const [cafeId, setCafeId] = useState<string>("");
  const [step, setStep] = useState<"select" | "checkout">("select");

  if (loading) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center text-muted-foreground">
        Loading booking page...
      </div>
    );
  }

  if (!selectedCompanion) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center text-muted-foreground">
        No companions available.
      </div>
    );
  }

  const selectedCafe = cafes.find((c) => c.id === cafeId);
  const canProceed = date && time && cafeId;

  const handleConfirm = async () => {
    if (!selectedCompanion || !date || !time || !selectedCafe || !wallet) return;

    try {
      // Calculate session end time (1 hour duration)
      const startTime = new Date(date);
      const [clockPart, meridiem] = time.split(" ");
      const [hourStr, minuteStr] = clockPart.split(":");
      let hour = parseInt(hourStr, 10);
      const minutes = parseInt(minuteStr, 10);
      if (meridiem === "PM" && hour !== 12) hour += 12;
      if (meridiem === "AM" && hour === 12) hour = 0;
      startTime.setHours(hour, minutes, 0, 0);
      const endTime = new Date(startTime.getTime() + 60 * 60 * 1000); // 1 hour later

      // Check if user has sufficient balance
      if (wallet.balance < selectedCompanion.rate) {
        alert('Insufficient balance. Please add funds to your wallet.');
        navigate('/wallet');
        return;
      }

      // Create session
      const session = await apiService.createSession(
        selectedCompanion.id,
        startTime.toISOString(),
        endTime.toISOString(),
        selectedCafe.name,
        selectedCafe.address
      );

      // Navigate to active session
      navigate(`/session/${session.id}`);
    } catch (error) {
      console.error('Booking failed:', error);
      alert('Booking failed. Please try again.');
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-16 bg-background">
      <div className="container mx-auto px-4 max-w-2xl">
        <Link
          to="/discovery"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Discovery
        </Link>

        {/* Companion Header */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card rounded-2xl border border-border/60 p-6 mb-6"
        >
          <div className="flex items-center gap-4">
            <div
              className="w-14 h-14 rounded-xl flex items-center justify-center text-lg font-bold shrink-0"
              style={{ background: selectedCompanion.avatarGradient, color: "white" }}
            >
              {selectedCompanion.initials}
            </div>
            <div>
              <h2 className="text-xl font-semibold text-card-foreground">
                Book {selectedCompanion.name}
              </h2>
              <div className="flex items-center gap-3 text-sm text-muted-foreground mt-0.5">
                <span className="flex items-center gap-1 text-accent font-medium">
                  <Star className="h-3.5 w-3.5 fill-accent text-accent" />
                  {selectedCompanion.rating}
                </span>
                <span>₹{selectedCompanion.rate}/hr</span>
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
            {/* Date */}
            <div className="bg-card rounded-2xl border border-border/60 p-6">
              <h3 className="font-semibold text-card-foreground mb-4 flex items-center gap-2">
                <Clock className="h-4 w-4 text-accent" /> Pick a Date
              </h3>
              <Calendar
                mode="single"
                selected={date}
                onSelect={setDate}
                disabled={(d) => d < new Date()}
                className={cn("rounded-xl pointer-events-auto")}
              />
            </div>

            {/* Time */}
            <div className="bg-card rounded-2xl border border-border/60 p-6">
              <h3 className="font-semibold text-card-foreground mb-4">Select a Time</h3>
              <div className="grid grid-cols-3 gap-2">
                {timeSlots.map((slot) => (
                  <button
                    key={slot}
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

            {/* Venue */}
            <div className="bg-card rounded-2xl border border-border/60 p-6">
              <h3 className="font-semibold text-card-foreground mb-4 flex items-center gap-2">
                <MapPin className="h-4 w-4 text-accent" /> Verified Partner Cafe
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

            <Button
              variant="hero"
              className="w-full"
              disabled={!canProceed}
              onClick={() => setStep("checkout")}
            >
              Continue to Checkout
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
                <span className="font-medium text-card-foreground">{selectedCompanion.name}</span>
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
                <span className="text-2xl font-bold text-accent">₹{selectedCompanion.rate}</span>
              </div>
            </div>

            <Button variant="hero" className="w-full" onClick={handleConfirm}>
              <CreditCard className="mr-2 h-5 w-5" />
              Pay via UPI
            </Button>

            <button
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
