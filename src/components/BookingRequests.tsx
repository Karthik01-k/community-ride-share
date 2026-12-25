import { useState } from "react";
import { ArrowRight, Check, MapPin, Star, User, X } from "lucide-react";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

interface BookingRequest {
  id: string;
  seats_requested: number;
  pickup_location: string;
  drop_location: string;
  status: string;
  cost_contribution?: number;
  passenger?: { name: string; rating: number };
}

interface BookingRequestsProps {
  tripId: string;
  bookings: BookingRequest[];
  onUpdate: () => void;
}

export const BookingRequests = ({ bookings, onUpdate }: BookingRequestsProps) => {
  const { toast } = useToast();
  const [processing, setProcessing] = useState<string | null>(null);

  const handleAccept = async (bookingId: string) => {
    setProcessing(bookingId);
    try {
      await api.bookings.approve(bookingId);
      toast({
        title: "Booking approved",
        description: "Seats locked atomically. Waiting for passenger payment.",
      });
      onUpdate();
    } catch (e: any) {
      toast({ title: "Could not approve", description: e.message, variant: "destructive" });
    } finally {
      setProcessing(null);
    }
  };

  const handleReject = async (bookingId: string) => {
    setProcessing(bookingId);
    try {
      await api.bookings.reject(bookingId);
      toast({ title: "Booking rejected" });
      onUpdate();
    } catch (e: any) {
      toast({ title: "Could not reject", description: e.message, variant: "destructive" });
    } finally {
      setProcessing(null);
    }
  };

  const pending = bookings.filter((b) =>
    ["pending", "pending_driver_approval"].includes(b.status)
  );
  if (pending.length === 0) return null;

  return (
    <div className="rounded-2xl bg-[hsl(var(--indigo-soft))]/50 border border-[hsl(var(--primary))]/20 p-5">
      <p className="text-xs font-semibold uppercase tracking-wider text-[hsl(var(--primary))] mb-3">
        {pending.length} Pending Request{pending.length > 1 ? "s" : ""}
      </p>
      <div className="space-y-3">
        {pending.map((b) => (
          <div
            key={b.id}
            className="bg-card rounded-xl border border-border p-4 flex items-center justify-between gap-4 flex-wrap"
          >
            <div className="flex-1 min-w-[200px]">
              <div className="flex items-center gap-2 mb-1.5">
                <div className="h-8 w-8 rounded-full bg-[hsl(var(--indigo-soft))] flex items-center justify-center">
                  <User className="h-4 w-4 text-[hsl(var(--primary))]" />
                </div>
                <span className="font-semibold text-sm text-foreground">
                  {b.passenger?.name || "Passenger"}
                </span>
                <span className="chip text-[10px]">
                  <Star className="h-2.5 w-2.5 text-[hsl(var(--amber))] fill-current" />{" "}
                  {(b.passenger?.rating ?? 5).toFixed(1)}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <MapPin className="h-3 w-3 shrink-0" />
                <span className="truncate">{b.pickup_location}</span>
                <ArrowRight className="h-3 w-3 shrink-0" />
                <span className="truncate">{b.drop_location}</span>
              </div>
              <p className="text-xs font-medium text-foreground mt-1.5">
                {b.seats_requested} seat(s)
                {b.cost_contribution ? ` · Est. ₹${b.cost_contribution}` : ""}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => handleAccept(b.id)}
                disabled={processing === b.id}
                className="btn-mint py-2 px-4 text-xs rounded-xl disabled:opacity-50"
              >
                <Check className="h-3.5 w-3.5" /> Approve
              </button>
              <button
                onClick={() => handleReject(b.id)}
                disabled={processing === b.id}
                className="btn-outline-soft py-2 px-4 text-xs rounded-xl text-destructive hover:border-destructive hover:text-destructive disabled:opacity-50"
              >
                <X className="h-3.5 w-3.5" /> Reject
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
