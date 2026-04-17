import { Outlet } from "react-router-dom";
import Navbar from "@/components/Navbar";

/**
 * Shared shell: top navigation + main content (pt for fixed navbar).
 */
export default function AppLayout() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-16">
        <Outlet />
      </main>
    </div>
  );
}
