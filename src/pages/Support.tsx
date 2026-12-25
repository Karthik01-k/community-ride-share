import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, LifeBuoy, Mail, MessageCircle, Phone, ChevronDown } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { useT } from "@/hooks/useAppSettings";

const FAQS = [
  { q: "How is the fuel cost split?", a: "RideBuddy is non-commercial. The driver's estimated fuel cost is split fairly between all confirmed travelers including the driver — no surge, no commission." },
  { q: "Can I cancel a booking?", a: "Yes — open the ride from My Rides and tap Cancel. Any locked seats are restored automatically." },
  { q: "How do I become a Captain?", a: "Go to the Become Captain page, upload your license, RC, insurance, and vehicle photos. Your application is saved directly in MongoDB for review." },
  { q: "Is my payment safe?", a: "Payments are captured securely and linked directly to your booking record in MongoDB." },
  { q: "What if the driver doesn't show up?", a: "Use the Safety link on the Track Ride screen or contact support below." },
];

type Health = "checking" | "ok" | "down";

const Support = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const t = useT();
  const [open, setOpen] = useState<number | null>(0);
  const [msg, setMsg] = useState("");
  const [sending, setSending] = useState(false);
  const [health, setHealth] = useState<Health>("checking");
  const [dbName, setDbName] = useState<string>("");

  const checkHealth = useCallback(async () => {
    setHealth("checking");
    try {
      const data = await api.health();
      setDbName(data.db_name || "");
      setHealth(data.ok ? "ok" : "down");
    } catch {
      setHealth("down");
    }
  }, []);

  useEffect(() => {
    checkHealth();
  }, [checkHealth]);

  const send = async () => {
    if (!msg.trim()) {
      toast({ title: "Write a message first", variant: "destructive" });
      return;
    }
    try {
      setSending(true);
      await api.support.sendMessage(msg.trim(), user?.email);
      toast({ title: "Message sent", description: "Saved to MongoDB. Our team will reply within 24 hours." });
      setMsg("");
    } catch (e: any) {
      toast({ title: "Could not send", description: e.message, variant: "destructive" });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-full bg-background px-4 sm:px-6 md:px-10 py-8 max-w-[900px] mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Link to="/dashboard" className="h-10 w-10 rounded-xl bg-card border border-border flex items-center justify-center">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <h1 className="font-display text-2xl md:text-3xl text-foreground">{t("sp.title")}</h1>
        <button
          onClick={checkHealth}
          title={dbName ? `MongoDB: ${dbName}` : "Check backend & MongoDB status"}
          className={`ml-auto flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border transition ${
            health === "ok"
              ? "border-[hsl(var(--mint))]/40 bg-[hsl(var(--mint-soft))] text-[hsl(var(--mint))]"
              : health === "down"
              ? "border-destructive/40 bg-destructive/10 text-destructive"
              : "border-border bg-muted text-muted-foreground"
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              health === "ok" ? "bg-[hsl(var(--mint))]" : health === "down" ? "bg-destructive" : "bg-muted-foreground animate-pulse"
            }`}
          />
          {health === "ok" ? `MongoDB online${dbName ? ` (${dbName})` : ""}` : health === "down" ? "API offline" : "Checking…"}
        </button>
      </div>

      {/* Quick contact */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
        <a href="tel:+911800000000" className="lambo-card flex items-center gap-3 hover:border-[hsl(var(--primary))] transition-colors">
          <div className="h-10 w-10 rounded-xl bg-[hsl(var(--mint-soft))] flex items-center justify-center shrink-0">
            <Phone className="h-4 w-4 text-[hsl(var(--mint))]" />
          </div>
          <div className="min-w-0">
            <p className="font-display text-sm text-foreground">{t("sp.call")}</p>
            <p className="text-xs text-muted-foreground">1800-000-000</p>
          </div>
        </a>
        <a href="mailto:support@ridebuddy.app" className="lambo-card flex items-center gap-3 hover:border-[hsl(var(--primary))] transition-colors">
          <div className="h-10 w-10 rounded-xl bg-[hsl(var(--indigo-soft))] flex items-center justify-center shrink-0">
            <Mail className="h-4 w-4 text-[hsl(var(--primary))]" />
          </div>
          <div className="min-w-0">
            <p className="font-display text-sm text-foreground">{t("sp.email")}</p>
            <p className="text-xs text-muted-foreground truncate">support@ridebuddy.app</p>
          </div>
        </a>
        <button
          onClick={() => window.dispatchEvent(new Event("ridebuddy:open-chat"))}
          className="lambo-card flex items-center gap-3 hover:border-[hsl(var(--primary))] transition-colors text-left"
        >
          <div className="h-10 w-10 rounded-xl bg-[hsl(var(--indigo-soft))] flex items-center justify-center relative">
            <MessageCircle className="h-4 w-4 text-[hsl(var(--primary))]" />
            <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-[hsl(var(--mint))] border-2 border-card" />
          </div>
          <div>
            <p className="font-display text-sm text-foreground">{t("sp.chat")}</p>
            <p className="text-xs text-muted-foreground">{t("sp.chat.status")}</p>
          </div>
        </button>
      </div>

      {/* FAQs */}
      <div className="lambo-card">
        <div className="flex items-center gap-2 mb-4">
          <LifeBuoy className="h-4 w-4 text-[hsl(var(--primary))]" />
          <p className="eyebrow">{t("sp.faq")}</p>
        </div>
        <div className="divide-y divide-border">
          {FAQS.map((f, i) => (
            <div key={f.q} className="py-3">
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full flex items-center justify-between gap-4 text-left"
              >
                <span className="font-display text-sm text-foreground">{f.q}</span>
                <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${open === i ? "rotate-180" : ""}`} />
              </button>
              {open === i && <p className="text-sm text-muted-foreground mt-2">{f.a}</p>}
            </div>
          ))}
        </div>
      </div>

      {/* Message form */}
      <div className="lambo-card mt-6">
        <p className="eyebrow mb-3">{t("sp.msg")}</p>
        <textarea
          value={msg}
          onChange={(e) => setMsg(e.target.value)}
          rows={4}
          placeholder={t("sp.msg.placeholder")}
          className="w-full rounded-2xl border border-border bg-background p-4 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))]"
        />
        <button onClick={send} disabled={sending} className="btn-primary mt-3 disabled:opacity-60">
          {sending ? "Sending…" : t("sp.send")}
        </button>
      </div>

    </div>
  );
};

export default Support;
