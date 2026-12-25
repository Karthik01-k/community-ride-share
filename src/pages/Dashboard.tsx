import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { api, ApiTrip } from "@/lib/api";
import TripCard from "@/components/TripCard";
import { Search, Bike, Car, Truck, MapPin, Plus, Leaf } from "lucide-react";

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading, isAuthenticated } = useAuth();
  const isDriver = user?.role === "driver";
  const [recentTrips, setRecentTrips] = useState<ApiTrip[]>([]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate("/auth");
    }
  }, [authLoading, isAuthenticated, navigate]);

  useEffect(() => {
    if (!user || user.role === "admin") return;
    api.trips.list(isDriver ? { mine: "true" } : {})
      .then((data) => setRecentTrips(data.slice(0, 3)))
      .catch(() => setRecentTrips([]));
  }, [isDriver, user]);

  const rides = [
    { name: "Car Ride", desc: "Comfort & Safe", icon: Car, type: "car" },
    { name: "Bike Ride", desc: "Fast & Affordable", icon: Bike, type: "bike" },
    { name: "Auto Ride", desc: "Budget Friendly", icon: Truck, type: "auto" },
  ];

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(query.trim() ? `/find-rides?to=${encodeURIComponent(query.trim())}` : "/find-rides");
  };

  return (
    <div className="min-h-full bg-background px-4 sm:px-6 md:px-10 py-8 max-w-[1100px] mx-auto">
      {/* Greeting */}
      <div className="flex items-start justify-between gap-4 flex-wrap mb-6">
        <div>
          <h1 className="font-display text-2xl md:text-3xl text-foreground">
            Hello {user?.name?.split(" ")[0] || "there"} <span>👋</span>
          </h1>
          <p className="text-sm text-muted-foreground mt-1 flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-[hsl(var(--primary))]" />
            {isDriver ? "Manage the rides you share" : "Ready for your next shared ride"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="chip-mint">
            <Leaf className="h-3 w-3" /> {user?.total_co2_saved_kg ?? 0} kg CO₂ saved
          </span>
          {isDriver ? (
            <Link to="/post-ride" className="btn-primary py-2.5 px-4 text-xs rounded-xl">
              <Plus className="h-4 w-4" /> Post a Ride
            </Link>
          ) : (
            <Link to="/find-rides" className="btn-primary py-2.5 px-4 text-xs rounded-xl">
              <Search className="h-4 w-4" /> Book a Ride
            </Link>
          )}
        </div>
      </div>

      {isDriver ? (
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg text-foreground">Your Posted Rides</h2>
            <Link to="/my-rides" className="text-xs font-semibold text-[hsl(var(--primary))] hover:underline">
              View My Rides
            </Link>
          </div>
          {recentTrips.length === 0 ? (
            <div className="lambo-card text-center py-10">
              <p className="text-sm text-muted-foreground">You haven't posted any rides yet.</p>
              <Link to="/post-ride" className="btn-primary mt-4 inline-flex">Post a Ride</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentTrips.map((trip) => (
                <TripCard
                  key={trip.id}
                  id={trip.id}
                  startLocation={trip.start_location}
                  endLocation={trip.end_location}
                  departureTime={trip.departure_time}
                  seatsAvailable={trip.seats_available}
                  seatsTotal={trip.seats_total}
                  estimatedFuelCost={trip.estimated_fuel_cost}
                  driverName={trip.driver?.name || "You"}
                  driverRating={trip.driver?.rating ?? 5}
                  driverVerified={trip.driver?.govt_id_verified}
                  vehicleType={trip.vehicle?.type || "car"}
                  vehicleModel={trip.vehicle?.model}
                />
              ))}
            </div>
          )}
        </section>
      ) : (
        <>
          <form onSubmit={handleQuickSearch} className="relative mb-8">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Where do you want to go? (e.g., Hitech City, Mysuru, Pune)"
              className="w-full h-14 pl-12 pr-28 rounded-2xl bg-card border border-border text-sm text-foreground focus:outline-none focus:border-[hsl(var(--primary))]"
            />
            <button type="submit" className="btn-primary py-2 px-4 text-xs rounded-xl absolute right-2 top-1/2 -translate-y-1/2">
              Search
            </button>
          </form>

          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg text-foreground">Choose a Ride</h2>
              <Link to="/find-rides" className="text-xs font-semibold text-[hsl(var(--primary))] hover:underline">
                View All
              </Link>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {rides.map((ride) => (
                <Link
                  key={ride.type}
                  to={`/find-rides?vehicleType=${ride.type}`}
                  className="rounded-2xl bg-card border border-border p-4 hover:border-[hsl(var(--primary))] transition-colors text-center"
                >
                  <div className="h-12 w-12 rounded-xl bg-[hsl(var(--indigo-soft))] mx-auto flex items-center justify-center mb-2">
                    <ride.icon className="h-5 w-5 text-[hsl(var(--primary))]" />
                  </div>
                  <p className="font-semibold text-sm text-foreground">{ride.name}</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">{ride.desc}</p>
                </Link>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg text-foreground">Available Rides Near You</h2>
              <Link to="/find-rides" className="text-xs font-semibold text-[hsl(var(--primary))] hover:underline">
                Explore All
              </Link>
            </div>
            {recentTrips.length === 0 ? (
              <div className="lambo-card text-center py-10">
                <p className="text-sm text-muted-foreground">No upcoming trips yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentTrips.map((trip) => (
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
        </>
      )}
    </div>
  );
};

export default Dashboard;
