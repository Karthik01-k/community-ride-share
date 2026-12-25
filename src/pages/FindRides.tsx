import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import TripCard from "@/components/TripCard";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Search, MapPin, Calendar, Bike, Car, Truck, SlidersHorizontal, X } from "lucide-react";
import { api, ApiTrip } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

const VEHICLES = [
  { key: "", label: "All", icon: SlidersHorizontal },
  { key: "car", label: "Car", icon: Car },
  { key: "bike", label: "Bike", icon: Bike },
  { key: "auto", label: "Auto", icon: Truck },
];

const FindRides = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { toast } = useToast();

  const [trips, setTrips] = useState<ApiTrip[]>([]);
  const [loading, setLoading] = useState(true);
  const [fromLocation, setFromLocation] = useState(searchParams.get("from") || "");
  const [toLocation, setToLocation] = useState(searchParams.get("to") || "");
  const [date, setDate] = useState(searchParams.get("date") || "");
  const [vehicleType, setVehicleType] = useState(searchParams.get("vehicleType") || "");
  const [sort, setSort] = useState(searchParams.get("sort") || "soonest");

  const fetchTrips = useCallback(
    async (overrides?: { from?: string; to?: string; date?: string; vehicleType?: string; sort?: string }) => {
      setLoading(true);
      try {
        const params = {
          from: (overrides?.from ?? fromLocation).trim() || undefined,
          to: (overrides?.to ?? toLocation).trim() || undefined,
          date: (overrides?.date ?? date) || undefined,
          vehicleType: (overrides?.vehicleType ?? vehicleType) || undefined,
          sort: overrides?.sort ?? sort,
        };
        const data = await api.trips.list(params);
        setTrips(data);
      } catch (error: any) {
        toast({ title: "Error loading trips", description: error.message, variant: "destructive" });
      } finally {
        setLoading(false);
      }
    },
    [fromLocation, toLocation, date, vehicleType, sort, toast]
  );

  useEffect(() => {
    fetchTrips();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vehicleType, sort]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const next = new URLSearchParams();
    if (fromLocation.trim()) next.set("from", fromLocation.trim());
    if (toLocation.trim()) next.set("to", toLocation.trim());
    if (date) next.set("date", date);
    if (vehicleType) next.set("vehicleType", vehicleType);
    if (sort !== "soonest") next.set("sort", sort);
    setSearchParams(next);
    fetchTrips();
  };

  const clearFilters = () => {
    setFromLocation("");
    setToLocation("");
    setDate("");
    setVehicleType("");
    setSort("soonest");
    setSearchParams({});
    fetchTrips({ from: "", to: "", date: "", vehicleType: "", sort: "soonest" });
  };

  const hasFilters = !!(fromLocation || toLocation || date || vehicleType);

  return (
    <div className="min-h-full bg-background px-4 sm:px-6 md:px-10 py-8 max-w-[1100px] mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap mb-6">
        <div>
          <span className="chip-indigo mb-2">Browse Open Routes</span>
          <h1 className="font-display text-3xl md:text-4xl text-foreground mt-2">Find Your Next Ride</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Search overlapping community rides and split fuel costs fairly.
          </p>
        </div>
      </div>

      {/* Search card */}
      <form onSubmit={handleSearch} className="lambo-card mb-6 space-y-4">
        <div className="grid sm:grid-cols-2 md:grid-cols-[1fr_1fr_1fr_auto] gap-3 items-end">
          <div className="space-y-1.5">
            <Label htmlFor="from" className="text-xs font-medium text-muted-foreground">From</Label>
            <div className="relative">
              <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[hsl(var(--mint))]" />
              <Input
                id="from"
                value={fromLocation}
                onChange={(e) => setFromLocation(e.target.value)}
                placeholder="Starting location"
                className="pl-10 h-11 rounded-xl"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="to" className="text-xs font-medium text-muted-foreground">To</Label>
            <div className="relative">
              <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[hsl(var(--coral))]" />
              <Input
                id="to"
                value={toLocation}
                onChange={(e) => setToLocation(e.target.value)}
                placeholder="Destination"
                className="pl-10 h-11 rounded-xl"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="date" className="text-xs font-medium text-muted-foreground">Date</Label>
            <div className="relative">
              <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="pl-10 h-11 rounded-xl"
              />
            </div>
          </div>

          <button type="submit" className="btn-primary h-11 px-5 rounded-xl">
            <Search className="h-4 w-4" /> Search
          </button>
        </div>

        {/* Vehicle filter pills & sort */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border">
          <div className="flex flex-wrap items-center gap-2">
            {VEHICLES.map((v) => {
              const active = vehicleType === v.key;
              return (
                <button
                  key={v.key || "all"}
                  type="button"
                  onClick={() => setVehicleType(v.key)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                    active
                      ? "bg-[hsl(var(--primary))] text-white"
                      : "bg-muted text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <v.icon className="h-3.5 w-3.5" /> {v.label}
                </button>
              );
            })}
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 text-xs font-medium text-destructive hover:underline ml-2"
              >
                <X className="h-3 w-3" /> Clear
              </button>
            )}
          </div>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort trips"
            className="h-9 px-3 rounded-xl border border-border bg-background text-xs font-medium text-foreground focus:outline-none focus:border-[hsl(var(--primary))]"
          >
            <option value="soonest">Sort: Soonest first</option>
            <option value="price">Sort: Lowest fuel cost</option>
            <option value="seats">Sort: Most seats</option>
          </select>
        </div>
      </form>

      {/* Results */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display text-lg text-foreground">
          Available Routes <span className="text-[hsl(var(--primary))]">({trips.length})</span>
        </h2>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="lambo-card h-36 animate-pulse bg-muted/50" />
          ))}
        </div>
      ) : trips.length === 0 ? (
        <div className="lambo-card py-14 text-center">
          <p className="font-display text-lg text-foreground mb-1">No matching rides found</p>
          <p className="text-sm text-muted-foreground mb-5">
            Try clearing your filters or changing your route and date.
          </p>
          <div className="flex justify-center gap-3">
            {hasFilters && (
              <button onClick={clearFilters} className="btn-outline-soft py-2.5 px-5 text-xs rounded-xl">
                Clear Filters
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid gap-3">
          {trips.map((trip) => (
            <TripCard
              key={trip.id}
              id={trip.id}
              startLocation={trip.start_location}
              endLocation={trip.end_location}
              departureTime={trip.departure_time}
              seatsAvailable={trip.seats_available}
              seatsTotal={trip.seats_total}
              estimatedFuelCost={trip.estimated_fuel_cost}
              driverName={trip.driver?.name || "Driver"}
              driverRating={trip.driver?.rating ?? 5}
              driverVerified={trip.driver?.govt_id_verified}
              vehicleType={trip.vehicle?.type || "car"}
              vehicleModel={trip.vehicle?.model}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default FindRides;
