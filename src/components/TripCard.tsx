import { ArrowRight, Bike, Calendar, Car, IndianRupee, ShieldCheck, Star, Truck, Users } from "lucide-react";
import { Link } from "react-router-dom";

interface TripCardProps {
  id: string;
  startLocation: string;
  endLocation: string;
  departureTime: string;
  seatsAvailable: number;
  seatsTotal?: number;
  estimatedFuelCost: number;
  driverName: string;
  driverRating: number;
  driverVerified?: boolean;
  vehicleType: string;
  vehicleModel?: string;
}

const vehicleIcon = (type: string) => {
  if (type === "bike") return Bike;
  if (type === "auto") return Truck;
  return Car;
};

const TripCard = ({
  id,
  startLocation,
  endLocation,
  departureTime,
  seatsAvailable,
  seatsTotal,
  estimatedFuelCost,
  driverName,
  driverRating,
  driverVerified,
  vehicleType,
  vehicleModel,
}: TripCardProps) => {
  const formattedDate = new Date(departureTime).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

  const Icon = vehicleIcon(vehicleType);
  const perSeat = Math.max(10, Math.round(estimatedFuelCost / Math.max(1, (seatsTotal || seatsAvailable) + 1)));

  return (
    <Link
      to={`/trip/${id}`}
      className="group block bg-card border border-border rounded-2xl p-5 md:p-6 hover:border-[hsl(var(--primary))] hover:shadow-md transition-all"
    >
      <div className="flex flex-col md:flex-row md:items-center gap-5">
        {/* Route timeline */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start gap-3">
            <div className="flex flex-col items-center pt-1.5 shrink-0">
              <span className="h-2.5 w-2.5 rounded-full bg-[hsl(var(--mint))]" />
              <span className="h-7 w-px bg-border my-1" />
              <span className="h-2.5 w-2.5 rounded-full bg-[hsl(var(--coral))]" />
            </div>
            <div className="flex-1 min-w-0 space-y-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">From</p>
                <p className="font-display text-base text-foreground truncate">{startLocation}</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">To</p>
                <p className="font-display text-base text-foreground truncate">{endLocation}</p>
              </div>
            </div>
          </div>

          {/* Meta chips */}
          <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-border">
            <span className="chip">
              <Calendar className="h-3 w-3" /> {formattedDate}
            </span>
            <span className="chip-indigo capitalize">
              <Icon className="h-3 w-3" /> {vehicleModel ? `${vehicleType} · ${vehicleModel}` : vehicleType}
            </span>
            <span className="chip">
              <Users className="h-3 w-3" /> {seatsAvailable} seat{seatsAvailable === 1 ? "" : "s"} left
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground ml-auto">
              {driverName}
              {driverVerified && <ShieldCheck className="h-3.5 w-3.5 text-[hsl(var(--mint))]" />}
              <span className="inline-flex items-center gap-0.5 text-[hsl(var(--amber))] font-semibold ml-1">
                <Star className="h-3 w-3 fill-current" /> {driverRating.toFixed(1)}
              </span>
            </span>
          </div>
        </div>

        {/* Price + Action */}
        <div className="flex md:flex-col items-center justify-between md:items-end md:justify-center gap-3 pt-4 md:pt-0 border-t md:border-t-0 md:border-l border-border md:pl-6 md:min-w-[165px]">
          <div className="md:text-right">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Est. per seat</p>
            <p className="font-display text-2xl text-foreground flex items-center md:justify-end">
              <IndianRupee className="h-4 w-4" />{perSeat}
            </p>
            <p className="text-[11px] text-muted-foreground">Fuel total ₹{estimatedFuelCost.toFixed(0)}</p>
          </div>
          <span className="btn-primary py-2.5 px-4 text-xs rounded-xl group-hover:translate-x-0.5 transition-transform">
            View Ride <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
};

export default TripCard;
