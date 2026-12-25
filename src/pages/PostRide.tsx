import { useState, useEffect } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Car, Bike, Truck, Info } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { LocationPicker } from "@/components/LocationPicker";
import { RouteMap } from "@/components/RouteMap";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type VehicleType = "car" | "bike" | "auto";
const VEHICLE_META: Record<
  VehicleType,
  { label: string; Icon: typeof Car; min: number; max: number; defaultSeats: number }
> = {
  car: { label: "Car", Icon: Car, min: 1, max: 6, defaultSeats: 3 },
  bike: { label: "Bike", Icon: Bike, min: 1, max: 1, defaultSeats: 1 },
  auto: { label: "Auto", Icon: Truck, min: 1, max: 3, defaultSeats: 3 },
};

const PostRide = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const { isAuthenticated, loading: authLoading } = useAuth();

  const [startLocation, setStartLocation] = useState(() => searchParams.get("start") || "");
  const [endLocation, setEndLocation] = useState(() => searchParams.get("destination") || "");
  const [startCoords, setStartCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [endCoords, setEndCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [departureTime, setDepartureTime] = useState("");
  const [vehicleType, setVehicleType] = useState<VehicleType>("car");
  const [vehicleModel, setVehicleModel] = useState("");
  const [numberPlate, setNumberPlate] = useState("");
  const [seatsAvailable, setSeatsAvailable] = useState("3");
  const [fuelCost, setFuelCost] = useState("150");
  const [loading, setLoading] = useState(false);
  const [routeInfo, setRouteInfo] = useState<{
    distance_km: number;
    duration_minutes: number;
    polyline: string | null;
    route_points?: Array<{ lat: number; lng: number }>;
  } | null>(null);
  const [calculatingRoute, setCalculatingRoute] = useState(false);

  const vMeta = VEHICLE_META[vehicleType];

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate("/auth");
    }
  }, [authLoading, isAuthenticated, navigate]);

  const handleVehicleChange = (v: VehicleType) => {
    setVehicleType(v);
    setSeatsAvailable(String(VEHICLE_META[v].defaultSeats));
  };

  useEffect(() => {
    const validStart = startCoords && startCoords.lat !== 0;
    const validEnd = endCoords && endCoords.lat !== 0;
    if (!validStart || !validEnd) return;

    setCalculatingRoute(true);
    api.routes
      .calculate(startCoords, endCoords)
      .then((data) => {
        setRouteInfo(data);
        setFuelCost(String(Math.max(20, Math.round(data.distance_km * 8))));
      })
      .catch(() => {
        setRouteInfo(null);
      })
      .finally(() => setCalculatingRoute(false));
  }, [startCoords, endCoords]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!startLocation.trim() || !endLocation.trim() || !departureTime) {
      toast({
        title: "Missing information",
        description: "Please enter start, destination, and departure time.",
        variant: "destructive",
      });
      return;
    }
    const seatsNum = parseInt(seatsAvailable);
    if (!Number.isFinite(seatsNum) || seatsNum < vMeta.min || seatsNum > vMeta.max) {
      toast({
        title: "Invalid seat count",
        description: `${vMeta.label} allows ${vMeta.min}–${vMeta.max} passenger(s).`,
        variant: "destructive",
      });
      return;
    }
    const fuelNum = parseFloat(fuelCost);
    if (!Number.isFinite(fuelNum) || fuelNum <= 0) {
      toast({ title: "Invalid fuel estimate", description: "Enter a positive amount.", variant: "destructive" });
      return;
    }

    try {
      setLoading(true);
      await api.trips.create({
        start_location: startLocation.trim(),
        end_location: endLocation.trim(),
        start_coords: startCoords && startCoords.lat !== 0 ? startCoords : { lat: 17.4256, lng: 78.4508 },
        end_coords: endCoords && endCoords.lat !== 0 ? endCoords : { lat: 17.4435, lng: 78.3772 },
        route_polyline: routeInfo?.polyline || null,
        route_points: routeInfo?.route_points || [],
        total_distance_km: routeInfo?.distance_km || 0,
        estimated_duration_minutes: routeInfo?.duration_minutes || 0,
        departure_time: new Date(departureTime).toISOString(),
        vehicle_type: vehicleType,
        vehicle_model: vehicleModel.trim() || `My ${vMeta.label}`,
        number_plate: numberPlate.trim().toUpperCase() || "TBD",
        seats_total: seatsNum,
        estimated_fuel_cost: fuelNum,
      });
      toast({ title: "Ride posted!", description: "Your route is now live in MongoDB." });
      navigate("/my-rides");
    } catch (error: any) {
      toast({ title: "Error posting ride", description: error.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-full bg-background px-4 sm:px-6 md:px-10 py-8 max-w-[820px] mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Link to="/dashboard" className="h-10 w-10 rounded-xl bg-card border border-border flex items-center justify-center">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="font-display text-2xl md:text-3xl text-foreground">Post a Ride</h1>
          <p className="text-xs text-muted-foreground">Share your route and split fuel costs fairly</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="lambo-card space-y-6">
        {/* Locations */}
        <div className="space-y-4">
          <LocationPicker
            label="Pickup Location"
            value={startLocation}
            onChange={(location, coords) => {
              setStartLocation(location);
              setStartCoords(coords);
            }}
            placeholder="e.g., Panjagutta, Hyderabad"
          />
          <LocationPicker
            label="Drop Destination"
            value={endLocation}
            onChange={(location, coords) => {
              setEndLocation(location);
              setEndCoords(coords);
            }}
            placeholder="e.g., Hitech City, Hyderabad"
          />
        </div>

        {calculatingRoute && (
          <p className="text-xs font-semibold text-[hsl(var(--primary))]">Calculating route estimate…</p>
        )}

        {routeInfo && startCoords && endCoords && startCoords.lat !== 0 && endCoords.lat !== 0 && (
          <div className="space-y-3">
            <RouteMap
              origin={startCoords}
              destination={endCoords}
              polyline={routeInfo.polyline || undefined}
              startLabel={startLocation || "Pickup"}
              endLabel={endLocation || "Drop"}
            />
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-muted/60 p-3.5">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Distance</p>
                <p className="font-display text-xl text-foreground">{routeInfo.distance_km.toFixed(1)} km</p>
              </div>
              <div className="rounded-xl bg-muted/60 p-3.5">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Est. Duration</p>
                <p className="font-display text-xl text-foreground">{Math.round(routeInfo.duration_minutes)} min</p>
              </div>
            </div>
          </div>
        )}

        {/* Vehicle selector */}
        <div className="space-y-2">
          <Label className="text-xs font-medium text-muted-foreground">Vehicle Type</Label>
          <div className="grid grid-cols-3 gap-3">
            {(Object.keys(VEHICLE_META) as VehicleType[]).map((k) => {
              const M = VEHICLE_META[k];
              const active = vehicleType === k;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => handleVehicleChange(k)}
                  className={`rounded-2xl border p-3.5 flex flex-col items-center gap-1.5 transition-all ${
                    active
                      ? "border-[hsl(var(--primary))] bg-[hsl(var(--indigo-soft))] text-[hsl(var(--primary))]"
                      : "border-border bg-card text-foreground hover:border-[hsl(var(--primary))]/50"
                  }`}
                >
                  <M.Icon className="h-5 w-5" />
                  <span className="text-xs font-semibold">{M.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Optional vehicle details */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="model" className="text-xs font-medium text-muted-foreground">Vehicle Model (optional)</Label>
            <Input
              id="model"
              value={vehicleModel}
              onChange={(e) => setVehicleModel(e.target.value)}
              placeholder={`e.g., ${vehicleType === "bike" ? "Bajaj Pulsar" : vehicleType === "auto" ? "Bajaj RE" : "Hyundai i20"}`}
              className="h-11 rounded-xl"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="plate" className="text-xs font-medium text-muted-foreground">Number Plate (optional)</Label>
            <Input
              id="plate"
              value={numberPlate}
              onChange={(e) => setNumberPlate(e.target.value)}
              placeholder="e.g., TS09EF4521"
              className="h-11 rounded-xl uppercase"
            />
          </div>
        </div>

        {/* Departure, Seats, Fuel */}
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="space-y-1.5 sm:col-span-1">
            <Label htmlFor="datetime" className="text-xs font-medium text-muted-foreground">Departure Time</Label>
            <Input
              id="datetime"
              type="datetime-local"
              value={departureTime}
              onChange={(e) => setDepartureTime(e.target.value)}
              required
              className="h-11 rounded-xl"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="seats" className="text-xs font-medium text-muted-foreground">
              Seats (excl. driver)
            </Label>
            <Input
              id="seats"
              type="number"
              min={vMeta.min}
              max={vMeta.max}
              value={seatsAvailable}
              onChange={(e) => setSeatsAvailable(e.target.value)}
              required
              className="h-11 rounded-xl"
            />
            <p className="text-[11px] text-muted-foreground">
              {vMeta.label}: {vMeta.min}–{vMeta.max} allowed
            </p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="fuel" className="text-xs font-medium text-muted-foreground">Total Fuel Cost (₹)</Label>
            <Input
              id="fuel"
              type="number"
              min="1"
              step="1"
              value={fuelCost}
              onChange={(e) => setFuelCost(e.target.value)}
              required
              className="h-11 rounded-xl"
            />
            <p className="text-[11px] text-muted-foreground">Base ₹8/km estimate</p>
          </div>
        </div>

        <button type="submit" disabled={loading || calculatingRoute} className="btn-primary w-full h-12 rounded-2xl disabled:opacity-60">
          {loading ? "Posting ride…" : "Post Ride"} <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      <div className="mt-5 rounded-2xl bg-[hsl(var(--mint-soft))] border border-[hsl(var(--mint))]/20 p-4 flex items-start gap-3">
        <Info className="h-4 w-4 text-[hsl(var(--mint))] shrink-0 mt-0.5" />
        <p className="text-xs text-foreground leading-relaxed">
          CRSP is community-focused. Fuel costs are split fairly among all travelers including the driver — no surge pricing or hidden fees.
        </p>
      </div>
    </div>
  );
};

export default PostRide;
