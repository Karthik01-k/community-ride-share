const EARTH_RADIUS_KM = 6371;

function toRad(deg) {
  return (deg * Math.PI) / 180;
}

export function haversineKm(a, b) {
  if (!a || !b) return 0;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function calculateFallbackRoute(origin, destination) {
  const straightKm = haversineKm(origin, destination);
  // Road distance is typically ~1.25x straight-line distance
  const distanceKm = Math.max(1, Number((straightKm * 1.25).toFixed(2)));
  const durationMinutes = Math.max(5, Math.round((distanceKm / 40) * 60));

  const points = [];
  const steps = 12;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    points.push({
      lat: Number((origin.lat + (destination.lat - origin.lat) * t).toFixed(6)),
      lng: Number((origin.lng + (destination.lng - origin.lng) * t).toFixed(6)),
    });
  }

  return {
    distance_km: distanceKm,
    duration_minutes: durationMinutes,
    polyline: null,
    route_points: points,
    source: "haversine_fallback",
  };
}

export async function calculateRoute(origin, destination) {
  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (key) {
    try {
      const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${origin.lat},${origin.lng}&destination=${destination.lat},${destination.lng}&key=${key}`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.status === "OK" && data.routes?.[0]) {
        const leg = data.routes[0].legs[0];
        return {
          distance_km: Number((leg.distance.value / 1000).toFixed(2)),
          duration_minutes: Math.round(leg.duration.value / 60),
          polyline: data.routes[0].overview_polyline?.points || null,
          route_points: [],
          source: "google_maps",
        };
      }
    } catch (err) {
      console.warn("[Route] Google Directions failed, using fallback:", err.message);
    }
  }
  return calculateFallbackRoute(origin, destination);
}

export function estimateSeatCost(estimatedFuelCost, seatsTotal, seatsRequested = 1) {
  const shareBase = Math.max(1, seatsTotal + 1); // split among driver + total seats
  return Math.max(10, Math.round((estimatedFuelCost / shareBase) * seatsRequested));
}

export function sanitizeUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    phone: user.phone || "",
    gender: user.gender || "",
    role: user.role,
    govt_id_verified: !!user.govtIdVerified,
    rating: Number((user.ratingAvg ?? 5).toFixed(1)),
    rating_count: user.ratingCount ?? 0,
    total_rides_as_driver: user.totalRidesAsDriver ?? 0,
    total_rides_as_passenger: user.totalRidesAsPassenger ?? 0,
    total_co2_saved_kg: Number((user.totalCo2SavedKg ?? 0).toFixed(1)),
    referral_code: user.referralCode || `RIDE${user._id.toString().slice(-4).toUpperCase()}`,
    referral_earnings: user.referralEarnings ?? 0,
    referral_count: user.referralCount ?? 0,
    captain_application: user.captainApplication || { status: "none", documents: [] },
    created_at: user.createdAt,
  };
}
