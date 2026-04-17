import { Link, useLocation } from "react-router-dom";
import { Coffee, Menu, X, LogOut, LayoutDashboard, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import WalletBalance from "@/components/WalletBalance";

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { user, logout } = useAuth();

  const publicLinks = [{ to: "/", label: "Home" }];
  const appLinks = [{ to: "/discovery", label: "Discover" }];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border/50">
      <div className="container mx-auto flex items-center justify-between h-16 px-4">
        <Link to="/" className="flex items-center gap-2 font-bold text-xl tracking-tight">
          <Coffee className="h-6 w-6 text-accent" />
          <span className="text-foreground">Meet</span>
          <span className="text-accent">One</span>
        </Link>

        <div className="hidden md:flex items-center gap-6">
          {publicLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`text-sm font-medium transition-colors hover:text-accent ${
                location.pathname === link.to ? "text-accent" : "text-muted-foreground"
              }`}
            >
              {link.label}
            </Link>
          ))}
          {appLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`text-sm font-medium transition-colors hover:text-accent ${
                location.pathname === link.to ? "text-accent" : "text-muted-foreground"
              }`}
            >
              {link.label}
            </Link>
          ))}
          {user && (
            <>
              <Link
                to="/dashboard"
                className={`text-sm font-medium transition-colors hover:text-accent inline-flex items-center gap-1 ${
                  location.pathname === "/dashboard" ? "text-accent" : "text-muted-foreground"
                }`}
              >
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Link>
              <Link
                to="/wallet"
                className={`text-sm font-medium transition-colors hover:text-accent inline-flex items-center gap-1 ${
                  location.pathname === "/wallet" ? "text-accent" : "text-muted-foreground"
                }`}
              >
                <Wallet className="h-4 w-4" />
                Wallet
              </Link>
            </>
          )}
          {user && <WalletBalance />}
          {!user ? (
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" asChild>
                <Link to="/login">Sign In</Link>
              </Button>
              <Button variant="accent" size="sm" asChild>
                <Link to="/register">Sign Up</Link>
              </Button>
            </div>
          ) : (
            <Button variant="outline" size="sm" className="gap-2" onClick={() => logout()}>
              <LogOut className="h-4 w-4" />
              Log out
            </Button>
          )}
        </div>

        <button
          type="button"
          className="md:hidden text-foreground"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-background border-b border-border"
          >
            <div className="px-4 py-4 space-y-3">
              {[...publicLinks, ...appLinks].map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className="block text-sm font-medium text-muted-foreground hover:text-accent"
                >
                  {link.label}
                </Link>
              ))}
              {user && (
                <>
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="block text-sm font-medium text-muted-foreground hover:text-accent"
                  >
                    Dashboard
                  </Link>
                  <Link
                    to="/wallet"
                    onClick={() => setMobileOpen(false)}
                    className="block text-sm font-medium text-muted-foreground hover:text-accent"
                  >
                    Wallet
                  </Link>
                </>
              )}
              {!user ? (
                <div className="flex flex-col gap-2 pt-2">
                  <Button variant="outline" size="sm" className="w-full" asChild>
                    <Link to="/login" onClick={() => setMobileOpen(false)}>
                      Sign In
                    </Link>
                  </Button>
                  <Button variant="accent" size="sm" className="w-full" asChild>
                    <Link to="/register" onClick={() => setMobileOpen(false)}>
                      Sign Up
                    </Link>
                  </Button>
                </div>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full gap-2"
                  onClick={() => {
                    setMobileOpen(false);
                    logout();
                  }}
                >
                  <LogOut className="h-4 w-4" />
                  Log out
                </Button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
