import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ShieldCheck, Users, Car, IndianRupee, Ban, CheckCircle2,
  ClipboardList, RefreshCw, AlertTriangle,
} from "lucide-react";
import { api, ApiUser, ApiTrip, ApiBooking } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, loading: authLoading } = useAuth();

  const [overview, setOverview] = useState<any>(null);
  const [users, setUsers] = useState<Array<ApiUser & { blocked_at?: string | null }>>([]);
  const [trips, setTrips] = useState<ApiTrip[]>([]);
  const [bookings, setBookings] = useState<ApiBooking[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [ov, us, tr, bk, py, lg] = await Promise.all([
        api.admin.overview(),
        api.admin.users(),
        api.admin.trips(),
        api.admin.bookings(),
        api.admin.payments(),
        api.admin.auditLogs(),
      ]);
      setOverview(ov);
      setUsers(us);
      setTrips(tr);
      setBookings(bk);
      setPayments(py);
      setLogs(lg);
    } catch (e: any) {
      toast({ title: "Admin load failed", description: e.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        navigate("/auth?role=admin");
        return;
      }
      if (user.role !== "admin") {
        toast({ title: "Admin access required", variant: "destructive" });
        navigate("/dashboard");
        return;
      }
      loadAll();
    }
  }, [authLoading, user, navigate, loadAll, toast]);

  const toggleBlock = async (id: string, currentlyBlocked: boolean) => {
    try {
      await api.admin.toggleBlockUser(id, !currentlyBlocked);
      toast({ title: currentlyBlocked ? "User unblocked" : "User blocked" });
      loadAll();
    } catch (e: any) {
      toast({ title: "Action failed", description: e.message, variant: "destructive" });
    }
  };

  const toggleVerify = async (id: string, currentlyVerified: boolean) => {
    try {
      await api.admin.toggleVerifyUser(id, !currentlyVerified);
      toast({ title: currentlyVerified ? "Verification removed" : "User ID verified" });
      loadAll();
    } catch (e: any) {
      toast({ title: "Action failed", description: e.message, variant: "destructive" });
    }
  };

  const decideCaptain = async (id: string, decision: "approved" | "rejected") => {
    try {
      await api.admin.decideCaptain(id, decision);
      toast({ title: `Captain application ${decision}` });
      loadAll();
    } catch (e: any) {
      toast({ title: "Action failed", description: e.message, variant: "destructive" });
    }
  };

  const setTripStatus = async (id: string, status: string) => {
    try {
      await api.trips.updateStatus(id, status);
      toast({ title: `Trip marked as ${status}` });
      loadAll();
    } catch (e: any) {
      toast({ title: "Action failed", description: e.message, variant: "destructive" });
    }
  };

  if (loading && !overview) {
    return <div className="p-16 text-center text-sm text-muted-foreground">Loading admin dashboard…</div>;
  }

  return (
    <div className="min-h-full bg-background px-4 sm:px-6 md:px-10 py-8 max-w-[1200px] mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <span className="chip-indigo mb-2">
            <ShieldCheck className="h-3 w-3" /> Owner Portal
          </span>
          <h1 className="font-display text-3xl text-foreground mt-2">Admin Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage passengers, drivers, captain applications, trips, bookings, and audit logs.
          </p>
        </div>
        <button onClick={loadAll} className="btn-outline-soft py-2.5 px-4 text-xs rounded-xl">
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
        </button>
      </div>

      {/* KPI cards */}
      {overview && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: "Total Users", value: overview.total_users, sub: `${overview.total_passengers} passengers · ${overview.total_drivers} drivers`, icon: Users },
            { label: "Trips", value: overview.total_trips, sub: `${overview.open_trips} open now`, icon: Car },
            { label: "Bookings", value: overview.total_bookings, sub: `${overview.pending_captains} pending captains`, icon: ClipboardList },
            { label: "Revenue Captured", value: `₹${overview.total_revenue}`, sub: `${overview.captured_payments} payment(s)`, icon: IndianRupee },
          ].map((k) => (
            <div key={k.label} className="lambo-card p-5">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-medium text-muted-foreground">{k.label}</p>
                <k.icon className="h-4 w-4 text-[hsl(var(--primary))]" />
              </div>
              <p className="font-display text-2xl text-foreground">{k.value}</p>
              <p className="text-[11px] text-muted-foreground mt-1">{k.sub}</p>
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <Tabs defaultValue="users">
        <TabsList className="flex flex-wrap h-auto p-1 bg-muted rounded-2xl gap-1 mb-5">
          <TabsTrigger value="users" className="rounded-xl text-xs sm:text-sm font-semibold data-[state=active]:bg-[hsl(var(--primary))] data-[state=active]:text-white">
            Users ({users.length})
          </TabsTrigger>
          <TabsTrigger value="trips" className="rounded-xl text-xs sm:text-sm font-semibold data-[state=active]:bg-[hsl(var(--primary))] data-[state=active]:text-white">
            Trips ({trips.length})
          </TabsTrigger>
          <TabsTrigger value="bookings" className="rounded-xl text-xs sm:text-sm font-semibold data-[state=active]:bg-[hsl(var(--primary))] data-[state=active]:text-white">
            Bookings ({bookings.length})
          </TabsTrigger>
          <TabsTrigger value="payments" className="rounded-xl text-xs sm:text-sm font-semibold data-[state=active]:bg-[hsl(var(--primary))] data-[state=active]:text-white">
            Payments ({payments.length})
          </TabsTrigger>
          <TabsTrigger value="logs" className="rounded-xl text-xs sm:text-sm font-semibold data-[state=active]:bg-[hsl(var(--primary))] data-[state=active]:text-white">
            Audit Logs ({logs.length})
          </TabsTrigger>
        </TabsList>

        {/* Users & Customers */}
        <TabsContent value="users" className="space-y-3">
          {users.map((u) => {
            const isBlocked = !!u.blocked_at;
            const pendingCap = u.captain_application?.status === "pending";
            return (
              <div key={u.id} className="lambo-card flex items-center justify-between gap-4 flex-wrap">
                <div className="min-w-[220px] flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-display text-base text-foreground">{u.name}</p>
                    <span className="chip-indigo capitalize">{u.role}</span>
                    {u.govt_id_verified && <span className="chip-mint">Verified</span>}
                    {isBlocked && <span className="chip bg-destructive/15 text-destructive">Blocked</span>}
                    {pendingCap && (
                      <span className="chip bg-[hsl(var(--amber))]/15 text-[hsl(var(--amber))]">
                        Captain Pending
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {u.email} {u.phone ? `· ${u.phone}` : ""} · ★ {u.rating.toFixed(1)}
                  </p>
                </div>

                {u.role !== "admin" && (
                  <div className="flex flex-wrap gap-2">
                    {pendingCap && (
                      <>
                        <button onClick={() => decideCaptain(u.id, "approved")} className="btn-mint py-1.5 px-3 text-xs rounded-xl">
                          Approve Captain
                        </button>
                        <button onClick={() => decideCaptain(u.id, "rejected")} className="btn-outline-soft py-1.5 px-3 text-xs rounded-xl text-destructive">
                          Reject
                        </button>
                      </>
                    )}
                    <button
                      onClick={() => toggleVerify(u.id, u.govt_id_verified)}
                      className="btn-outline-soft py-1.5 px-3 text-xs rounded-xl"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> {u.govt_id_verified ? "Unverify" : "Verify ID"}
                    </button>
                    <button
                      onClick={() => toggleBlock(u.id, isBlocked)}
                      className={`py-1.5 px-3 text-xs rounded-xl border font-semibold inline-flex items-center gap-1.5 transition ${
                        isBlocked
                          ? "border-[hsl(var(--mint))] text-[hsl(var(--mint))] bg-[hsl(var(--mint-soft))]"
                          : "border-destructive/40 text-destructive hover:bg-destructive/10"
                      }`}
                    >
                      <Ban className="h-3.5 w-3.5" /> {isBlocked ? "Unblock" : "Block"}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </TabsContent>

        {/* Trips */}
        <TabsContent value="trips" className="space-y-3">
          {trips.map((t) => (
            <div key={t.id} className="lambo-card flex items-center justify-between gap-4 flex-wrap">
              <div className="flex-1 min-w-[220px]">
                <p className="font-display text-base text-foreground">
                  {t.start_location} <span className="text-[hsl(var(--primary))]">→</span> {t.end_location}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Driver: {t.driver?.name} · {t.vehicle?.type} · {t.seats_available}/{t.seats_total} seats · ₹{t.estimated_fuel_cost}
                </p>
                <div className="flex gap-2 mt-2">
                  <span className={t.status === "open" ? "chip-mint capitalize" : "chip capitalize"}>{t.status}</span>
                </div>
              </div>
              <div className="flex gap-2">
                {t.status !== "open" && (
                  <button onClick={() => setTripStatus(t.id, "open")} className="btn-outline-soft py-1.5 px-3 text-xs rounded-xl">
                    Reopen
                  </button>
                )}
                {t.status !== "flagged" && (
                  <button onClick={() => setTripStatus(t.id, "flagged")} className="btn-outline-soft py-1.5 px-3 text-xs rounded-xl text-[hsl(var(--amber))]">
                    <AlertTriangle className="h-3.5 w-3.5" /> Flag
                  </button>
                )}
                {t.status !== "blocked" && (
                  <button onClick={() => setTripStatus(t.id, "blocked")} className="btn-outline-soft py-1.5 px-3 text-xs rounded-xl text-destructive">
                    <Ban className="h-3.5 w-3.5" /> Block
                  </button>
                )}
              </div>
            </div>
          ))}
        </TabsContent>

        {/* Bookings */}
        <TabsContent value="bookings" className="space-y-3">
          {bookings.length === 0 ? (
            <div className="lambo-card text-center py-10 text-sm text-muted-foreground">No bookings yet.</div>
          ) : (
            bookings.map((b) => (
              <div key={b.id} className="lambo-card flex items-center justify-between gap-4 flex-wrap">
                <div>
                  <p className="font-semibold text-sm text-foreground">
                    {b.passenger?.name || "Passenger"} · {b.seats_requested} seat(s)
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {b.pickup_location} → {b.drop_location}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="chip">₹{b.cost_contribution || 0}</span>
                  <span className="chip-indigo capitalize">{b.status.replace(/_/g, " ")}</span>
                </div>
              </div>
            ))
          )}
        </TabsContent>

        {/* Payments */}
        <TabsContent value="payments" className="space-y-3">
          {payments.length === 0 ? (
            <div className="lambo-card text-center py-10 text-sm text-muted-foreground">No payments captured yet.</div>
          ) : (
            payments.map((p) => (
              <div key={p._id} className="lambo-card flex items-center justify-between gap-4 flex-wrap">
                <div>
                  <p className="font-semibold text-sm text-foreground">₹{p.amount} · {String(p.provider).toUpperCase()}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Order: {p.providerOrderId} · {new Date(p.createdAt).toLocaleString("en-IN")}
                  </p>
                </div>
                <span className="chip-mint capitalize">{p.status}</span>
              </div>
            ))
          )}
        </TabsContent>

        {/* Audit Logs */}
        <TabsContent value="logs" className="space-y-2.5">
          {logs.length === 0 ? (
            <div className="lambo-card text-center py-10 text-sm text-muted-foreground">No audit events recorded.</div>
          ) : (
            logs.map((l) => (
              <div key={l._id} className="lambo-card py-3.5 px-5 flex items-center justify-between gap-4 flex-wrap">
                <div>
                  <p className="text-sm font-semibold text-foreground">{l.action}</p>
                  <p className="text-xs text-muted-foreground">
                    Target: {l.targetType} · Actor: {l.actorId?.name || "System"}
                  </p>
                </div>
                <span className="text-[11px] text-muted-foreground">
                  {new Date(l.createdAt).toLocaleString("en-IN")}
                </span>
              </div>
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminDashboard;
