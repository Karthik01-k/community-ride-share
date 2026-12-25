import { FormEvent, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MessageCircle, Send, X } from "lucide-react";
import { useLanguage } from "@/hooks/useAppSettings";
import { useAuth } from "@/hooks/useAuth";
import { ApiTrip, api } from "@/lib/api";
import type { AppRole } from "@/lib/roleAccess";

type ChatPage =
  | "admin"
  | "dashboard"
  | "find_rides"
  | "post_ride"
  | "my_rides"
  | "track"
  | "payment"
  | "rewards"
  | "profile"
  | "settings"
  | "support";

type ChatMessage = {
  id: number;
  from: "user" | "assistant";
  text: string;
  trips?: ApiTrip[];
  action?: { label: string; href: string };
};

const PAGE_LINKS: Record<ChatPage, { label: string; href: string }> = {
  admin: { label: "Open Admin Panel", href: "/admin" },
  dashboard: { label: "Open Dashboard", href: "/dashboard" },
  find_rides: { label: "Open ride search", href: "/find-rides" },
  post_ride: { label: "Open Post a Ride", href: "/post-ride" },
  my_rides: { label: "Open My Rides", href: "/my-rides" },
  track: { label: "Open ride tracking", href: "/track" },
  payment: { label: "Open Payments", href: "/payment" },
  rewards: { label: "Open Rewards", href: "/rewards" },
  profile: { label: "Open Profile", href: "/profile" },
  settings: { label: "Open Settings", href: "/settings" },
  support: { label: "Open Support", href: "/support" },
};

const PAGE_ROLES: Record<ChatPage, AppRole[]> = {
  admin: ["admin"],
  dashboard: ["driver", "passenger"],
  find_rides: ["passenger"],
  post_ride: ["driver"],
  my_rides: ["driver", "passenger"],
  track: ["passenger"],
  payment: ["passenger"],
  rewards: ["passenger"],
  profile: ["admin", "driver", "passenger"],
  settings: ["admin", "driver", "passenger"],
  support: ["admin", "driver", "passenger"],
};

const initialMessages: ChatMessage[] = [
  {
    id: 1,
    from: "assistant",
    text: "Hi! I’m Riya. Ask me to find a ride, post a route, or open a section of RideBuddy.",
  },
];

