import { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, LifeBuoy, Mail, MessageCircle, Phone, ChevronDown, Send, X, Copy, Check, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useT, useLanguage } from "@/hooks/useAppSettings";


const FAQS = [
  { q: "How is the fuel cost split?", a: "RideBuddy is non-commercial. The driver's estimated fuel cost is split equally between all confirmed travelers (including the driver). No surge, no commission." },
  { q: "Can I cancel a booking?", a: "Yes — open the ride from My Rides and tap Cancel. Cancelling more than 2 hours before departure is free." },
  { q: "How do I become a Captain?", a: "Go to the Become Captain page, upload your license, RC, insurance and a profile photo. Verification usually takes 24 hours." },
  { q: "Is my payment safe?", a: "Payments are processed through secure providers and only released to the driver after the ride is completed." },
  { q: "What if the driver doesn't show up?", a: "Use the SOS button on the Track Ride screen or contact support below — you'll get a full refund." },
];

type ChatMsg = { id: number; from: "user" | "agent"; text: string; error?: boolean; requestId?: string };
type Health = "checking" | "ok" | "down";


const Support = () => {
  const { toast } = useToast();
  const t = useT();
  const [lang] = useLanguage();
  const [open, setOpen] = useState<number | null>(0);
  const [msg, setMsg] = useState("");
  const [userEmail, setUserEmail] = useState<string>("");
  const [userPhone, setUserPhone] = useState<string>("");

  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [chatBusy, setChatBusy] = useState(false);
  const [chat, setChat] = useState<ChatMsg[]>([
    { id: 1, from: "agent", text: "Hi 👋 I'm Riya from RideBuddy. How can I help today?" },
  ]);
  const chatEnd = useRef<HTMLDivElement>(null);

  const [health, setHealth] = useState<Health>("checking");
  const [healthId, setHealthId] = useState<string>("");
  const [copiedId, setCopiedId] = useState<string>("");

  const checkHealth = useCallback(async () => {
    setHealth("checking");
    try {
      const { data, error } = await supabase.functions.invoke("health-check", { body: {} });
      const rid = (data as any)?.request_id || "";
      setHealthId(rid);
      if (error || !(data as any)?.ok) setHealth("down");
      else setHealth("ok");
    } catch {
      setHealth("down");
    }
  }, []);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUserEmail(data.user?.email || "");
      setUserPhone(data.user?.phone || "");
    });
    checkHealth();
  }, [checkHealth]);

  useEffect(() => {
    chatEnd.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat, chatOpen]);

  const copyId = async (rid: string) => {
    try {
      await navigator.clipboard.writeText(rid);
      setCopiedId(rid);
      toast({ title: "Request ID copied" });
      setTimeout(() => setCopiedId(""), 1500);
    } catch {
      toast({ title: "Copy failed", variant: "destructive" });
    }
  };


  const sendChat = async () => {
    const text = chatInput.trim();
    if (!text || chatBusy) return;
    const uid = Date.now();
    const nextHistory = [...chat, { id: uid, from: "user" as const, text }];
    setChat(nextHistory);
    setChatInput("");
    setChatBusy(true);
    try {
      const payload = {
        lang,
        messages: nextHistory.map((m) => ({
          role: m.from === "user" ? "user" : "assistant",
          content: m.text,
        })),
      };
      const { data, error } = await supabase.functions.invoke("support-chat", { body: payload });

      // Try to extract a JSON body even when Supabase returned a FunctionsHttpError
      let body: any = data;
      if (error && (error as any)?.context?.response) {
        try { body = await (error as any).context.response.clone().json(); } catch { /* noop */ }
      }
      const rid: string | undefined = body?.request_id || body?.upstream_request_id;

      if (error || body?.error) {
        const errText = body?.error || (error as any)?.message || "Support is temporarily unavailable.";
        setChat((c) => [...c, {
          id: uid + 1,
          from: "agent",
          text: errText,
          error: true,
          requestId: rid,
        }]);
        setHealth("down");
      } else {
        const reply = body?.reply || "Sorry, I couldn't respond right now.";
        setChat((c) => [...c, { id: uid + 1, from: "agent", text: reply }]);
      }
    } catch (e: any) {
      setChat((c) => [...c, {
        id: uid + 1,
        from: "agent",
        text: "I'm having trouble reaching support right now. Please email support@ridebuddy.app.",
        error: true,
      }]);
      setHealth("down");
    } finally {
      setChatBusy(false);
    }
  };


  const send = () => {
    if (!msg.trim()) {
      toast({ title: "Write a message first", variant: "destructive" });
      return;
    }
    toast({ title: "Message sent", description: "Our team will reply within 24 hours." });
    setMsg("");
  };

  return (
    <div className="min-h-full bg-background px-4 sm:px-6 md:px-10 py-8 max-w-[900px] mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Link to="/dashboard" className="h-10 w-10 rounded-xl bg-white border border-border flex items-center justify-center">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <h1 className="font-display text-2xl md:text-3xl">{t("sp.title")}</h1>
        <button
          onClick={checkHealth}
          title={healthId ? `Last health request: ${healthId}` : "Check support service"}
          className={`ml-auto flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-full border transition ${
            health === "ok"
              ? "border-[hsl(var(--mint))]/40 bg-[hsl(var(--mint-soft))] text-[hsl(var(--mint))]"
              : health === "down"
              ? "border-destructive/40 bg-destructive/10 text-destructive"
              : "border-border bg-muted text-muted-foreground"
          }`}
        >
          <span className={`h-2 w-2 rounded-full ${
            health === "ok" ? "bg-[hsl(var(--mint))]" : health === "down" ? "bg-destructive" : "bg-muted-foreground animate-pulse"
          }`} />
          {health === "ok" ? "Support online" : health === "down" ? "Support offline" : "Checking…"}
        </button>
      </div>


      {/* Quick contact */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
        <a href="tel:+911800000000" className="lambo-card flex items-center gap-3 hover:border-[hsl(var(--primary))] transition-colors">
          <div className="h-10 w-10 rounded-xl bg-[hsl(var(--mint-soft))] flex items-center justify-center shrink-0">
            <Phone className="h-4 w-4 text-[hsl(var(--mint))]" />
          </div>
          <div className="min-w-0">
            <p className="font-display text-sm">{t("sp.call")}</p>
            <p className="text-xs text-muted-foreground">1800-000-000</p>
            {userPhone && <p className="text-[10px] text-muted-foreground mt-1 truncate">Your number: {userPhone}</p>}
          </div>
        </a>
        <a
          href={`mailto:support@ridebuddy.app${userEmail ? `?from=${encodeURIComponent(userEmail)}&subject=${encodeURIComponent("Support request from " + userEmail)}` : ""}`}
          className="lambo-card flex items-center gap-3 hover:border-[hsl(var(--primary))] transition-colors"
        >
          <div className="h-10 w-10 rounded-xl bg-[hsl(var(--indigo-soft))] flex items-center justify-center shrink-0">
            <Mail className="h-4 w-4 text-[hsl(var(--primary))]" />
          </div>
          <div className="min-w-0">
            <p className="font-display text-sm">{t("sp.email")}</p>
            <p className="text-xs text-muted-foreground truncate">support@ridebuddy.app</p>
            {userEmail && <p className="text-[10px] text-muted-foreground mt-1 truncate">Your email: {userEmail}</p>}
          </div>
        </a>
        <button
          onClick={() => setChatOpen(true)}
          className="lambo-card flex items-center gap-3 hover:border-[hsl(var(--primary))] transition-colors text-left"
        >
          <div className="h-10 w-10 rounded-xl bg-[hsl(var(--indigo-soft))] flex items-center justify-center relative">
            <MessageCircle className="h-4 w-4 text-[hsl(var(--primary))]" />
            <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-[hsl(var(--mint))] border-2 border-card" />
          </div>
          <div>
            <p className="font-display text-sm">{t("sp.chat")}</p>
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
                <span className="font-display text-sm">{f.q}</span>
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
          rows={5}
          placeholder={t("sp.msg.placeholder")}
          className="w-full rounded-2xl border border-border bg-background p-4 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))]"
        />
        <button onClick={send} className="btn-primary mt-3">{t("sp.send")}</button>
      </div>

      {/* Live chat floating button + panel */}
      <button
        onClick={() => setChatOpen((v) => !v)}
        aria-label="Open live chat"
        className="fixed bottom-6 right-6 h-14 w-14 rounded-full bg-[hsl(var(--primary))] text-white shadow-[0_10px_30px_-10px_hsl(var(--primary)/0.7)] flex items-center justify-center hover:scale-105 transition z-30"
      >
        <MessageCircle className="h-6 w-6" />
      </button>

      {chatOpen && (
        <div className="fixed bottom-24 right-6 w-[min(360px,calc(100vw-2rem))] h-[480px] bg-card border border-border rounded-2xl shadow-2xl flex flex-col overflow-hidden z-40">
          <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-[hsl(var(--indigo-soft))]/60">
            <div className="flex items-center gap-2.5">
              <div className="relative">
                <div className="h-8 w-8 rounded-full bg-[hsl(var(--primary))] text-white text-xs font-semibold flex items-center justify-center">R</div>
                <span className="absolute bottom-0 right-0 h-2 w-2 rounded-full bg-[hsl(var(--mint))] border border-card" />
              </div>
              <div>
                <p className="font-display text-sm leading-tight">Riya · Support</p>
                <p className="text-[10px] text-muted-foreground">Online</p>
              </div>
            </div>
            <button onClick={() => setChatOpen(false)} className="h-8 w-8 rounded-lg hover:bg-muted flex items-center justify-center">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
            {chat.map((m) => (
              <div key={m.id} className={`flex ${m.from === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] px-3 py-2 rounded-2xl text-sm ${
                  m.from === "user"
                    ? "bg-[hsl(var(--primary))] text-white rounded-br-sm"
                    : m.error
                    ? "bg-destructive/10 text-foreground border border-destructive/30 rounded-bl-sm"
                    : "bg-muted text-foreground rounded-bl-sm"
                }`}>
                  {m.error && (
                    <div className="flex items-center gap-1.5 text-destructive text-[11px] font-medium mb-1">
                      <AlertCircle className="h-3 w-3" /> Error
                    </div>
                  )}
                  <div className="whitespace-pre-wrap break-words">{m.text}</div>
                  {m.requestId && (
                    <button
                      onClick={() => copyId(m.requestId!)}
                      className="mt-2 flex items-center gap-1.5 text-[10px] font-mono px-2 py-1 rounded-md bg-background border border-border hover:bg-muted transition w-full"
                      title="Copy request ID"
                    >
                      {copiedId === m.requestId ? <Check className="h-3 w-3 text-[hsl(var(--mint))]" /> : <Copy className="h-3 w-3" />}
                      <span className="truncate">{m.requestId}</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
            <div ref={chatEnd} />
          </div>


          <div className="p-3 border-t border-border flex items-center gap-2">
            <input
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendChat()}
              placeholder={t("sp.type")}
              disabled={chatBusy}
              className="flex-1 h-10 rounded-xl border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))] disabled:opacity-60"
            />
            <button
              onClick={sendChat}
              disabled={chatBusy || !chatInput.trim()}
              className="h-10 w-10 rounded-xl bg-[hsl(var(--primary))] text-white flex items-center justify-center hover:opacity-90 transition disabled:opacity-50"
            >
              <Send className={`h-4 w-4 ${chatBusy ? "animate-pulse" : ""}`} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Support;
