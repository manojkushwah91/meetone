import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Wallet as WalletIcon, Plus, CreditCard, TrendingUp, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiService, type Wallet as WalletData } from "@/services/api";

const WalletPage = () => {
  const navigate = useNavigate();
  const [wallet, setWallet] = useState<WalletData | null>(null);
  const [loading, setLoading] = useState(true);
  const [addingFunds, setAddingFunds] = useState(false);
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchWallet();
  }, []);

  const fetchWallet = async () => {
    try {
      const walletData = await apiService.getWallet();
      setWallet(walletData);
    } catch (err) {
      setError("Failed to load wallet information");
    } finally {
      setLoading(false);
    }
  };

  const handleAddFunds = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!amount || parseFloat(amount) <= 0) {
      setError("Please enter a valid amount");
      return;
    }

    setAddingFunds(true);
    try {
      const updatedWallet = await apiService.addBalance(Math.round(parseFloat(amount)));
      setWallet(updatedWallet);
      setSuccess(`Successfully added ₹${amount} to your wallet`);
      setAmount("");
    } catch (err) {
      setError("Failed to add funds. Please try again.");
    } finally {
      setAddingFunds(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-24 pb-16 bg-background flex items-center justify-center">
        <div className="text-muted-foreground">Loading wallet...</div>
      </div>
    );
  }

  if (!wallet) {
    return (
      <div className="min-h-screen pt-24 pb-16 bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Wallet not found</p>
          <Button onClick={() => navigate("/dashboard")}>Go to Dashboard</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-16 bg-background">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Dashboard
          </Link>
          <Button variant="outline" size="sm" asChild>
            <Link to="/discovery">Find Companions</Link>
          </Button>
        </div>

        {/* Wallet Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-primary to-primary/80 rounded-3xl p-8 text-white mb-8"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <WalletIcon className="h-8 w-8" />
              <h1 className="text-3xl font-bold">My Wallet</h1>
            </div>
            <div className="bg-white/20 rounded-full px-3 py-1 text-sm">
              Active
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <p className="text-white/80 text-sm mb-2">Current Balance</p>
              <p className="text-5xl font-bold mb-4">₹{wallet.balance}</p>
              <div className="flex items-center gap-2 text-white/80 text-sm">
                <TrendingUp className="h-4 w-4" />
                <span>Ready for bookings</span>
              </div>
            </div>

            <div className="space-y-4">
              <div className="bg-white/10 rounded-xl p-4">
                <div className="flex items-center gap-3 mb-2">
                  <CreditCard className="h-5 w-5" />
                  <span className="font-medium">Payment Method</span>
                </div>
                <p className="text-white/80 text-sm">Wallet balance</p>
              </div>

              <div className="bg-white/10 rounded-xl p-4">
                <div className="flex items-center gap-3 mb-2">
                  <Clock className="h-5 w-5" />
                  <span className="font-medium">Last Updated</span>
                </div>
                <p className="text-white/80 text-sm">
                  {wallet.updatedAt
                    ? new Date(wallet.updatedAt).toLocaleDateString()
                    : '—'}
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Add Funds Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card rounded-2xl border border-border/60 p-6"
        >
          <h2 className="text-xl font-semibold text-card-foreground mb-6 flex items-center gap-2">
            <Plus className="h-5 w-5 text-accent" />
            Add Funds
          </h2>

          {error && (
            <div className="mb-4 p-4 bg-destructive/10 border border-destructive/20 rounded-xl text-destructive text-sm">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 p-4 bg-green-500/10 border border-green-500/20 rounded-xl text-green-600 text-sm">
              {success}
            </div>
          )}

          <form onSubmit={handleAddFunds} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-card-foreground mb-2">
                Amount (INR)
              </label>
              <Input
                type="number"
                placeholder="Enter amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                min="1"
                step="0.01"
                required
                className="rounded-xl"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[50, 100, 200].map((presetAmount) => (
                <Button
                  key={presetAmount}
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setAmount(presetAmount.toString())}
                  className="rounded-xl"
                >
                  ₹{presetAmount}
                </Button>
              ))}
            </div>

            <Button
              type="submit"
              className="w-full rounded-xl h-12"
              disabled={addingFunds}
            >
              {addingFunds ? "Adding Funds..." : "Add Funds"}
            </Button>
          </form>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid md:grid-cols-2 gap-6 mt-8"
        >
          <Button variant="outline" className="rounded-xl h-16 flex items-center justify-center gap-3" asChild>
            <Link to="/discovery">
              <Plus className="h-5 w-5" />
              <span>Book a Session</span>
            </Link>
          </Button>

          <Button variant="outline" className="rounded-xl h-16 flex items-center justify-center gap-3" asChild>
            <Link to="/dashboard">
              <Clock className="h-5 w-5" />
              <span>View Session History</span>
            </Link>
          </Button>
        </motion.div>
      </div>
    </div>
  );
};

export default WalletPage;
