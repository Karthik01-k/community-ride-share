import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { BrandLogo } from "@/components/BrandLogo";
import { Bell, Search, LayoutDashboard, MapPin, Plus, Wallet, Gift, Zap, User, Settings as SettingsIcon, LifeBuoy, Check, Sun, Moon } from "lucide-react";
import {
  CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useDarkMode } from "@/hooks/useAppSettings";

interface AppLayoutProps {
  children: React.ReactNode;
}

const NAV = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Book a Ride", url: "/find-rides", icon: Search },
  { title: "Post a Ride", url: "/post-ride", icon: Plus },
  { title: "My Rides", url: "/my-rides", icon: MapPin },
  { title: "Track Ride", url: "/track", icon: MapPin },
  { title: "Payments", url: "/payment", icon: Wallet },
  { title: "Rewards", url: "/rewards", icon: Gift },
  { title: "Become Captain", url: "/become-captain", icon: Zap },
  { title: "Profile", url: "/profile", icon: User },
  { title: "Settings", url: "/settings", icon: SettingsIcon },
  { title: "Support", url: "/support", icon: LifeBuoy },
];

const MOCK_NOTIFS = [
  { id: 1, title: "Booking confirmed", desc: "Your seat on Bengaluru → Mysuru is confirmed.", time: "2m", unread: true },
  { id: 2, title: "New ride request", desc: "Ravi requested to join your ride tomorrow.", time: "1h", unread: true },
  { id: 3, title: "Payment received", desc: "₹450 credited to your wallet.", time: "5h", unread: false },
];

export function AppLayout({ children }: AppLayoutProps) {
  const navigate = useNavigate();
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifs, setNotifs] = useState(MOCK_NOTIFS);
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
              <BrandLogo size="sm" />
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setDark(!dark)}
                aria-label="Toggle theme"
                title={dark ? "Switch to light mode" : "Switch to dark mode"}
                className="h-10 w-10 flex items-center justify-center rounded-xl text-foreground hover:bg-muted transition-colors"
              >
                {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
              <button
                onClick={() => setSearchOpen(true)}
                aria-label="Search"
                className="h-10 w-10 flex items-center justify-center rounded-xl text-foreground hover:bg-muted transition-colors"
              >
                <Search className="h-4 w-4" />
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
                    <button
                      onClick={() => setNotifs((prev) => prev.map((n) => ({ ...n, unread: false })))}
                      className="text-xs font-semibold text-[hsl(var(--primary))] hover:underline flex items-center gap-1"
                    >
                      <Check className="h-3 w-3" /> Mark all read
                    </button>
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
            </div>
          </header>

          <main className="flex-1">{children}</main>
        </div>

        <CommandDialog open={searchOpen} onOpenChange={setSearchOpen}>
          <CommandInput placeholder="Search pages, rides, actions..." />
          <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>
            <CommandGroup heading="Navigate">
              {NAV.map((n) => (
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
