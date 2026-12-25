import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, ShieldCheck, CreditCard, Smartphone, Wallet, Banknote, Check } from "lucide-react";
import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { api, ApiBooking } from "@/lib/api";

type Method = {
  id: string;
  name: string;
  sub: string;
  bg: string;
  fg: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
};

const METHODS: Method[] = [
  { id: "upi",   name: "Google Pay / UPI", sub: "Instant UPI",     bg: "bg-[hsl(var(--mint-soft))]",   fg: "text-[hsl(var(--mint))]",    icon: Smartphone, badge: "Fastest" },
  { id: "razorpay", name: "Razorpay",       sub: "UPI · Netbanking", bg: "bg-[hsl(var(--indigo-soft))]", fg: "text-[hsl(var(--primary))]", icon: Wallet },
  { id: "card",  name: "Card",              sub: "Credit / Debit",   bg: "bg-[hsl(var(--indigo-soft))]", fg: "text-[hsl(var(--primary))]", icon: CreditCard },
  { id: "cash",  name: "Cash",              sub: "Pay driver",       bg: "bg-muted",                     fg: "text-foreground",            icon: Banknote },
];

const Payment = () => {
  const [searchParams] = useSearchParams();
  const bookingId = searchParams.get("bookingId");
  const navigate = useNavigate();
  const { toast } = useToast();

  const [booking, setBooking] = useState<ApiBooking | null>(null);
  const [selected, setSelected] = useState<string>("upi");
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    if (!bookingId) return;
    api.bookings
      .list()
      .then((list) => {
        const found = list.find((b) => b.id === bookingId) || null;
        setBooking(found);
      })
      .catch(() => setBooking(null));
  }, [bookingId]);

  const fare = booking?.cost_contribution || 80;
  const platformFee = booking ? 5 : 5;
  const gst = Math.round(fare * 0.03) || 3;
  const items = [
    { label: "Ride Fare Share", value: fare },
    { label: "Platform Fee", value: platformFee },
    { label: "GST", value: gst },
  ];
  const total = items.reduce((s, i) => s + i.value, 0);

  const pay = async () => {
    const m = METHODS.find((x) => x.id === selected);
    if (!bookingId) {
      toast({
        title: "Payment preview",
        description: `Select a booking in My Rides to settle ₹${total} via ${m?.name}.`,
      });
      return;
    }
    try {
      setPaying(true);
      await api.payments.create({ booking_id: bookingId, method: selected, amount: total });
      toast({
        title: "Payment successful!",
        description: `₹${total} paid via ${m?.name}. Booking confirmed.`,
      });
      navigate("/my-rides");
    } catch (e: any) {
      toast({ title: "Payment failed", description: e.message, variant: "destructive" });
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="min-h-full bg-background px-4 sm:px-6 md:px-10 py-8 max-w-[640px] mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Link to="/my-rides" className="h-10 w-10 rounded-xl bg-card border border-border flex items-center justify-center">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="font-display text-xl text-foreground">Payment Summary</h1>
          {booking && (
            <p className="text-xs text-muted-foreground truncate max-w-[360px]">
              {booking.pickup_location} → {booking.drop_location}
            </p>
          )}
        </div>
      </div>

      <div
        className="rounded-3xl p-6 mb-6 text-white shadow-[0_10px_30px_-10px_hsl(var(--primary)/0.5)]"
        style={{ background: "linear-gradient(135deg, hsl(var(--primary)) 0%, hsl(var(--violet)) 100%)" }}
      >
        <p className="text-xs uppercase tracking-widest text-white/70">Total payable</p>
        <p className="font-display text-4xl mt-1">₹{total}</p>
        <div className="mt-4 space-y-1.5">
          {items.map((i) => (
            <div key={i.label} className="flex items-center justify-between text-xs text-white/85">
              <span>{i.label}</span>
              <span className="font-semibold">₹{i.value}</span>
            </div>
          ))}
        </div>
      </div>

      <h2 className="font-display text-base text-foreground mb-3">Choose payment method</h2>
      <div className="space-y-2.5">
        {METHODS.map((m) => {
          const active = selected === m.id;
          const Icon = m.icon;
          return (
            <button
              key={m.id}
              onClick={() => setSelected(m.id)}
              className={`w-full flex items-center gap-4 p-4 rounded-2xl border transition-all text-left ${
                active
                  ? "border-[hsl(var(--primary))] bg-[hsl(var(--indigo-soft))]/40"
                  : "border-border bg-card hover:border-[hsl(var(--primary))]/50"
              }`}
            >
              <div className={`h-11 w-11 rounded-xl flex items-center justify-center ${m.bg} ${m.fg} shrink-0 border border-border/50`}>
                <Icon className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-display text-sm text-foreground">{m.name}</p>
                  {m.badge && (
                    <span className="text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[hsl(var(--mint-soft))] text-[hsl(var(--mint))]">
                      {m.badge}
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">{m.sub}</p>
              </div>
              <div
                className={`h-5 w-5 rounded-full flex items-center justify-center border-2 transition-colors ${
                  active ? "border-[hsl(var(--primary))] bg-[hsl(var(--primary))]" : "border-border"
                }`}
              >
                {active && <Check className="h-3 w-3 text-white" />}
              </div>
            </button>
          );
        })}
      </div>

      <button onClick={pay} disabled={paying} className="btn-mint w-full mt-8 h-14 text-base disabled:opacity-60">
        {paying ? "Processing…" : `Pay ₹${total}`}
      </button>

      <p className="text-xs text-center text-muted-foreground mt-3 flex items-center justify-center gap-1.5">
        <ShieldCheck className="h-3.5 w-3.5" /> 100% Secure Payments · Stored in MongoDB
      </p>
    </div>
  );
};

export default Payment;
