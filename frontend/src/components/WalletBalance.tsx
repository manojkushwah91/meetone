import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Wallet as WalletIcon } from "lucide-react";
import { apiService, type Wallet as WalletData } from "@/services/api";
import { useAuth } from "@/contexts/AuthContext";

const WalletBalance = () => {
  const { user } = useAuth();
  const [wallet, setWallet] = useState<WalletData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setWallet(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    const load = async () => {
      try {
        const walletData = await apiService.getWallet();
        if (!cancelled) setWallet(walletData);
      } catch {
        if (!cancelled) setWallet(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [user]);

  if (!user || loading || wallet == null) {
    return null;
  }

  const balance = Math.round(Number(wallet.balance));

  return (
    <Link
      to="/wallet"
      className="flex items-center gap-2 px-3 py-2 rounded-lg bg-accent/10 hover:bg-accent/20 transition-colors"
    >
      <WalletIcon className="h-4 w-4 text-accent" />
      <span className="text-sm font-medium text-accent">₹{balance}</span>
    </Link>
  );
};

export default WalletBalance;
