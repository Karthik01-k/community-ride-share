import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { BrandLogo } from "@/components/BrandLogo";
import {
  Bell, Search, LayoutDashboard, MapPin, Plus, Wallet, Gift,
  User, Settings as SettingsIcon, LifeBuoy, Check, Sun, Moon, Navigation, ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import {
  CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useDarkMode } from "@/hooks/useAppSettings";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/lib/api";
import type { AppRole } from "@/lib/roleAccess";

interface AppLayoutProps {
  children: React.ReactNode;
}

type QuickNavItem = { title: string; url: string; icon: LucideIcon; roles: AppRole[] };

const NAV: QuickNavItem[] = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard, roles: ["driver", "passenger"] },
  { title: "Book a Ride", url: "/find-rides", icon: Search, roles: ["passenger"] },
  { title: "Post a Ride", url: "/post-ride", icon: Plus, roles: ["driver"] },
  { title: "My Rides", url: "/my-rides", icon: MapPin, roles: ["driver", "passenger"] },
  { title: "Track Ride", url: "/track", icon: Navigation, roles: ["passenger"] },
  { title: "Payments", url: "/payment", icon: Wallet, roles: ["passenger"] },
  { title: "Rewards", url: "/rewards", icon: Gift, roles: ["passenger"] },
  { title: "Admin Panel", url: "/admin", icon: ShieldCheck, roles: ["admin"] },
  { title: "Profile", url: "/profile", icon: User, roles: ["admin", "driver", "passenger"] },
  { title: "Settings", url: "/settings", icon: SettingsIcon, roles: ["admin", "driver", "passenger"] },
  { title: "Support", url: "/support", icon: LifeBuoy, roles: ["admin", "driver", "passenger"] },
];

interface NotifItem {
  id: string;
  title: string;
  desc: string;
  time: string;
  unread: boolean;
}

export function AppLayout({ children }: AppLayoutProps) {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const visibleNav = NAV.filter((item) => user && item.roles.includes(user.role));
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifs, setNotifs] = useState<NotifItem[]>([]);
  const [dark, setDark] = useDarkMode();
  const unread = notifs.filter((n) => n.unread).length;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      setNotifs([]);
      return;
    }
    api.notifications()
      .then((items) =>
        setNotifs(
          items.map((n) => ({
            ...n,
            time: new Date(n.time).toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
          }))
        )
      )
      .catch(() => setNotifs([]));
  }, [isAuthenticated]);

  const go = (url: string) => {
    setSearchOpen(false);
    navigate(url);
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AppSidebar />

        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-16 border-b border-border flex items-center justify-between px-4 sm:px-6 sticky top-0 bg-background/90 backdrop-blur z-20">
            <div className="flex items-center gap-3">
              <SidebarTrigger className="text-foreground" />
              <BrandLogo size="sm" showWordmark />
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setSearchOpen(true)}
                aria-label="Quick search"
                className="hidden sm:flex items-center gap-2 h-9 px-3 rounded-xl border border-border bg-card text-xs text-muted-foreground hover:text-foreground hover:border-[hsl(var(--primary))] transition-colors"
              >
                <Search className="h-3.5 w-3.5" />
                <span>Quick jump…</span>
                <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-muted font-mono">⌘K</kbd>
              </button>

              <button
                onClick={() => setDark(!dark)}
                aria-label="Toggle theme"
                title={dark ? "Switch to light mode" : "Switch to dark mode"}
                className="h-10 w-10 flex items-center justify-center rounded-xl text-foreground hover:bg-muted transition-colors"
              >
                {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>

              <Popover>
                <PopoverTrigger asChild>
                  <button
                    aria-label="Notifications"
                    className="h-10 w-10 flex items-center justify-center rounded-xl text-foreground hover:bg-muted transition-colors relative"
                  >
                    <Bell className="h-4 w-4" />
                    {unread > 0 && (
                      <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[hsl(var(--coral))] text-[10px] font-semibold text-white flex items-center justify-center">
                        {unread}
                      </span>
                    )}
                  </button>
                </PopoverTrigger>
                <PopoverContent align="end" className="w-80 p-0 rounded-2xl overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                    <p className="font-display text-sm">Notifications</p>
                    {notifs.length > 0 && (
                      <button
                        onClick={() => setNotifs((prev) => prev.map((n) => ({ ...n, unread: false })))}
                        className="text-xs font-semibold text-[hsl(var(--primary))] hover:underline flex items-center gap-1"
                      >
                        <Check className="h-3 w-3" /> Mark read
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notifs.length === 0 ? (
                      <p className="text-xs text-muted-foreground text-center py-8">You're all caught up</p>
                    ) : notifs.map((n) => (
                      <div key={n.id} className={`px-4 py-3 border-b border-border last:border-0 ${n.unread ? "bg-[hsl(var(--indigo-soft))]/40" : ""}`}>
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-semibold text-foreground">{n.title}</p>
                          <span className="text-[10px] text-muted-foreground shrink-0">{n.time}</span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">{n.desc}</p>
                      </div>
                    ))}
                  </div>
                </PopoverContent>
              </Popover>

              {isAuthenticated && user ? (
                <Link
                  to="/profile"
                  className="h-9 px-2.5 rounded-xl bg-[hsl(var(--indigo-soft))] text-[hsl(var(--primary))] flex items-center gap-2 text-xs font-semibold hover:opacity-90 transition-opacity"
                >
                  <span className="h-6 w-6 rounded-lg bg-[hsl(var(--primary))] text-white flex items-center justify-center text-[11px] font-bold">
                    {user.name.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="hidden md:inline max-w-[100px] truncate">{user.name.split(" ")[0]}</span>
                </Link>
              ) : (
                <Link to="/auth" className="btn-primary py-2 px-4 text-xs rounded-xl">
                  Sign In
                </Link>
              )}
            </div>
          </header>

          <main className="flex-1">{children}</main>
        </div>

        <CommandDialog open={searchOpen} onOpenChange={setSearchOpen}>
          <CommandInput placeholder="Search pages, rides, actions..." />
          <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>
            <CommandGroup heading="Navigate">
              {visibleNav.map((n) => (
                <CommandItem key={n.url} value={n.title} onSelect={() => go(n.url)}>
                  <n.icon className="mr-2 h-4 w-4" />
                  {n.title}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </CommandDialog>
      </div>
    </SidebarProvider>
  );
}
