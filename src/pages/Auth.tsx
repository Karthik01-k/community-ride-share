import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth, LoginRole } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Zap, ArrowLeft, Search, Car, ShieldCheck } from "lucide-react";
import { z } from "zod";

const authSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  name: z.string().min(2, "Name must be at least 2 characters").optional(),
});

const ROLE_OPTIONS: Array<{
  key: LoginRole;
  label: string;
  sub: string;
  icon: typeof Search;
  redirect: string;
}> = [
  { key: "passenger", label: "Book a Ride", sub: "Passenger", icon: Search, redirect: "/find-rides" },
  { key: "driver", label: "Post a Ride", sub: "Captain / Driver", icon: Car, redirect: "/post-ride" },
  { key: "admin", label: "Admin", sub: "Platform Owner", icon: ShieldCheck, redirect: "/admin" },
];

const Auth = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const { isAuthenticated, user, login, register } = useAuth();

  const initialRole = (searchParams.get("role") as LoginRole) || "passenger";
  const [role, setRole] = useState<LoginRole>(
    ["passenger", "driver", "admin"].includes(initialRole) ? initialRole : "passenger"
  );
  const [mode, setMode] = useState<"signin" | "signup">(
    searchParams.get("mode") === "signup" && initialRole !== "admin" ? "signup" : "signin"
  );
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === "admin") navigate("/admin");
      else if (role === "driver") navigate("/post-ride");
      else if (role === "passenger") navigate("/find-rides");
      else navigate("/dashboard");
    }
  }, [isAuthenticated, user, navigate, role]);

  const handleRoleChange = (nextRole: LoginRole) => {
    setRole(nextRole);
    if (nextRole === "admin") setMode("signin"); // Admin accounts are login-only
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      authSchema.parse({ email, password, name: mode === "signup" ? name : undefined });
      setLoading(true);
      if (mode === "signin") {
        const signedInUser = await login(email, password, role);
        toast({ title: "Welcome back!", description: `Signed in as ${signedInUser.name}.` });
        if (signedInUser.role === "admin") navigate("/admin");
        else if (role === "driver") navigate("/post-ride");
        else navigate("/find-rides");
      } else {
        const regRole = role === "driver" ? "driver" : "passenger";
        await register(name, email, password, phone, regRole);
        toast({
          title: "Welcome aboard!",
          description: `Account created as ${regRole === "driver" ? "Captain / Driver" : "Passenger"}.`,
        });
        navigate(regRole === "driver" ? "/post-ride" : "/find-rides");
      }
    } catch (err: any) {
      const msg = err instanceof z.ZodError ? err.errors[0].message : err.message;
      toast({
        title: mode === "signin" ? "Couldn't sign in" : "Couldn't sign up",
        description: msg,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = () => {
    setMode("signin");
    if (role === "admin") {
      setEmail("admin@ridebuddy.app");
      setPassword("admin123");
    } else {
      setEmail("karthik@ridebuddy.app");
      setPassword("password123");
    }
  };

  const currentRole = ROLE_OPTIONS.find((r) => r.key === role)!;

  return (
    <div className="min-h-screen gradient-hero flex items-center justify-center p-6">
      <div className="w-full max-w-lg">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="h-4 w-4" /> Back to Home
        </Link>

        <div className="bg-card rounded-3xl border border-border shadow-xl p-6 sm:p-8">
          {/* Header */}
          <div className="flex items-center gap-3 mb-6">
            <div className="h-11 w-11 rounded-2xl bg-[hsl(var(--primary))] flex items-center justify-center shrink-0">
              <Zap className="h-5 w-5 text-white" strokeWidth={2.5} />
            </div>
            <div>
              <p className="font-display text-xl text-foreground">
                {role === "admin"
                  ? "Admin Owner Login"
                  : mode === "signin"
                  ? `${currentRole.label} Login`
                  : `${currentRole.label} Sign Up`}
              </p>
              <p className="text-xs text-muted-foreground">
                {role === "admin"
                  ? "Manage users, drivers, trips, bookings & payments"
                  : role === "driver"
                  ? "Post your route and share fuel costs with passengers"
                  : "Find overlapping rides and travel affordably"}
              </p>
            </div>
          </div>

          {/* 3-way Role Selector */}
          <div className="grid grid-cols-3 gap-2 mb-5">
            {ROLE_OPTIONS.map((opt) => {
              const active = role === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => handleRoleChange(opt.key)}
                  className={`rounded-2xl border p-3 flex flex-col items-center text-center transition-all ${
                    active
                      ? "border-[hsl(var(--primary))] bg-[hsl(var(--indigo-soft))] text-[hsl(var(--primary))]"
                      : "border-border bg-background text-muted-foreground hover:text-foreground hover:border-[hsl(var(--primary))]/40"
                  }`}
                >
                  <opt.icon className="h-4 w-4 mb-1" />
                  <span className="text-xs font-semibold leading-tight">{opt.label}</span>
                  <span className="text-[10px] opacity-75">{opt.sub}</span>
                </button>
              );
            })}
          </div>

          {/* Sign In / Sign Up toggle (hidden for Admin) */}
          {role !== "admin" ? (
            <div className="grid grid-cols-2 p-1 bg-muted rounded-xl mb-5">
              <button
                type="button"
                onClick={() => setMode("signin")}
                className={`py-2 rounded-lg text-sm font-semibold transition ${
                  mode === "signin" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setMode("signup")}
                className={`py-2 rounded-lg text-sm font-semibold transition ${
                  mode === "signup" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
                }`}
              >
                Sign Up
              </button>
            </div>
          ) : (
            <div className="rounded-xl bg-[hsl(var(--indigo-soft))]/60 border border-[hsl(var(--primary))]/20 px-4 py-2.5 mb-5 text-xs text-[hsl(var(--primary))] font-medium text-center">
              Restricted owner portal — admin accounts cannot self-register.
            </div>
          )}

          <form onSubmit={submit} className="space-y-4">
            {mode === "signup" && role !== "admin" && (
              <>
                <div className="space-y-1.5">
                  <Label htmlFor="name" className="text-xs">Full name</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Karthik Reddy"
                    className="rounded-xl h-11"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="phone" className="text-xs">Phone (optional)</Label>
                  <Input
                    id="phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9876543210"
                    className="rounded-xl h-11"
                  />
                </div>
              </>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-xs">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={role === "admin" ? "admin@ridebuddy.app" : "you@email.com"}
                className="rounded-xl h-11"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-xs">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="rounded-xl h-11"
                required
              />
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-50 mt-2">
              {loading
                ? "Please wait…"
                : mode === "signin"
                ? `Sign In as ${currentRole.sub}`
                : `Create ${currentRole.sub} Account`}
            </button>
          </form>

          {mode === "signin" && (
            <button
              type="button"
              onClick={fillDemo}
              className="w-full mt-3 text-xs font-semibold text-[hsl(var(--primary))] hover:underline"
            >
              {role === "admin"
                ? "Fill demo admin (admin@ridebuddy.app / admin123)"
                : "Fill demo user (karthik@ridebuddy.app / password123)"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Auth;
