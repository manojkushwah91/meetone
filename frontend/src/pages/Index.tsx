import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Users, MapPin, Clock, Shield, ArrowRight, Coffee, LayoutDashboard } from "lucide-react";
import heroCafe from "@/assets/hero-cafe.jpg";
import WalletBalance from "@/components/WalletBalance";
import { useAuth } from "@/contexts/AuthContext";

const steps = [
  {
    icon: Users,
    title: "Pick a Companion",
    desc: "Browse vetted profiles with Chit-Chat Tags that match your vibe.",
  },
  {
    icon: MapPin,
    title: "Meet at a Partner Cafe",
    desc: "Choose from our list of verified, safe, and cozy cafe venues.",
  },
  {
    icon: Clock,
    title: "Enjoy 1 Hour of Good Vibes",
    desc: "A guaranteed great conversation. No pressure, no awkwardness.",
  },
];

const Index = () => {
  const { user, logout } = useAuth();

  const scrollToHowItWorks = () => {
    document.getElementById("how-it-works")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="absolute top-0 left-0 right-0 z-10 container mx-auto px-4 pt-6">
        <div className="flex justify-between items-center gap-4 flex-wrap">
          <Link to="/" className="text-2xl font-bold text-primary-foreground">
            MeetOne
          </Link>
          <div className="flex gap-3 items-center flex-wrap justify-end">
            <Link
              to="/discovery"
              className="text-sm font-medium text-primary-foreground/90 hover:text-primary-foreground"
            >
              Discover
            </Link>
            {user && (
              <Link
                to="/dashboard"
                className="text-sm font-medium text-primary-foreground/90 hover:text-primary-foreground inline-flex items-center gap-1"
              >
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Link>
            )}
            {user && <WalletBalance />}
            {!user ? (
              <>
                <Button variant="ghost" size="sm" className="text-primary-foreground hover:bg-primary-foreground/10" asChild>
                  <Link to="/login">Sign In</Link>
                </Button>
                <Button variant="accent" size="sm" asChild>
                  <Link to="/register">Sign Up</Link>
                </Button>
              </>
            ) : (
              <Button
                variant="outline"
                size="sm"
                className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10"
                onClick={() => logout()}
              >
                Log out
              </Button>
            )}
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={heroCafe}
            alt="Two friends having a great conversation at a cozy cafe"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/80 via-foreground/60 to-foreground/20" />
        </div>

        <div className="relative container mx-auto px-4 pt-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-2xl"
          >
            <div className="inline-flex items-center gap-2 bg-accent/20 backdrop-blur-sm text-accent-foreground rounded-full px-4 py-1.5 text-sm font-medium mb-6 border border-accent/30">
              <Coffee className="h-4 w-4" />
              No swiping. No drama. Just great conversations.
            </div>

            <h1 className="text-5xl md:text-7xl font-extrabold leading-[1.05] tracking-tight text-primary-foreground mb-6">
              Great Conversations,{" "}
              <span className="text-accent">Guaranteed.</span>
            </h1>

            <p className="text-lg md:text-xl text-primary-foreground/80 mb-8 leading-relaxed max-w-lg">
              Book a 1-hour, face-to-face chat with a vetted Companion at a cozy
              partner cafe. Strictly platonic. Absolutely refreshing.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button variant="hero" size="lg" asChild>
                <Link to="/discovery">
                  Find a Companion
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="bg-primary-foreground/10 backdrop-blur-sm border-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/20 hover:text-primary-foreground rounded-xl h-auto py-3 text-base"
                onClick={scrollToHowItWorks}
              >
                How it Works
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-24 bg-background scroll-mt-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-4">
              How It Works
            </h2>
            <p className="text-lg text-muted-foreground max-w-md mx-auto">
              Three simple steps to your next great conversation.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {steps.map((step, i) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15, duration: 0.5 }}
                className="text-center group"
              >
                <div className="w-20 h-20 rounded-2xl bg-accent/10 flex items-center justify-center mx-auto mb-6 group-hover:bg-accent/20 transition-colors">
                  <step.icon className="h-9 w-9 text-accent" />
                </div>
                <div className="text-sm font-bold text-accent mb-2">Step {i + 1}</div>
                <h3 className="text-xl font-semibold text-foreground mb-2">{step.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Banner */}
      <section className="py-20 bg-primary">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <Shield className="h-12 w-12 text-primary-foreground/60 mx-auto mb-6" />
            <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
              Your Safety is Our Priority
            </h2>
            <p className="text-primary-foreground/70 max-w-lg mx-auto mb-8 text-lg">
              All Companions are background-verified. All meetings happen at partner cafes only. Live session tracking & emergency support built in.
            </p>
            <Button variant="hero" asChild>
              <Link to="/discovery">
                Get Started
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-foreground">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Coffee className="h-5 w-5 text-accent" />
            <span className="font-bold text-primary-foreground">
              Meet<span className="text-accent">One</span>
            </span>
          </div>
          <p className="text-primary-foreground/50 text-sm">
            © 2026 MeetOne. Great conversations, guaranteed.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
