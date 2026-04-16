import { Star, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

interface Companion {
  id: number;
  name: string;
  age: number;
  initials: string;
  tags: string[];
  bio: string;
  rating: number;
  sessions: number;
  rate: number;
  avatarGradient: string;
  isAvailable: boolean;
}

interface Props {
  companion: Companion;
  index: number;
}

const CompanionCard = ({ companion, index }: Props) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.5 }}
      className="group bg-card rounded-2xl border border-border/60 overflow-hidden shadow-sm hover:shadow-xl hover:border-accent/30 transition-all duration-300"
    >
      <div className="p-6">
        <div className="flex items-start gap-4 mb-4">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center text-xl font-bold shrink-0"
            style={{
              background: companion.avatarGradient,
              color: "white",
            }}
          >
            {companion.initials}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-lg text-card-foreground">
              {companion.name}, {companion.age}
            </h3>
            <div className="flex items-center gap-3 mt-1">
              <span className="flex items-center gap-1 text-sm text-accent font-medium">
                <Star className="h-3.5 w-3.5 fill-accent text-accent" />
                {companion.rating}
              </span>
              <span className="flex items-center gap-1 text-sm text-muted-foreground">
                <MessageCircle className="h-3.5 w-3.5" />
                {companion.sessions} sessions
              </span>
            </div>
          </div>
        </div>

        <p className="text-sm text-muted-foreground leading-relaxed mb-4">
          {companion.bio}
        </p>

        <div className="flex flex-wrap gap-2 mb-5">
          {companion.tags.map((tag) => (
            <Badge
              key={tag}
              variant="secondary"
              className="rounded-lg text-xs font-medium px-2.5 py-1"
            >
              {tag}
            </Badge>
          ))}
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-border/50">
          <div>
            <span className="text-2xl font-bold text-card-foreground">₹{companion.rate}</span>
            <span className="text-sm text-muted-foreground">/hr</span>
          </div>
          <Button variant="accent" size="sm" className="rounded-xl" asChild>
            <Link to={`/booking`}>Book Now</Link>
          </Button>
        </div>
      </div>
    </motion.div>
  );
};

export default CompanionCard;