export default function ChatAssistant() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [lang] = useLanguage();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [bookingBusy, setBookingBusy] = useState(false);
  const [pendingBooking, setPendingBooking] = useState<ApiTrip | null>(null);
  const [messages, setMessages] = useState(initialMessages);
  const messagesEnd = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const showChat = () => setOpen(true);
    window.addEventListener("ridebuddy:open-chat", showChat);
    return () => window.removeEventListener("ridebuddy:open-chat", showChat);
  }, []);

  useEffect(() => {
    messagesEnd.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open, pendingBooking]);

  const sendMessage = async (event?: FormEvent) => {
    event?.preventDefault();
    const text = input.trim();
    if (!text || busy) return;

    const messageId = Date.now();
    const conversation = [...messages, { id: messageId, from: "user" as const, text }];
    setMessages(conversation);
    setInput("");
    setBusy(true);

    try {
      const result = await api.support.chat(
        conversation.map(({ from, text: content }) => ({
          role: from,
          content,
        })),
        lang
      );
      let reply = result.reply;
      let trips: ApiTrip[] | undefined;
      let action: ChatMessage["action"];

      if (result.intent === "navigate" && result.page) {
        const page = result.page as ChatPage;
        if (user && PAGE_ROLES[page]?.includes(user.role)) {
          action = PAGE_LINKS[page];
        } else if (!user && page === "find_rides") {
          action = { label: "Sign in to browse rides", href: "/auth?role=passenger" };
        } else {
          reply += "\n\nThat section isn't available for your account.";
        }
      } else if (result.intent === "post_ride") {
        if (user?.role === "driver") {
          action = {
            label: "Continue to Post a Ride",
            href: result.search.from && result.search.to
              ? `/post-ride?${new URLSearchParams({
                  start: result.search.from,
                  destination: result.search.to,
                }).toString()}`
              : "/post-ride",
          };
          reply += "\n\nReview the route and fill in the remaining trip details before posting.";
        } else {
          reply += "\n\nPosting rides is available to driver accounts.";
        }
      } else if (result.intent === "search_rides" || result.intent === "book_ride") {
        if (user?.role === "driver" || user?.role === "admin") {
          reply += "\n\nSearching and booking rides is available to passenger accounts.";
        } else if (result.search.from && result.search.to) {
          const params = {
            from: result.search.from,
            to: result.search.to,
            date: result.search.date || undefined,
            vehicleType: result.search.vehicleType || undefined,
          };
          try {
            trips = await api.trips.list(params);
            action = {
              label: "View all matching rides",
              href: `/find-rides?${new URLSearchParams(
                Object.fromEntries(
                  Object.entries(params).filter((entry): entry is [string, string] => typeof entry[1] === "string")
                )
              ).toString()}`,
            };
            if (trips.length === 0) {
              reply += "\n\nI couldn’t find an available ride on that route. You can try different search filters.";
            }
          } catch (error) {
            reply += `\n\nI couldn’t load matching rides: ${error instanceof Error ? error.message : "please try again."}`;
          }
        } else {
          action = PAGE_LINKS.find_rides;
        }
      }

      setMessages((current) => [
        ...current,
        { id: messageId + 1, from: "assistant", text: reply, trips, action },
      ]);
    } catch (error) {
      const reason = error instanceof Error ? error.message : "Please try again.";
      setMessages((current) => [
        ...current,
        { id: messageId + 1, from: "assistant", text: `I couldn’t complete that request: ${reason}` },
      ]);
    } finally {
      setBusy(false);
    }
  };

  const confirmBooking = async () => {
    if (!pendingBooking || bookingBusy) return;
    if (!isAuthenticated || user?.role !== "passenger") {
      setMessages((current) => [
        ...current,
        {
          id: Date.now(),
          from: "assistant",
          text: !isAuthenticated
            ? "Please sign in as a passenger before requesting a seat. Your selected ride will stay here."
            : "Seat requests are available to passenger accounts.",
          ...(!isAuthenticated ? { action: { label: "Sign in to continue", href: "/auth?role=passenger" } } : {}),
        },
      ]);
      return;
    }

    setBookingBusy(true);
    try {
      await api.bookings.create({ trip_id: pendingBooking.id, seats_requested: 1 });
      setMessages((current) => [
        ...current,
        {
          id: Date.now(),
          from: "assistant",
          text: `Your request for one seat on ${pendingBooking.start_location} → ${pendingBooking.end_location} was sent to the driver.`,
          action: { label: "View My Rides", href: "/my-rides" },
        },
      ]);
      setPendingBooking(null);
    } catch (error) {
      const reason = error instanceof Error ? error.message : "Please try again.";
      setMessages((current) => [
        ...current,
        { id: Date.now(), from: "assistant", text: `I couldn’t send the booking request: ${reason}` },
      ]);
    } finally {
      setBookingBusy(false);
    }
  };

  const openAction = (href: string) => {
    setOpen(false);
    navigate(href);
  };

  return (
    <>
      <button
        onClick={() => setOpen((current) => !current)}
        aria-label={open ? "Close RideBuddy assistant" : "Open RideBuddy assistant"}
        className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[hsl(var(--primary))] text-white shadow-[0_10px_30px_-10px_hsl(var(--primary)/0.7)] transition hover:scale-105"
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>

      {open && (
        <section
          aria-label="RideBuddy chat assistant"
          className="fixed bottom-24 right-4 z-50 flex h-[min(560px,calc(100vh-8rem))] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl sm:right-6"
        >
          <header className="flex items-center justify-between border-b border-border bg-[hsl(var(--indigo-soft))]/60 px-4 py-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[hsl(var(--primary))] text-xs font-semibold text-white">R</div>
              <div>
                <p className="font-display text-sm leading-tight text-foreground">RideBuddy Assistant</p>
                <p className="text-[10px] text-muted-foreground">Find rides and navigate the app</p>
              </div>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close chat" className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-muted">
              <X className="h-4 w-4" />
            </button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
            {messages.map((message) => (
              <div key={message.id} className={`flex ${message.from === "user" ? "justify-end" : "justify-start"}`}>
                <div className="max-w-[92%] space-y-2">
                  <p className={`whitespace-pre-line rounded-2xl px-3 py-2 text-sm ${
                    message.from === "user"
                      ? "rounded-br-sm bg-[hsl(var(--primary))] text-white"
                      : "rounded-bl-sm bg-muted text-foreground"
                  }`}>
                    {message.text}
                  </p>
                  {message.trips?.slice(0, 4).map((trip) => (
                    <div key={trip.id} className="rounded-xl border border-border bg-card p-3 text-xs">
                      <p className="font-semibold text-foreground">{trip.start_location} → {trip.end_location}</p>
                      <p className="mt-1 text-muted-foreground">
                        {new Date(trip.departure_time).toLocaleString()} · {trip.seats_available} seat(s) · {trip.vehicle.model}
                      </p>
                      <p className="mt-1 text-muted-foreground">
                        Estimated total fuel: ₹{Math.round(trip.estimated_fuel_cost).toLocaleString("en-IN")}
                      </p>
                      {user?.role === "passenger" && (
                        <button
                          onClick={() => setPendingBooking(trip)}
                          className="mt-2 w-full rounded-lg bg-[hsl(var(--primary))] px-3 py-2 font-semibold text-white hover:opacity-90"
                        >
                          Review seat request
                        </button>
                      )}
                    </div>
                  ))}
                  {message.action && (
                    <button
                      onClick={() => openAction(message.action!.href)}
                      className="w-full rounded-lg border border-[hsl(var(--primary))]/40 bg-card px-3 py-2 text-center text-xs font-semibold text-[hsl(var(--primary))] hover:bg-muted"
                    >
                      {message.action.label}
                    </button>
                  )}
                </div>
              </div>
            ))}

            {pendingBooking && (
              <div className="rounded-xl border border-[hsl(var(--primary))]/40 bg-card p-3 text-xs">
                <p className="font-semibold text-foreground">Confirm seat request</p>
                <p className="my-2 text-muted-foreground">
                  Request one seat on {pendingBooking.start_location} → {pendingBooking.end_location}? The driver must approve the request.
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={confirmBooking}
                    disabled={bookingBusy}
                    className="flex-1 rounded-lg bg-[hsl(var(--primary))] px-3 py-2 font-semibold text-white disabled:opacity-50"
                  >
                    {bookingBusy ? "Sending…" : "Confirm request"}
                  </button>
                  <button
                    onClick={() => setPendingBooking(null)}
                    disabled={bookingBusy}
                    className="rounded-lg border border-border px-3 py-2 text-muted-foreground disabled:opacity-50"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
            {busy && <p className="text-xs text-muted-foreground">Riya is thinking…</p>}
            <div ref={messagesEnd} />
          </div>

          <form onSubmit={sendMessage} className="flex items-center gap-2 border-t border-border p-3">
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask about rides or the app…"
              disabled={busy}
              aria-label="Message the RideBuddy assistant"
              className="h-10 flex-1 rounded-xl border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))]"
            />
            <button
              type="submit"
              disabled={busy || !input.trim()}
              aria-label="Send message"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-[hsl(var(--primary))] text-white transition hover:opacity-90 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </section>
      )}
    </>
  );
}
