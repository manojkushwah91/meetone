import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Calendar,
  Clock,
  MapPin,
  MessageCircle,
  Wallet as WalletIcon,
  TrendingUp,
  User,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  apiService,
  getApiErrorMessage,
  type Session,
  type Wallet as WalletData,
} from "@/services/api";
import { useAuth } from "@/contexts/AuthContext";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const DEFAULT_AVATAR = "https://i.pravatar.cc/150?img=1";

const Dashboard = () => {
  const { user, refreshProfile } = useAuth();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [wallet, setWallet] = useState<WalletData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [activeTab, setActiveTab] = useState<"upcoming" | "past">("upcoming");

  useEffect(() => {
    void fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    const userId = user?.id;
    if (!userId) {
      setLoadError("User not authenticated");
      setSessions([]);
      setWallet(null);
      setLoading(false);
      return;
    }

    setLoadError("");
    setLoading(true);

    const [sessionsResult, walletResult] = await Promise.allSettled([
      apiService.getUserSessions(),
      apiService.getWallet(),
    ]);

    const errorParts: string[] = [];

    if (sessionsResult.status === "fulfilled") {
      setSessions(sessionsResult.value);
    } else {
      setSessions([]);
      const msg = getApiErrorMessage(sessionsResult.reason, "Could not load sessions.");
      errorParts.push(`Sessions: ${msg}`);
      console.error("Failed to load sessions:", sessionsResult.reason);
    }

    if (walletResult.status === "fulfilled") {
      setWallet(walletResult.value);
    } else {
      setWallet(null);
      const msg = getApiErrorMessage(walletResult.reason, "Could not load wallet.");
      errorParts.push(`Wallet: ${msg}`);
      console.error("Failed to load wallet:", walletResult.reason);
    }

    try {
      await refreshProfile();
    } catch (err) {
      console.error("Failed to refresh profile:", err);
    }

    if (errorParts.length > 0) {
      setLoadError(errorParts.join(" "));
    }

    setLoading(false);
  };

  const upcomingSessions = sessions.filter(
    (s) => s.status === "BOOKED" || s.status === "ACTIVE"
  );
  const pastSessions = sessions.filter(
    (s) => s.status === "COMPLETED" || s.status === "CANCELLED"
  );

  const getStatusColor = (status: Session["status"]) => {
    switch (status) {
      case "BOOKED":
        return "bg-blue-100 text-blue-800";
      case "ACTIVE":
        return "bg-green-100 text-green-800";
      case "COMPLETED":
        return "bg-gray-100 text-gray-800";
      case "CANCELLED":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-IN", {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const balanceInt = wallet != null ? Math.round(Number(wallet.balance)) : 0;
  const avatarSrc = user?.imageUrl || DEFAULT_AVATAR;

  if (loading) {
    return (
      <div className="min-h-screen pb-16 bg-background">
        <div className="container mx-auto px-4 max-w-6xl py-8 space-y-6">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-40 w-full rounded-2xl" />
          <Skeleton className="h-48 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-16 bg-background">
      <div className="container mx-auto px-4 max-w-6xl py-8">
        {loadError && (
          <div className="mb-6 p-4 rounded-xl border border-destructive/30 bg-destructive/10 text-destructive text-sm">
            {loadError}
          </div>
        )}

        {/* Profile */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card rounded-2xl border border-border/60 p-6 mb-8 flex flex-col sm:flex-row sm:items-center gap-6"
        >
          <Avatar className="h-20 w-20 rounded-2xl">
            <AvatarImage src={avatarSrc} alt={user?.fullName ?? "Profile"} />
            <AvatarFallback>
              <User className="h-8 w-8 text-muted-foreground" />
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-semibold text-card-foreground truncate">
              {user?.fullName ?? "Member"}
            </h2>
            <p className="text-muted-foreground text-sm truncate">{user?.email}</p>
            <p className="text-sm text-accent font-medium mt-1">Wallet: ₹{balanceInt}</p>
          </div>
          <div className="flex flex-col sm:items-end gap-2">
            <Button type="button" variant="outline" size="sm" className="rounded-xl gap-2" disabled>
              <Upload className="h-4 w-4" />
              Upload image
            </Button>
            <p className="text-xs text-muted-foreground">Profile photo upload coming soon</p>
          </div>
        </motion.div>

        <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold text-card-foreground mb-2">Dashboard</h1>
            <p className="text-muted-foreground">Manage your sessions and wallet</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" size="sm" asChild>
              <Link to="/wallet">
                <WalletIcon className="h-4 w-4 mr-2" />
                Wallet
              </Link>
            </Button>
            <Button size="sm" asChild>
              <Link to="/discovery">Discover</Link>
            </Button>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid md:grid-cols-4 gap-6 mb-8"
        >
          <div className="bg-card rounded-xl border border-border/60 p-6">
            <div className="flex items-center justify-between mb-4">
              <WalletIcon className="h-8 w-8 text-accent" />
              <span className="text-sm text-muted-foreground">Balance</span>
            </div>
            <p className="text-2xl font-bold text-card-foreground">₹{balanceInt}</p>
            <p className="text-xs text-muted-foreground mt-1">Available for bookings</p>
          </div>

          <div className="bg-card rounded-xl border border-border/60 p-6">
            <div className="flex items-center justify-between mb-4">
              <Calendar className="h-8 w-8 text-blue-500" />
              <span className="text-sm text-muted-foreground">Upcoming</span>
            </div>
            <p className="text-2xl font-bold text-card-foreground">{upcomingSessions.length}</p>
            <p className="text-xs text-muted-foreground mt-1">Scheduled sessions</p>
          </div>

          <div className="bg-card rounded-xl border border-border/60 p-6">
            <div className="flex items-center justify-between mb-4">
              <Clock className="h-8 w-8 text-green-500" />
              <span className="text-sm text-muted-foreground">Completed</span>
            </div>
            <p className="text-2xl font-bold text-card-foreground">{pastSessions.length}</p>
            <p className="text-xs text-muted-foreground mt-1">Past sessions</p>
          </div>

          <div className="bg-card rounded-xl border border-border/60 p-6">
            <div className="flex items-center justify-between mb-4">
              <TrendingUp className="h-8 w-8 text-purple-500" />
              <span className="text-sm text-muted-foreground">Total</span>
            </div>
            <p className="text-2xl font-bold text-card-foreground">{sessions.length}</p>
            <p className="text-xs text-muted-foreground mt-1">All sessions</p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card rounded-2xl border border-border/60 p-6"
        >
          <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
            <h2 className="text-xl font-semibold text-card-foreground">Your Sessions</h2>
            <div className="flex bg-muted rounded-lg p-1">
              <button
                type="button"
                onClick={() => setActiveTab("upcoming")}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeTab === "upcoming"
                    ? "bg-background text-card-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Upcoming ({upcomingSessions.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("past")}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeTab === "past"
                    ? "bg-background text-card-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Past ({pastSessions.length})
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {(activeTab === "upcoming" ? upcomingSessions : pastSessions).length === 0 ? (
              <div className="text-center py-12">
                <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground mb-4">
                  {activeTab === "upcoming" ? "No upcoming sessions" : "No past sessions"}
                </p>
                <Button asChild>
                  <Link to="/discovery">Book a session</Link>
                </Button>
              </div>
            ) : (
              (activeTab === "upcoming" ? upcomingSessions : pastSessions).map((session) => (
                <motion.div
                  key={session.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-muted/50 rounded-xl p-6 hover:bg-muted/70 transition-colors"
                >
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-3 flex-wrap">
                        <h3 className="font-semibold text-card-foreground">{session.companionName}</h3>
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(session.status)}`}
                        >
                          {session.status}
                        </span>
                      </div>

                      <div className="grid md:grid-cols-2 gap-4 mb-4">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Calendar className="h-4 w-4 shrink-0" />
                          {formatDate(session.startTime)}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Clock className="h-4 w-4 shrink-0" />
                          {Math.max(
                            1,
                            Math.round(
                              (new Date(session.endTime).getTime() - new Date(session.startTime).getTime()) /
                                (60 * 60 * 1000)
                            )
                          )}{" "}
                          hour(s)
                        </div>
                        {session.venueName && (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <MapPin className="h-4 w-4 shrink-0" />
                            {session.venueName}
                          </div>
                        )}
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <TrendingUp className="h-4 w-4 shrink-0" />₹
                          {Math.round(Number(session.totalCost))}
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      {session.status === "BOOKED" && (
                        <Button size="sm" variant="outline" asChild>
                          <Link to={`/session/${session.id}`}>View session</Link>
                        </Button>
                      )}
                      {session.status === "ACTIVE" && (
                        <>
                          <Button size="sm" asChild>
                            <Link to={`/chat/${session.id}`}>
                              <MessageCircle className="h-4 w-4 mr-2" />
                              Chat
                            </Link>
                          </Button>
                          <Button size="sm" variant="secondary" asChild>
                            <Link to={`/session/${session.id}`}>Details</Link>
                          </Button>
                        </>
                      )}
                      {session.status === "COMPLETED" && (
                        <Button size="sm" variant="outline" asChild>
                          <Link to="/discovery">Book again</Link>
                        </Button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
