import { useEffect, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { MapPin, Navigation } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface LocationPickerProps {
  label: string;
  value: string;
  onChange: (location: string, coords: { lat: number; lng: number }) => void;
  placeholder?: string;
  className?: string;
}

const MAPS_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

function loadGoogleMapsScript(libraries = "places"): Promise<void> {
  if (!MAPS_KEY) return Promise.reject(new Error("No Google Maps key"));
  if (window.google?.maps) return Promise.resolve();
  const existing = document.querySelector("script[data-gmaps='true']") as HTMLScriptElement | null;
  if (existing) {
    return new Promise((resolve) => {
      existing.addEventListener("load", () => resolve(), { once: true });
    });
  }
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${MAPS_KEY}&libraries=${libraries}`;
    script.async = true;
    script.dataset.gmaps = "true";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load Google Maps"));
    document.head.appendChild(script);
  });
}

export const LocationPicker = ({ label, value, onChange, placeholder, className }: LocationPickerProps) => {
  const { toast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!MAPS_KEY || !inputRef.current) return;
    let active = true;
    loadGoogleMapsScript("places")
      .then(() => {
        if (!active || !inputRef.current || !window.google?.maps?.places) return;
        const autocomplete = new google.maps.places.Autocomplete(inputRef.current, {
          componentRestrictions: { country: "in" },
          fields: ["formatted_address", "geometry", "name"],
        });
        autocomplete.addListener("place_changed", () => {
          const place = autocomplete.getPlace();
          if (!place.geometry?.location) return;
          onChange(place.formatted_address || place.name || "", {
            lat: place.geometry.location.lat(),
            lng: place.geometry.location.lng(),
          });
        });
      })
      .catch(() => {
        // Gracefully fall back to manual input
      });
    return () => {
      active = false;
    };
  }, [onChange]);

  const getCurrentLocation = () => {
    setIsLoading(true);
    if (!navigator.geolocation) {
      toast({
        title: "Location not supported",
        description: "Your browser doesn't support geolocation.",
        variant: "destructive",
      });
      setIsLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const coords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        try {
          if (MAPS_KEY) {
            await loadGoogleMapsScript("places");
            const geocoder = new (google.maps as any).Geocoder();
            geocoder.geocode({ location: coords }, (results: any, status: string) => {
              if (status === "OK" && results?.[0]) {
                onChange(results[0].formatted_address, coords);
              } else {
                onChange(`${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`, coords);
              }
              setIsLoading(false);
            });
          } else {
            onChange(`Current Location (${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)})`, coords);
            toast({ title: "Location detected", description: "Using your GPS coordinates." });
            setIsLoading(false);
          }
        } catch {
          onChange(`Current Location (${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)})`, coords);
          setIsLoading(false);
        }
      },
      () => {
        toast({
          title: "Location error",
          description: "Unable to get your location. Please enter it manually.",
          variant: "destructive",
        });
        setIsLoading(false);
      }
    );
  };

  return (
    <div className="space-y-1.5">
      {label && <Label htmlFor={label} className="text-xs font-medium text-muted-foreground">{label}</Label>}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[hsl(var(--primary))]" />
          <Input
            ref={inputRef}
            id={label || undefined}
            value={value}
            onChange={(e) => onChange(e.target.value, { lat: 0, lng: 0 })}
            placeholder={placeholder || "Enter location"}
            className={className || "pl-10 h-12 rounded-xl bg-background"}
          />
        </div>
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={getCurrentLocation}
          disabled={isLoading}
          title="Use current location"
          className="h-12 w-12 rounded-xl shrink-0"
        >
          <Navigation className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};
