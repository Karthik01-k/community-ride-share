import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Phone, MessageCircle, Shield, MapPin } from "lucide-react";
import { api, ApiBooking } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { RouteMap } from "@/components/RouteMap";

const STEPS = ["Requested", "Approved", "Confirmed", "Started", "Complete"];

const TrackRide = () => {
  const { isAuthenticated } = useAuth();
  const [booking, setBooking] = useState<ApiBooking | null>(null);

  useEffect(() => {
    if (!isAuthenticated) return;
    api.bookings.active()
      .then((b) => setBooking(b))
      .catch(() => setBooking(null));
  }, [isAuthenticated]);

  const activeIndex = booking
    ? booking.status === "confirmed"
      ? 2
      : booking.status === "approved_pending_payment"
      ? 1
      : 0
    : 1;

  const driverName = booking?.trip?.driver?.name || "Ramesh Kumar";
  const driverRating = booking?.trip?.driver?.rating ?? 4.8;
  const vehicleInfo = booking?.trip?.vehicle
    ? `${booking.trip.vehicle.number_plate || "TS12FG1877"} · ${booking.trip.vehicle.model}`
    : "TS12FG1877 · Bajaj Pulsar";
  const statusLabel = booking
    ? booking.status === "confirmed"
      ? "Ride confirmed — driver is preparing to depart"
      : booking.status === "approved_pending_payment"
      ? "Driver approved — complete payment to confirm"
      : "Waiting for driver approval"
    : "Preview mode — book a ride to track live";

  return (
    <div className="min-h-full bg-background px-4 sm:px-6 md:px-10 py-8 max-w-[900px] mx-auto">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <Link to="/dashboard" className="h-10 w-10 rounded-xl bg-card border border-border flex items-center justify-center">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <h1 className="font-display text-xl text-foreground">Track Ride</h1>
        </div>
        <Link to="/support" className="h-10 px-3 rounded-xl bg-card border border-border flex items-center gap-1.5 text-xs font-semibold text-[hsl(var(--primary))]">
          <Shield className="h-4 w-4" /> Safety
        </Link>
      </div>

      {booking?.trip?.start_coords && booking?.trip?.end_coords ? (
        <div className="mb-6 rounded-3xl overflow-hidden border border-border">
          <RouteMap
            origin={booking.trip.start_coords}
            destination={booking.trip.end_coords}
            polyline={booking.trip.route_polyline || undefined}
            startLabel={booking.pickup_location}
            endLabel={booking.drop_location}
            className="w-full h-64 md:h-80"
          />
        </div>
      ) : (
        <div className="rounded-3xl bg-[hsl(var(--indigo-soft))] h-64 md:h-80 mb-6 flex flex-col items-center justify-center relative overflow-hidden p-6 text-center">
          <MapPin className="h-12 w-12 text-[hsl(var(--primary))] mb-2" />
          <p className="text-sm font-medium text-foreground">Live route view</p>
          <p className="text-xs text-muted-foreground mt-1">Book an open ride to track your exact route here.</p>
          <span className="absolute bottom-4 right-4 chip-indigo">1.2 km</span>
        </div>
      )}

      <div className="lambo-card">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-2xl bg-[hsl(var(--indigo-soft))] text-[hsl(var(--primary))] flex items-center justify-center text-xl font-bold shrink-0">
            {driverName.slice(0, 1).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-display text-lg text-foreground truncate">{driverName}</p>
            <p className="text-xs text-muted-foreground truncate">★ {driverRating.toFixed(1)} · {vehicleInfo}</p>
          </div>
          <a href="tel:+911800000000" aria-label="Call driver" className="h-11 w-11 rounded-full bg-[hsl(var(--mint-soft))] flex items-center justify-center">
            <Phone className="h-4 w-4 text-[hsl(var(--mint))]" />
          </a>
          <Link to="/support" aria-label="Chat support" className="h-11 w-11 rounded-full bg-[hsl(var(--indigo-soft))] flex items-center justify-center">
            <MessageCircle className="h-4 w-4 text-[hsl(var(--primary))]" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-border">
          <div>
            <p className="text-xs text-muted-foreground">Est. Duration</p>
            <p className="font-display text-xl text-foreground mt-1">
              {booking?.trip?.estimated_duration_minutes ? `${booking.trip.estimated_duration_minutes} min` : "15 min"}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Distance</p>
            <p className="font-display text-xl text-foreground mt-1">
              {booking?.trip?.total_distance_km ? `${booking.trip.total_distance_km.toFixed(1)} km` : "1.2 km"}
            </p>
          </div>
        </div>

        <div className="mt-6">
          <p className="text-xs font-semibold text-[hsl(var(--primary))] mb-3">{statusLabel}</p>
          <div className="flex items-center gap-1.5">
            {STEPS.map((s, i) => (
              <div key={s} className="flex-1">
                <div className={`h-1.5 rounded-full ${i <= activeIndex ? "bg-[hsl(var(--primary))]" : "bg-muted"}`} />
                <p className="text-[10px] text-muted-foreground mt-1.5 text-center truncate">{s}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrackRide;
