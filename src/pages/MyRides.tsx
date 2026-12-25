import { useEffect, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, ApiBooking, ApiTrip } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Bike, Car, Truck, ArrowRight, Wallet, X } from "lucide-react";

const passengerTabs = ["Upcoming", "Completed", "Cancelled"] as const;
const driverTabs = ["Posted"] as const;
type RideTab = (typeof passengerTabs)[number] | (typeof driverTabs)[number];

const MyRides = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const isDriver = user?.role === "driver";
  const tabs: readonly RideTab[] = isDriver ? driverTabs : passengerTabs;
  const [tab, setTab] = useState<RideTab>(isDriver ? "Posted" : "Upcoming");
  const [rides, setRides] = useState<ApiBooking[]>([]);
  const [postedTrips, setPostedTrips] = useState<ApiTrip[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [bookings, mine] = await Promise.all([
        isDriver ? Promise.resolve([] as ApiBooking[]) : api.bookings.list(),
        isDriver ? api.trips.list({ mine: "true" }) : Promise.resolve([] as ApiTrip[]),
      ]);
      setRides(bookings);
      setPostedTrips(mine);
    } catch (e: any) {
      toast({ title: "Error loading rides", description: e.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [isDriver, toast]);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate("/auth");
      return;
    }
    if (isAuthenticated) loadData();
  }, [authLoading, isAuthenticated, navigate, loadData]);

  useEffect(() => {
    setTab(isDriver ? "Posted" : "Upcoming");
  }, [isDriver]);

  const cancelBooking = async (id: string) => {
    try {
      await api.bookings.cancel(id);
      toast({ title: "Booking cancelled", description: "Any locked seats have been restored." });
      loadData();
    } catch (e: any) {
      toast({ title: "Could not cancel", description: e.message, variant: "destructive" });
    }
  };

  const filtered = rides.filter((r) => {
    if (tab === "Upcoming")
      return ["pending", "pending_driver_approval", "approved_pending_payment", "confirmed"].includes(r.status);
    if (tab === "Completed") return r.status === "completed";
    return ["rejected", "cancelled", "payment_failed"].includes(r.status);
  });

  const iconFor = (t: string) => (t === "bike" ? Bike : t === "auto" ? Truck : Car);

  const badgeClass = (status: string) => {
    if (status === "confirmed" || status === "completed") return "chip-mint";
    if (["rejected", "cancelled", "payment_failed"].includes(status)) return "chip bg-destructive/15 text-destructive";
    return "chip-indigo";
  };

  return (
    <div className="min-h-full bg-background px-4 sm:px-6 md:px-10 py-8 max-w-[920px] mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Link to="/dashboard" className="h-10 w-10 rounded-xl bg-card border border-border flex items-center justify-center">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <h1 className="font-display text-2xl text-foreground">My Rides</h1>
      </div>

      <div className={`grid ${isDriver ? "grid-cols-1" : "grid-cols-3"} p-1 bg-muted rounded-2xl mb-6`}>
        {tabs.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition ${
              tab === t ? "bg-[hsl(var(--primary))] text-white shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => <div key={i} className="lambo-card h-24 animate-pulse bg-muted/50" />)}
        </div>
      ) : tab === "Posted" ? (
        <div className="space-y-3">
          {postedTrips.length === 0 ? (
            <div className="lambo-card text-center py-12">
              <p className="text-sm text-muted-foreground">You haven't posted any rides yet.</p>
              <Link to="/post-ride" className="btn-primary mt-4 inline-flex">Post a Ride</Link>
            </div>
          ) : (
            postedTrips.map((trip) => {
              const Icon = iconFor(trip.vehicle?.type || "car");
              const pendingCount = trip.bookings?.filter((b) => b.status === "pending_driver_approval").length || 0;
              return (
                <Link
                  key={trip.id}
                  to={`/profile`}
                  className="lambo-card flex items-center gap-4 hover:border-[hsl(var(--primary))] transition-colors"
                >
                  <div className="h-12 w-12 rounded-xl bg-[hsl(var(--indigo-soft))] flex items-center justify-center shrink-0">
                    <Icon className="h-5 w-5 text-[hsl(var(--primary))]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-muted-foreground">
                      {new Date(trip.departure_time).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                    </p>
                    <p className="font-semibold text-sm text-foreground truncate">
                      {trip.start_location} → {trip.end_location}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {trip.seats_available}/{trip.seats_total} seats available
                      {pendingCount > 0 ? ` · ${pendingCount} pending request(s)` : ""}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-display text-base text-foreground">₹{trip.estimated_fuel_cost}</p>
                    <span className="chip-mint mt-1 capitalize">{trip.status}</span>
                  </div>
                </Link>
              );
            })
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.length === 0 && (
            <div className="lambo-card text-center py-12">
              <p className="text-sm text-muted-foreground">No {tab.toLowerCase()} rides yet.</p>
              <Link to="/find-rides" className="btn-primary mt-4 inline-flex">Book a Ride</Link>
            </div>
          )}
          {filtered.map((r) => {
            const Icon = iconFor(r.trip?.vehicle?.type || "car");
            const canPay = r.status === "approved_pending_payment";
            const canCancel = ["pending_driver_approval", "approved_pending_payment", "confirmed"].includes(r.status);
            return (
              <div key={r.id} className="lambo-card space-y-3">
                <Link to={`/trip/${r.trip_id}`} className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-xl bg-[hsl(var(--indigo-soft))] flex items-center justify-center shrink-0">
                    <Icon className="h-5 w-5 text-[hsl(var(--primary))]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-muted-foreground">
                      {r.trip?.departure_time
                        ? new Date(r.trip.departure_time).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })
                        : "Scheduled"}
                    </p>
                    <p className="font-semibold text-sm text-foreground truncate">
                      {r.pickup_location} → {r.drop_location}
                    </p>
                    <p className="text-[11px] text-muted-foreground capitalize mt-0.5">
                      {r.trip?.vehicle?.type || "car"} · {r.seats_requested} seat(s)
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-display text-base text-foreground">
                      ₹{r.cost_contribution || r.trip?.estimated_fuel_cost || 0}
                    </p>
                    <span className={`${badgeClass(r.status)} mt-1 capitalize`}>
                      {r.status.replace(/_/g, " ")}
                    </span>
                  </div>
                </Link>

                {(canPay || canCancel) && (
                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
                    {canPay && (
                      <Link
                        to={`/payment?bookingId=${r.id}`}
                        className="btn-mint py-2 px-4 text-xs rounded-xl"
                      >
                        <Wallet className="h-3.5 w-3.5" /> Pay Now
                      </Link>
                    )}
                    {canCancel && (
                      <button
                        onClick={() => cancelBooking(r.id)}
                        className="btn-outline-soft py-2 px-4 text-xs rounded-xl text-destructive hover:border-destructive hover:text-destructive"
                      >
                        <X className="h-3.5 w-3.5" /> Cancel
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {isDriver ? (
        <Link to="/post-ride" className="btn-outline-soft w-full mt-6">
          Post Another Ride <ArrowRight className="h-4 w-4" />
        </Link>
      ) : (
        <Link to="/find-rides" className="btn-outline-soft w-full mt-6">
          Find More Rides <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
};

export default MyRides;
