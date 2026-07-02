import { useEffect, useRef } from "react";

interface RouteMapProps {
  origin: { lat: number; lng: number };
  destination: { lat: number; lng: number };
  polyline?: string;
  className?: string;
}

// Lamborghini-inspired dark map style: deep carbon black surfaces,
// muted steel labels, giallo (yellow) accents on roads.
const LAMBO_MAP_STYLES: google.maps.MapTypeStyle[] = [
  { elementType: "geometry", stylers: [{ color: "#0a0a0b" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#0a0a0b" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#8a8a8f" }] },
  { elementType: "labels.icon", stylers: [{ visibility: "off" }] },

  { featureType: "administrative", elementType: "geometry", stylers: [{ color: "#1a1a1d" }] },
  { featureType: "administrative.country", elementType: "labels.text.fill", stylers: [{ color: "#c8c8cc" }] },
  { featureType: "administrative.locality", elementType: "labels.text.fill", stylers: [{ color: "#b5b5ba" }] },

  { featureType: "poi", stylers: [{ visibility: "off" }] },
  { featureType: "poi.park", elementType: "geometry", stylers: [{ color: "#121417" }] },
  { featureType: "poi.park", elementType: "labels.text.fill", stylers: [{ color: "#4a4a50" }] },

  { featureType: "road", elementType: "geometry", stylers: [{ color: "#1e1e22" }] },
  { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#000000" }] },
  { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: "#7a7a80" }] },
  { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#2a2a2e" }] },
  { featureType: "road.highway", elementType: "geometry.stroke", stylers: [{ color: "#facc15" }] },
  { featureType: "road.highway", elementType: "labels.text.fill", stylers: [{ color: "#facc15" }] },
  { featureType: "road.arterial", elementType: "geometry", stylers: [{ color: "#232327" }] },

  { featureType: "transit", stylers: [{ visibility: "off" }] },

  { featureType: "water", elementType: "geometry", stylers: [{ color: "#050506" }] },
  { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#3a3a40" }] },
];

export const RouteMap = ({ origin, destination, polyline, className }: RouteMapProps) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);

  useEffect(() => {
    const initMap = () => {
      if (!window.google || !mapRef.current) {
        const script = document.createElement('script');
        script.src = `https://maps.googleapis.com/maps/api/js?key=${import.meta.env.VITE_GOOGLE_MAPS_API_KEY}&libraries=geometry`;
        script.async = true;
        script.onload = () => initMap();
        document.head.appendChild(script);
        return;
      }

      const map = new google.maps.Map(mapRef.current, {
        center: origin,
        zoom: 10,
        backgroundColor: "#0a0a0b",
        disableDefaultUI: false,
        zoomControl: true,
        streetViewControl: false,
        mapTypeControl: false,
        fullscreenControl: false,
        styles: LAMBO_MAP_STYLES,
      });

      mapInstanceRef.current = map;

      // Custom SVG markers matching brand palette
      const markerIcon = (fill: string, stroke: string) => ({
        path: google.maps.SymbolPath.CIRCLE,
        scale: 9,
        fillColor: fill,
        fillOpacity: 1,
        strokeColor: stroke,
        strokeWeight: 3,
      });

      new google.maps.Marker({
        position: origin,
        map,
        title: "Start",
        icon: markerIcon("#22c55e", "#0a0a0b"),
      });

      new google.maps.Marker({
        position: destination,
        map,
        title: "End",
        icon: markerIcon("#facc15", "#0a0a0b"),
      });

      if (polyline) {
        const decodedPath = google.maps.geometry.encoding.decodePath(polyline);

        // Casing (dark outline) for contrast
        new google.maps.Polyline({
          path: decodedPath,
          geodesic: true,
          strokeColor: "#000000",
          strokeOpacity: 1,
          strokeWeight: 7,
        }).setMap(map);

        // Giallo route line
        new google.maps.Polyline({
          path: decodedPath,
          geodesic: true,
          strokeColor: "#facc15",
          strokeOpacity: 1,
          strokeWeight: 4,
        }).setMap(map);

        const bounds = new google.maps.LatLngBounds();
        decodedPath.forEach((point) => bounds.extend(point));
        map.fitBounds(bounds, 48);
      } else {
        const bounds = new google.maps.LatLngBounds();
        bounds.extend(origin);
        bounds.extend(destination);
        map.fitBounds(bounds, 48);
      }
    };

    initMap();
  }, [origin, destination, polyline]);

  return (
    <div
      ref={mapRef}
      className={className || "w-full h-[400px] rounded-2xl overflow-hidden border border-border shadow-[0_1px_2px_rgba(0,0,0,0.4)]"}
    />
  );
};
