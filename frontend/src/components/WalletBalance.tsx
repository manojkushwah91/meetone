import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Wallet as WalletIcon } from "lucide-react";
import { apiService, type Wallet as WalletData } from "@/services/api";

const WalletBalance = () => {
  const [wallet, setWallet] = useState<WalletData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWallet();
  }, []);

  const fetchWallet = async () => {
    try {
      const walletData = await apiService.getWallet();
      setWallet(walletData);
    } catch (error) {
      // Silently fail for wallet balance display
    } finally {
      setLoading(false);
    }
  };

  if (loading || !wallet) {
    return null;
  }

  return (
    <Link
      to="/wallet"
      className="flex items-center gap-2 px-3 py-2 rounded-lg bg-accent/10 hover:bg-accent/20 transition-colors"
    >
      <WalletIcon className="h-4 w-4 text-accent" />
      <span className="text-sm font-medium text-accent">${wallet.balance}</span>
    </Link>
  );
};

export default WalletBalance;
