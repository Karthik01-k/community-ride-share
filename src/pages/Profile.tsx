import { useState, useEffect, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowRight, Car, Leaf, MapPin, ShieldCheck, Star, User } from "lucide-react";
import { api, ApiBooking, ApiTrip } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { BookingRequests } from "@/components/BookingRequests";

const ProfilePage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, loading: authLoading, isAuthenticated, refreshUser } = useAuth();
  const [bookings, setBookings] = useState<ApiBooking[]>([]);
  const [trips, setTrips] = useState<ApiTrip[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshData = useCallback(async () => {
    try {
      const [tripsData, bookingsData] = await Promise.all([
        user?.role === "driver" ? api.trips.list({ mine: "true" }) : Promise.resolve([] as ApiTrip[]),
        user?.role === "passenger" ? api.bookings.list() : Promise.resolve([] as ApiBooking[]),
      ]);
      setTrips(tripsData);
      setBookings(bookingsData);
      await refreshUser();
    } catch (error: any) {
      toast({ title: "Error loading profile", description: error.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [toast, refreshUser, user?.role]);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate("/auth");
      return;
    }
    if (isAuthenticated) refreshData();
  }, [authLoading, isAuthenticated, navigate, refreshData]);

  if (loading || authLoading) {
    return <div className="p-16 text-center text-sm text-muted-foreground">Loading profile…</div>;
  }
  if (!user) {
    return <div className="p-16 text-center text-sm text-muted-foreground">Profile not found.</div>;
  }

  const trustLabel = user.rating >= 4.5 ? "Excellent" : user.rating >= 3.5 ? "Good" : "Building";
  const stats =
    user.role === "driver"
      ? [
          { v: user.total_rides_as_driver, l: "Rides Posted", icon: Car },
          { v: `${user.total_co2_saved_kg.toFixed(0)} kg`, l: "CO₂ Saved", icon: Leaf },
          { v: user.rating.toFixed(1), l: "Driver Rating", icon: Star },
        ]
      : user.role === "passenger"
      ? [
          { v: user.total_rides_as_passenger, l: "Rides Booked", icon: MapPin },
          { v: `${user.total_co2_saved_kg.toFixed(0)} kg`, l: "CO₂ Saved", icon: Leaf },
          { v: user.rating.toFixed(1), l: "Passenger Rating", icon: Star },
        ]
      : [
          { v: "Admin", l: "Account Type", icon: ShieldCheck },
          { v: user.rating.toFixed(1), l: "Account Rating", icon: Star },
          { v: user.govt_id_verified ? "Verified" : "Unverified", l: "Identity", icon: User },
        ];

  return (
    <div className="min-h-full bg-background px-4 sm:px-6 md:px-10 py-8 max-w-[1000px] mx-auto space-y-6">
      {/* Profile header card */}
      <div className="lambo-card flex items-center gap-5 flex-wrap">
        <div className="h-20 w-20 rounded-3xl bg-[hsl(var(--primary))] text-white flex items-center justify-center text-2xl font-display shrink-0">
          {user.name.slice(0, 1).toUpperCase()}
        </div>
        <div className="flex-1 min-w-[200px]">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="font-display text-2xl md:text-3xl text-foreground">{user.name}</h1>
            {user.govt_id_verified && (
              <span className="chip-mint">
                <ShieldCheck className="h-3 w-3" /> Verified
              </span>
            )}
            <span className="chip-indigo capitalize">{user.role}</span>
          </div>
          <p className="text-sm text-muted-foreground mt-1">{user.email}</p>
          <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1 font-semibold text-[hsl(var(--amber))]">
              <Star className="h-3.5 w-3.5 fill-current" /> {user.rating.toFixed(1)}
            </span>
            <span>·</span>
            <span>Trust: {trustLabel}</span>
          </div>
        </div>
        <Link to="/settings" className="btn-outline-soft py-2.5 px-4 text-xs rounded-xl">
          Settings
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {stats.map((s) => (
          <div key={s.l} className="lambo-card p-5">
            <s.icon className="h-4 w-4 text-[hsl(var(--primary))] mb-2" />
            <p className="font-display text-2xl text-foreground">{s.v}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{s.l}</p>
          </div>
        ))}
      </div>

      {user.role === "driver" && (
        <section className="space-y-4">
          <h2 className="font-display text-xl text-foreground">Your Posted Rides</h2>
          {trips.length === 0 ? (
            <div className="lambo-card py-12 text-center">
              <Car className="h-10 w-10 mx-auto mb-3 text-muted-foreground" />
              <p className="font-display text-lg text-foreground mb-1">No rides posted yet</p>
              <p className="text-sm text-muted-foreground mb-4">Share your route and split fuel costs.</p>
              <Link to="/post-ride" className="btn-primary inline-flex">
                Post a Ride <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            trips.map((trip) => (
              <div key={trip.id} className="space-y-3">
                <div className="lambo-card flex items-start justify-between gap-4 flex-wrap">
                  <div className="flex-1 min-w-[220px]">
                    <p className="font-display text-base text-foreground">
                      {trip.start_location} <span className="text-[hsl(var(--primary))]">→</span> {trip.end_location}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(trip.departure_time).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                    </p>
                    <div className="flex flex-wrap gap-2 mt-3">
                      <span className="chip-indigo">{trip.seats_available}/{trip.seats_total} seats left</span>
                      <span className="chip capitalize">{trip.status}</span>
                      <span className="chip">₹{trip.estimated_fuel_cost}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => navigate(`/trip/${trip.id}`)}
                    className="btn-outline-soft py-2 px-4 text-xs rounded-xl"
                  >
                    View <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
                {trip.bookings && trip.bookings.length > 0 && (
                  <BookingRequests tripId={trip.id} bookings={trip.bookings} onUpdate={refreshData} />
                )}
              </div>
            ))
          )}
        </section>
      )}

      {user.role === "passenger" && (
        <section className="space-y-3">
          <h2 className="font-display text-xl text-foreground">Your Bookings</h2>
          {bookings.length === 0 ? (
            <div className="lambo-card py-12 text-center">
              <MapPin className="h-10 w-10 mx-auto mb-3 text-muted-foreground" />
              <p className="font-display text-lg text-foreground mb-1">No bookings yet</p>
              <p className="text-sm text-muted-foreground mb-4">Find a shared ride on your route.</p>
              <Link to="/find-rides" className="btn-primary inline-flex">
                Find Rides <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            bookings.map((b) => (
              <div key={b.id} className="lambo-card flex items-start justify-between gap-4 flex-wrap">
                <div className="flex-1 min-w-[220px]">
                  <p className="font-display text-base text-foreground">
                    {b.pickup_location} <span className="text-[hsl(var(--primary))]">→</span> {b.drop_location}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Driver: {b.trip?.driver?.name || "Driver"} · {b.seats_requested} seat(s)
                  </p>
                  <div className="flex gap-2 mt-2">
                    <span className={b.status === "confirmed" ? "chip-mint capitalize" : "chip-indigo capitalize"}>
                      {b.status.replace(/_/g, " ")}
                    </span>
                    {b.cost_contribution > 0 && <span className="chip">₹{b.cost_contribution}</span>}
                  </div>
                </div>
                <button
                  onClick={() => navigate(`/trip/${b.trip_id}`)}
                  className="btn-outline-soft py-2 px-4 text-xs rounded-xl"
                >
                  View <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ))
          )}
        </section>
      )}

      {user.role === "admin" && (
        <div className="lambo-card flex items-center justify-between gap-4 flex-wrap">
          <div>
            <p className="font-display text-lg text-foreground">Administrator tools</p>
            <p className="text-sm text-muted-foreground mt-1">Manage users, trips, and platform activity.</p>
          </div>
          <Link to="/admin" className="btn-primary py-2.5 px-4 text-xs rounded-xl">
            Open Admin Panel <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}
    </div>
  );
};

export default ProfilePage;
