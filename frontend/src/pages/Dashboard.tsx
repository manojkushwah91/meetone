import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Calendar, Clock, MapPin, MessageCircle, User, Wallet as WalletIcon, Star, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiService, type Session, type Wallet as WalletData } from "@/services/api";

const Dashboard = () => {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [wallet, setWallet] = useState<WalletData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'upcoming' | 'past'>('upcoming');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [sessionsData, walletData] = await Promise.all([
        apiService.getUserSessions(),
        apiService.getWallet()
      ]);
      setSessions(sessionsData);
      setWallet(walletData);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const filterSessions = (status: Session['status']) => {
    return sessions.filter(session => {
      const now = new Date();
      const sessionTime = new Date(session.startTime);
      
      if (status === 'BOOKED' || status === 'ACTIVE') {
        return sessionTime > now && (session.status === 'BOOKED' || session.status === 'ACTIVE');
      } else {
        return sessionTime <= now || session.status === 'COMPLETED' || session.status === 'CANCELLED';
      }
    });
  };

  const upcomingSessions = filterSessions('BOOKED').concat(filterSessions('ACTIVE'));
  const pastSessions = filterSessions('COMPLETED').concat(filterSessions('CANCELLED'));

  const getStatusColor = (status: Session['status']) => {
    switch (status) {
      case 'BOOKED': return 'bg-blue-100 text-blue-800';
      case 'ACTIVE': return 'bg-green-100 text-green-800';
      case 'COMPLETED': return 'bg-gray-100 text-gray-800';
      case 'CANCELLED': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-24 pb-16 bg-background flex items-center justify-center">
        <div className="text-muted-foreground">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-16 bg-background">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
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
              <Link to="/discovery">Book Session</Link>
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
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
            <p className="text-2xl font-bold text-card-foreground">${wallet?.balance || 0}</p>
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

        {/* Sessions Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card rounded-2xl border border-border/60 p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-card-foreground">Your Sessions</h2>
            <div className="flex bg-muted rounded-lg p-1">
              <button
                onClick={() => setActiveTab('upcoming')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeTab === 'upcoming'
                    ? 'bg-background text-card-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Upcoming ({upcomingSessions.length})
              </button>
              <button
                onClick={() => setActiveTab('past')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeTab === 'past'
                    ? 'bg-background text-card-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Past ({pastSessions.length})
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {(activeTab === 'upcoming' ? upcomingSessions : pastSessions).length === 0 ? (
              <div className="text-center py-12">
                <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground mb-4">
                  {activeTab === 'upcoming' ? 'No upcoming sessions' : 'No past sessions'}
                </p>
                <Button asChild>
                  <Link to="/discovery">Book Your First Session</Link>
                </Button>
              </div>
            ) : (
              (activeTab === 'upcoming' ? upcomingSessions : pastSessions).map((session) => (
                <motion.div
                  key={session.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-muted/50 rounded-xl p-6 hover:bg-muted/70 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <h3 className="font-semibold text-card-foreground">{session.companionName}</h3>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(session.status)}`}>
                          {session.status}
                        </span>
                      </div>

                      <div className="grid md:grid-cols-2 gap-4 mb-4">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Calendar className="h-4 w-4" />
                          {formatDate(session.startTime)}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Clock className="h-4 w-4" />
                          {new Date(session.endTime).getHours() - new Date(session.startTime).getHours()} hours
                        </div>
                        {session.venueName && (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <MapPin className="h-4 w-4" />
                            {session.venueName}
                          </div>
                        )}
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <TrendingUp className="h-4 w-4" />
                          ${session.totalCost}
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2 ml-4">
                      {session.status === 'BOOKED' && (
                        <Button size="sm" variant="outline" asChild>
                          <Link to={`/session/${session.id}`}>View Details</Link>
                        </Button>
                      )}
                      {session.status === 'ACTIVE' && (
                        <Button size="sm" asChild>
                          <Link to={`/chat/${session.id}`}>
                            <MessageCircle className="h-4 w-4 mr-2" />
                            Chat
                          </Link>
                        </Button>
                      )}
                      {session.status === 'COMPLETED' && (
                        <Button size="sm" variant="outline" asChild>
                          <Link to={`/discovery`}>Book Again</Link>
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
