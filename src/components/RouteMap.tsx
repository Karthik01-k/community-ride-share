import { useEffect, useRef, useState } from "react";
import { MapPin, Navigation } from "lucide-react";

interface RouteMapProps {
  origin: { lat: number; lng: number };
  destination: { lat: number; lng: number };
  polyline?: string;
  startLabel?: string;
  endLabel?: string;
  className?: string;
}

const MAPS_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

export const RouteMap = ({
  origin,
  destination,
  polyline,
  startLabel = "Pickup",
  endLabel = "Drop",
  className,
}: RouteMapProps) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(!MAPS_KEY);

  useEffect(() => {
    if (!MAPS_KEY || !mapRef.current) {
      setFallback(true);
      return;
    }

    const initMap = () => {
      if (!window.google?.maps || !mapRef.current) {
        const existing = document.querySelector("script[data-gmaps='true']");
        if (!existing) {
          const script = document.createElement("script");
          script.src = `https://maps.googleapis.com/maps/api/js?key=${MAPS_KEY}&libraries=geometry,places`;
          script.async = true;
          script.dataset.gmaps = "true";
          script.onload = () => initMap();
          script.onerror = () => setFallback(true);
          document.head.appendChild(script);
        }
        return;
      }

      const map = new google.maps.Map(mapRef.current, {
        center: origin,
        zoom: 11,
        disableDefaultUI: false,
        zoomControl: true,
        streetViewControl: false,
        mapTypeControl: false,
        fullscreenControl: false,
      });

      new google.maps.Marker({
        position: origin,
        map,
        title: startLabel,
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: 8,
          fillColor: "#22c55e",
          fillOpacity: 1,
          strokeColor: "#ffffff",
          strokeWeight: 2,
        },
      });

      new google.maps.Marker({
        position: destination,
        map,
        title: endLabel,
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: 8,
          fillColor: "#ef4444",
          fillOpacity: 1,
          strokeColor: "#ffffff",
          strokeWeight: 2,
        },
      });

      const bounds = new google.maps.LatLngBounds();
      if (polyline && google.maps.geometry?.encoding) {
        const path = google.maps.geometry.encoding.decodePath(polyline);
        new google.maps.Polyline({
          path,
          geodesic: true,
          strokeColor: "#4f46e5",
          strokeOpacity: 0.9,
          strokeWeight: 4,
        }).setMap(map);
        path.forEach((p) => bounds.extend(p));
      } else {
        new google.maps.Polyline({
          path: [origin, destination],
          geodesic: true,
          strokeColor: "#4f46e5",
          strokeOpacity: 0.85,
          strokeWeight: 4,
        }).setMap(map);
        bounds.extend(origin);
        bounds.extend(destination);
      }
      map.fitBounds(bounds, 48);
    };

    initMap();
  }, [origin, destination, polyline, startLabel, endLabel]);

  if (fallback) {
    return (
      <div
        className={
          className ||
          "w-full h-[260px] rounded-2xl bg-[hsl(var(--indigo-soft))]/50 border border-border flex flex-col items-center justify-center p-6 text-center relative overflow-hidden"
        }
      >
        <div className="flex items-center gap-4 max-w-md w-full justify-between relative z-10">
          <div className="flex flex-col items-center gap-1.5 min-w-0 flex-1">
            <div className="h-10 w-10 rounded-full bg-[hsl(var(--mint-soft))] flex items-center justify-center border border-[hsl(var(--mint))]/30">
              <MapPin className="h-5 w-5 text-[hsl(var(--mint))]" />
            </div>
            <p className="text-xs font-semibold text-foreground truncate max-w-full">{startLabel}</p>
            <p className="text-[10px] text-muted-foreground font-mono">
              {origin.lat.toFixed(3)}, {origin.lng.toFixed(3)}
            </p>
          </div>

          <div className="flex-1 flex items-center px-2">
            <div className="h-0.5 w-full border-t-2 border-dashed border-[hsl(var(--primary))]" />
            <Navigation className="h-4 w-4 text-[hsl(var(--primary))] shrink-0 rotate-90 -ml-1" />
          </div>

          <div className="flex flex-col items-center gap-1.5 min-w-0 flex-1">
            <div className="h-10 w-10 rounded-full bg-[hsl(var(--coral))]/15 flex items-center justify-center border border-[hsl(var(--coral))]/30">
              <MapPin className="h-5 w-5 text-[hsl(var(--coral))]" />
            </div>
            <p className="text-xs font-semibold text-foreground truncate max-w-full">{endLabel}</p>
            <p className="text-[10px] text-muted-foreground font-mono">
              {destination.lat.toFixed(3)}, {destination.lng.toFixed(3)}
            </p>
          </div>
        </div>
        <p className="text-[11px] text-muted-foreground mt-5">
          Add <code className="px-1.5 py-0.5 rounded bg-muted font-mono">VITE_GOOGLE_MAPS_API_KEY</code> for interactive map view
        </p>
      </div>
    );
  }

  return (
    <div
      ref={mapRef}
      className={className || "w-full h-[360px] rounded-2xl overflow-hidden border border-border"}
    />
  );
};
