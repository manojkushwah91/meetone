import { motion } from "framer-motion";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import CompanionCard from "@/components/CompanionCard";
import { useState, useEffect } from "react";
import { apiService, getApiErrorMessage, type Companion } from "@/services/api";
import { Skeleton } from "@/components/ui/skeleton";

const Discovery = () => {
  const [search, setSearch] = useState("");
  const [companions, setCompanions] = useState<Companion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    void fetchCompanions();
  }, []);

  const fetchCompanions = async () => {
    try {
      setError("");
      const data = await apiService.getCompanions();
      setCompanions(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        getApiErrorMessage(err, "Could not load companions.")
      );
    } finally {
      setLoading(false);
    }
  };

  const filtered = companions.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      (c.tags ?? []).some((t) => t.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="min-h-screen pb-16 bg-background">
      <div className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-10"
        >
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
            Discover Companions
          </h1>
          <p className="text-muted-foreground text-lg mb-6">
            Find someone great to talk to. No swiping — just meaningful matches.
          </p>

          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name or interest..."
              className="pl-10 rounded-xl bg-card border-border"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </motion.div>

        {error && (
          <div className="mb-6 p-4 rounded-xl border border-destructive/30 bg-destructive/10 text-destructive text-sm">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-80 rounded-2xl" />
            ))}
          </div>
        ) : companions.length === 0 ? (
          <div className="text-center py-20 rounded-2xl border border-border/60 bg-card/50 px-6">
            <p className="text-foreground font-medium mb-2">No companions in the catalog yet</p>
            <p className="text-muted-foreground text-sm max-w-md mx-auto">
              The list comes from your backend. Start the API and ensure companion profiles exist (for example,
              the first run seeds demo companions when the database is empty). Ask your team to add companions if
              this is a shared environment.
            </p>
          </div>
        ) : (
          <>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((c, i) => (
                <CompanionCard key={c.id} companion={c} index={i} />
              ))}
            </div>

            {filtered.length === 0 && (
              <div className="text-center py-20 text-muted-foreground">
                No companions match your search. Try different keywords.
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Discovery;
