import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  ArrowRight, MapPin, Users, Car, Leaf, Bike, Truck, ShieldCheck, Sun, Moon,
} from "lucide-react";
import { api } from "@/lib/api";
import { BrandLogo } from "@/components/BrandLogo";
import { useDarkMode } from "@/hooks/useAppSettings";
import { useAuth } from "@/hooks/useAuth";

const Landing = () => {
  const [dark, setDark] = useDarkMode();
  const { isAuthenticated, user } = useAuth();
  const [stats, setStats] = useState({
    active_users: 0,
    active_trips: 0,
    active_drivers: 0,
    total_co2_saved_kg: 0,
  });

  useEffect(() => {
    if (window.location.hash === "#hero") {
      requestAnimationFrame(() => {
        document.getElementById("hero")?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
    api.ecoStats()
      .then((d) => setStats(d))
      .catch(() => {});
  }, []);

  const homeTarget = user?.role === "admin" ? "/admin" : "/dashboard";

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Clean standalone top bar — NO sidebar on public hero page */}
      <header className="h-16 border-b border-border bg-background/90 backdrop-blur sticky top-0 z-20">
        <div className="max-w-[1200px] mx-auto h-full px-6 flex items-center justify-between gap-4">
          <BrandLogo size="sm" showWordmark />

          <div className="flex items-center gap-2">
            <button
              onClick={() => setDark(!dark)}
              aria-label="Toggle theme"
              className="h-9 w-9 rounded-xl flex items-center justify-center text-foreground hover:bg-muted transition-colors"
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {isAuthenticated ? (
              <Link to={homeTarget} className="btn-primary py-2 px-4 text-xs rounded-xl">
                {user?.role === "admin" ? "Admin Panel" : "Open Dashboard"} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  to="/auth?role=admin"
                  className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground px-3 py-2 rounded-xl hover:bg-muted transition-colors"
                >
                  <ShieldCheck className="h-3.5 w-3.5" /> Admin
                </Link>
                <Link to="/auth?role=driver" className="btn-outline-soft py-2 px-3.5 text-xs rounded-xl">
                  Post a Ride
                </Link>
                <Link to="/auth?role=passenger" className="btn-primary py-2 px-4 text-xs rounded-xl">
                  Book a Ride
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section id="hero" className="gradient-hero px-6 md:px-12 lg:px-20 py-16 md:py-24">
        <div className="max-w-[1200px] mx-auto grid md:grid-cols-2 gap-12 items-center">
          <div>
            <span className="chip-indigo mb-5">Community ride-sharing platform</span>
            <h1 className="font-display text-4xl sm:text-5xl md:text-6xl leading-[1.05] text-foreground mt-3">
              Ride Smarter<br />Across India
            </h1>
            <p className="text-base md:text-lg text-muted-foreground mt-5 max-w-md leading-relaxed">
              Affordable Bike, Auto & Cab rides across cities. Sign in to share overlapping routes,
              split fuel fairly, and cut emissions together.
            </p>
            <div className="flex flex-wrap gap-3 mt-8">
              {isAuthenticated ? (
                user?.role === "admin" ? (
                  <Link to="/admin" className="btn-primary">
                    Open Admin Panel <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : user?.role === "driver" ? (
                  <Link to="/post-ride" className="btn-primary">
                    Post a Ride <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <Link to="/find-rides" className="btn-primary">
                    Book a Ride <ArrowRight className="h-4 w-4" />
                  </Link>
                )
              ) : (
                <>
                  <Link to="/auth?role=passenger" className="btn-primary">
                    Book a Ride <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link to="/auth?role=driver" className="btn-outline-soft">
                    Post a Ride
                  </Link>
                </>
              )}
            </div>
            {!isAuthenticated && (
              <p className="text-xs text-muted-foreground mt-4">
                Platform owner?{" "}
                <Link to="/auth?role=admin" className="font-semibold text-[hsl(var(--primary))] hover:underline">
                  Admin Login →
                </Link>
              </p>
            )}
          </div>

          {/* Route preview card */}
          <div className="relative">
            <div className="absolute -inset-6 bg-[hsl(var(--indigo-soft))] rounded-[3rem] -z-10 blur-2xl opacity-60" />
            <div className="bg-card rounded-[2rem] border border-border shadow-xl p-6 max-w-md mx-auto">
              <div className="flex items-center justify-between mb-5">
                <span className="font-display text-sm text-foreground">Popular Route</span>
                <span className="chip-mint">Live</span>
              </div>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <span className="h-2.5 w-2.5 mt-2 rounded-full bg-[hsl(var(--mint))]" />
                  <div>
                    <p className="text-xs text-muted-foreground">Pickup</p>
                    <p className="font-semibold text-foreground">Panjagutta, Hyderabad</p>
                  </div>
                </div>
                <div className="ml-1 border-l-2 border-dashed border-border h-6" />
                <div className="flex items-start gap-3">
                  <span className="h-2.5 w-2.5 mt-2 rounded-full bg-[hsl(var(--coral))]" />
                  <div>
                    <p className="text-xs text-muted-foreground">Destination</p>
                    <p className="font-semibold text-foreground">Hitech City, Hyderabad</p>
                  </div>
                </div>
              </div>
              {(!isAuthenticated || user?.role === "passenger") && (
                <div className="mt-6 grid grid-cols-3 gap-2 text-center">
                <Link to={isAuthenticated ? "/find-rides?vehicleType=bike" : "/auth?role=passenger"} className="rounded-xl bg-muted py-3 hover:bg-[hsl(var(--indigo-soft))] transition-colors">
                  <Bike className="h-5 w-5 mx-auto text-[hsl(var(--primary))]" />
                  <p className="text-[11px] mt-1 font-medium text-foreground">Bike</p>
                </Link>
                <Link to={isAuthenticated ? "/find-rides?vehicleType=car" : "/auth?role=passenger"} className="rounded-xl bg-muted py-3 hover:bg-[hsl(var(--indigo-soft))] transition-colors">
                  <Car className="h-5 w-5 mx-auto text-[hsl(var(--primary))]" />
                  <p className="text-[11px] mt-1 font-medium text-foreground">Cab</p>
                </Link>
                <Link to={isAuthenticated ? "/find-rides?vehicleType=auto" : "/auth?role=passenger"} className="rounded-xl bg-muted py-3 hover:bg-[hsl(var(--indigo-soft))] transition-colors">
                  <Truck className="h-5 w-5 mx-auto text-[hsl(var(--primary))]" />
                  <p className="text-[11px] mt-1 font-medium text-foreground">Auto</p>
                </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="px-6 md:px-12 lg:px-20 -mt-8 mb-16 relative z-10">
        <div className="max-w-[1200px] mx-auto bg-card rounded-3xl border border-border p-6 shadow-lg grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: MapPin, value: stats.active_trips > 0 ? String(stats.active_trips) : "100+", label: stats.active_trips > 0 ? "Active Trips" : "Cities" },
            { icon: Users, value: stats.active_users > 0 ? String(stats.active_users) : "10M+", label: stats.active_users > 0 ? "Members" : "Happy Users" },
            { icon: Car, value: stats.active_drivers > 0 ? String(stats.active_drivers) : "50K+", label: "Drivers" },
            { icon: Leaf, value: stats.total_co2_saved_kg > 0 ? `${Math.round(stats.total_co2_saved_kg)} kg` : "1.2T", label: "CO₂ Saved" },
          ].map(({ icon: Icon, value, label }) => (
            <div key={label} className="flex flex-col items-center text-center p-3">
              <div className="h-11 w-11 rounded-2xl bg-[hsl(var(--indigo-soft))] flex items-center justify-center mb-2.5">
                <Icon className="h-5 w-5 text-[hsl(var(--primary))]" />
              </div>
              <p className="font-display text-2xl text-foreground">{value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="px-6 md:px-12 lg:px-20 pb-20">
        <div className="max-w-[1200px] mx-auto">
          <span className="chip-mint">How it works</span>
          <h2 className="font-display text-3xl md:text-4xl mt-3 max-w-2xl text-foreground">
            Three steps. Then you're moving.
          </h2>

          <div className="grid md:grid-cols-3 gap-5 mt-8">
            {[
              { n: "01", t: "Choose your login", d: "Sign in as a Passenger to book a ride, or as a Driver to post a route." },
              { n: "02", t: "Match & approve", d: "Search overlapping routes, request seats, and get approved with atomic seat locking." },
              { n: "03", t: "Pay & travel clean", d: "Confirm payment securely, track your ride, and split fuel costs fairly." },
            ].map((s) => (
              <div key={s.n} className="lambo-card">
                <p className="font-mono-label text-[hsl(var(--primary))]">{s.n}</p>
                <h3 className="font-display text-xl mt-2 text-foreground">{s.t}</h3>
                <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="mt-auto border-t border-border py-6 px-6 text-center text-xs text-muted-foreground">
        RideBuddy · Community Ride-Sharing Protocol (CRSP)
      </footer>
    </div>
  );
};

export default Landing;
