import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ArrowLeft, ArrowRight, Calendar, Car, IndianRupee, MapPin, ShieldCheck, Star, User, Wallet,
} from "lucide-react";
import { api, ApiTrip } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { RouteMap } from "@/components/RouteMap";

const TripDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, isAuthenticated } = useAuth();
  const isPassenger = user?.role === "passenger";

  const [trip, setTrip] = useState<ApiTrip | null>(null);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [seatsRequested, setSeatsRequested] = useState("1");

  const loadTrip = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await api.trips.get(id);
      setTrip(data);
    } catch (error: any) {
      toast({ title: "Error loading trip", description: error.message, variant: "destructive" });
      navigate(user?.role === "driver" ? "/dashboard" : "/find-rides");
    } finally {
      setLoading(false);
    }
  }, [id, navigate, toast, user?.role]);

  useEffect(() => {
    loadTrip();
  }, [loadTrip]);

  const handleBooking = async () => {
    if (!trip) return;
    if (user?.role !== "passenger") return;
    if (!isAuthenticated) {
      toast({ title: "Sign in required", description: "Please sign in to book a seat." });
      navigate("/auth");
      return;
    }
    if (user?.id === trip.driver.id) {
      toast({ title: "Cannot book your own trip", variant: "destructive" });
      return;
    }
    const seats = parseInt(seatsRequested);
    if (Number.isNaN(seats) || seats < 1 || seats > trip.seats_available) {
      toast({
        title: "Invalid seat count",
        description: `Available seats: ${trip.seats_available}`,
        variant: "destructive",
      });
      return;
    }
    try {
      setBookingLoading(true);
      await api.bookings.create({
        trip_id: trip.id,
        seats_requested: seats,
        pickup_location: trip.start_location,
        pickup_coords: trip.start_coords,
        drop_location: trip.end_location,
        drop_coords: trip.end_coords,
      });
      toast({
        title: "Booking request sent!",
        description: "The driver will review and approve your seat request.",
      });
      navigate("/my-rides");
    } catch (error: any) {
      toast({ title: "Booking failed", description: error.message, variant: "destructive" });
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-[1100px] mx-auto px-6 py-16 text-center text-sm text-muted-foreground">
        Loading trip details…
      </div>
    );
  }
  if (!trip) {
    return (
      <div className="max-w-[1100px] mx-auto px-6 py-16 text-center text-sm text-muted-foreground">
        Trip not found.
      </div>
    );
  }

  const formattedDate = new Date(trip.departure_time).toLocaleString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  });
  const seatsNum = Math.max(1, parseInt(seatsRequested) || 1);
  const perSeat = Math.max(10, Math.round(trip.estimated_fuel_cost / Math.max(1, trip.seats_total + 1)));
  const totalEstimate = perSeat * seatsNum;
  const existing = trip.my_booking;
  const isOwner = user?.id === trip.driver.id;

  return (
    <div className="min-h-full bg-background px-4 sm:px-6 md:px-10 py-8 max-w-[1100px] mx-auto">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6"
      >
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      <div className="mb-6">
        <span className="chip-indigo mb-2">Trip #{trip.id.slice(-6).toUpperCase()}</span>
        <h1 className="font-display text-2xl sm:text-3xl md:text-4xl text-foreground mt-2">
          {trip.start_location} <span className="text-[hsl(var(--primary))]">→</span> {trip.end_location}
        </h1>
      </div>

      <div className="grid lg:grid-cols-[1.4fr_1fr] gap-6">
        {/* Left column */}
        <div className="space-y-5">
          {trip.start_coords && trip.end_coords && (
            <div className="lambo-card p-0 overflow-hidden">
              <RouteMap
                origin={trip.start_coords}
                destination={trip.end_coords}
                polyline={trip.route_polyline || undefined}
                startLabel={trip.start_location}
                endLabel={trip.end_location}
                className="w-full h-[280px]"
              />
              <div className="grid grid-cols-3 divide-x divide-border border-t border-border">
                <div className="p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Distance</p>
                  <p className="font-display text-lg text-foreground mt-0.5">
                    {trip.total_distance_km ? `${trip.total_distance_km.toFixed(1)} km` : "Est."}
                  </p>
                </div>
                <div className="p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Est. per seat</p>
                  <p className="font-display text-lg text-foreground mt-0.5">₹{perSeat}</p>
                </div>
                <div className="p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Seats left</p>
                  <p className="font-display text-lg text-[hsl(var(--primary))] mt-0.5">{trip.seats_available}</p>
                </div>
              </div>
            </div>
          )}

          <div className="lambo-card space-y-4">
            <p className="eyebrow">Trip Details</p>
            <Row icon={<MapPin className="h-4 w-4 text-[hsl(var(--mint))]" />} label="Pickup" value={trip.start_location} />
            <Row icon={<MapPin className="h-4 w-4 text-[hsl(var(--coral))]" />} label="Destination" value={trip.end_location} />
            <Row icon={<Calendar className="h-4 w-4 text-[hsl(var(--primary))]" />} label="Departure" value={formattedDate} />
            <Row
              icon={<Car className="h-4 w-4 text-[hsl(var(--primary))]" />}
              label="Vehicle"
              value={`${trip.vehicle.type.toUpperCase()} · ${trip.vehicle.model}${trip.vehicle.number_plate && trip.vehicle.number_plate !== "TBD" ? ` (${trip.vehicle.number_plate})` : ""}`}
            />
          </div>

          <div className="lambo-card flex items-center gap-4">
            <div className="h-12 w-12 rounded-2xl bg-[hsl(var(--indigo-soft))] flex items-center justify-center shrink-0">
              <User className="h-5 w-5 text-[hsl(var(--primary))]" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Driver</p>
              <p className="font-display text-lg text-foreground flex items-center gap-1.5 truncate">
                {trip.driver.name}
                {trip.driver.govt_id_verified && (
                  <ShieldCheck className="h-4 w-4 text-[hsl(var(--mint))] shrink-0" />
                )}
              </p>
            </div>
            <span className="chip-indigo">
              <Star className="h-3 w-3 text-[hsl(var(--amber))] fill-current" /> {trip.driver.rating.toFixed(1)}
            </span>
          </div>
        </div>

        {/* Right sticky booking card */}
        <aside className="lg:sticky lg:top-24 self-start space-y-4">
          <div className="lambo-card space-y-5">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                {isPassenger
                  ? `Estimated contribution (${seatsNum} seat${seatsNum > 1 ? "s" : ""})`
                  : "Estimated fuel cost"}
              </p>
              <p className="font-display text-4xl text-foreground flex items-center mt-1">
                <IndianRupee className="h-7 w-7" />{isPassenger ? totalEstimate : Math.round(trip.estimated_fuel_cost)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Full trip fuel estimate: ₹{trip.estimated_fuel_cost.toFixed(0)} · {trip.seats_available} seat(s) left
              </p>
            </div>

            <div className="h-px bg-border" />

            {!existing && !isOwner && isPassenger && (
              <div className="space-y-1.5">
                <Label htmlFor="seats" className="text-xs font-medium text-muted-foreground">Seats to request</Label>
                <Input
                  id="seats"
                  type="number"
                  min={1}
                  max={Math.max(1, trip.seats_available)}
                  value={seatsRequested}
                  onChange={(e) => setSeatsRequested(e.target.value)}
                  className="rounded-xl h-11"
                />
              </div>
            )}

            {existing ? (
              <div className="space-y-3">
                <div className="rounded-xl bg-[hsl(var(--mint-soft))] px-4 py-3 text-center">
                  <p className="text-xs font-semibold text-foreground capitalize">
                    Booking Status: {existing.status.replace(/_/g, " ")}
                  </p>
                </div>
                {existing.status === "approved_pending_payment" && (
                  <Link
                    to={`/payment?bookingId=${existing.id}`}
                    className="btn-mint w-full"
                  >
                    <Wallet className="h-4 w-4" /> Pay ₹{existing.cost_contribution || totalEstimate}
                  </Link>
                )}
                <Link to="/my-rides" className="btn-outline-soft w-full">
                  View in My Rides <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ) : isOwner ? (
              <Link to="/profile" className="btn-outline-soft w-full">
                Manage Your Trip <ArrowRight className="h-4 w-4" />
              </Link>
            ) : !isPassenger ? (
              <p className="text-xs text-center text-muted-foreground">
                Ride booking is available to passenger accounts.
              </p>
            ) : (
              <button
                onClick={handleBooking}
                disabled={bookingLoading || trip.seats_available === 0}
                className="btn-primary w-full disabled:opacity-50"
              >
                {trip.seats_available === 0
                  ? "Trip Full"
                  : bookingLoading
                  ? "Sending Request…"
                  : "Request Seat"}
                {trip.seats_available > 0 && <ArrowRight className="h-4 w-4" />}
              </button>
            )}

            {(isPassenger || isOwner) && (
              <p className="text-[11px] text-center text-muted-foreground">
                {isPassenger
                  ? "Your request goes to the driver first. Seats are locked upon approval."
                  : "Manage passenger requests for this trip from your profile."}
              </p>
            )}
          </div>

          {isPassenger && (
            <Link
              to={existing ? `/payment?bookingId=${existing.id}` : "/payment"}
              className="lambo-card flex items-center justify-between hover:border-[hsl(var(--primary))] transition-colors"
            >
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Payment Methods</p>
                <p className="text-sm font-semibold text-foreground mt-0.5">UPI · Card · Cash</p>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
            </Link>
          )}
        </aside>
      </div>
    </div>
  );
};

const Row = ({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) => (
  <div className="flex items-center gap-3.5">
    <div className="h-9 w-9 rounded-xl bg-muted flex items-center justify-center shrink-0">{icon}</div>
    <div className="min-w-0 flex-1">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="text-sm font-medium text-foreground truncate">{value}</p>
    </div>
  </div>
);

export default TripDetail;
