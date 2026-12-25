import {
  LayoutDashboard, Search, Plus, MapPin, Wallet, Gift,
  Settings, LifeBuoy, User, LogOut, LogIn, Navigation, ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { BrandLogo } from "@/components/BrandLogo";
import { useT } from "@/hooks/useAppSettings";
import type { AppRole } from "@/lib/roleAccess";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent,
  SidebarGroupLabel, SidebarMenu, SidebarMenuItem, SidebarMenuButton,
  useSidebar,
} from "@/components/ui/sidebar";

type NavItem = { key: string; url: string; icon: LucideIcon };

const mainItems: NavItem[] = [
  { key: "nav.dashboard", url: "/dashboard", icon: LayoutDashboard },
  { key: "nav.book",      url: "/find-rides", icon: Search },
  { key: "nav.post",      url: "/post-ride", icon: Plus },
  { key: "nav.myrides",   url: "/my-rides", icon: MapPin },
  { key: "nav.track",     url: "/track", icon: Navigation },
];

const secondaryItems: NavItem[] = [
  { key: "nav.payments", url: "/payment", icon: Wallet },
  { key: "nav.rewards",  url: "/rewards", icon: Gift },
  { key: "nav.profile",  url: "/profile", icon: User },
];

const supportItems: NavItem[] = [
  { key: "nav.settings", url: "/settings", icon: Settings },
  { key: "nav.support",  url: "/support", icon: LifeBuoy },
];

const adminItems: NavItem[] = [
  { key: "Admin Panel", url: "/admin", icon: ShieldCheck },
  { key: "nav.profile", url: "/profile", icon: User },
];

const roleMainItems: Record<AppRole, NavItem[]> = {
  admin: [],
  driver: mainItems.filter((item) => ["/dashboard", "/post-ride", "/my-rides"].includes(item.url)),
  passenger: mainItems.filter((item) => ["/dashboard", "/find-rides", "/my-rides", "/track"].includes(item.url)),
};

const roleAccountItems: Record<AppRole, NavItem[]> = {
  admin: [],
  driver: secondaryItems.filter((item) => item.url === "/profile"),
  passenger: secondaryItems.filter((item) => ["/payment", "/rewards", "/profile"].includes(item.url)),
};

export function AppSidebar() {
  const { open } = useSidebar();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const t = useT();

  const handleSignOut = () => {
    logout();
    navigate("/");
  };

  const linkCls = ({ isActive }: { isActive: boolean }) =>
    `relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
      isActive
        ? "bg-[hsl(var(--indigo-soft))] text-[hsl(var(--primary))] font-semibold before:absolute before:left-0 before:top-1.5 before:bottom-1.5 before:w-1 before:rounded-r-full before:bg-[hsl(var(--primary))]"
        : "text-sidebar-foreground hover:bg-muted hover:text-foreground"
    }`;

  const renderGroup = (label: string, items: NavItem[]) => (
    <SidebarGroup>
      {open && <SidebarGroupLabel className="px-4 pt-2 text-[10px] tracking-widest text-muted-foreground">{label}</SidebarGroupLabel>}
      <SidebarGroupContent className="px-2">
        <SidebarMenu>
          {items.map((item) => (
            <SidebarMenuItem key={item.key}>
              <SidebarMenuButton asChild className="rounded-xl h-auto p-0 hover:bg-transparent">
                <NavLink to={item.url} className={linkCls}>
                  <item.icon className="h-4 w-4 shrink-0" />
                  {open && <span>{t(item.key)}</span>}
                </NavLink>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );

  const role = user?.role;
  const accountItems = role ? roleAccountItems[role] : [];

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarContent className="bg-sidebar">
        <div className="px-4 py-5 flex items-center gap-3 border-b border-sidebar-border">
          <BrandLogo size="md" />
          {open && (
            <div className="leading-tight min-w-0">
              <div className="font-display text-base text-foreground truncate">RideBuddy</div>
              <div className="text-[10px] text-muted-foreground font-medium truncate">
                {user ? user.name : "Convenient Rides"}
              </div>
            </div>
          )}
        </div>

        {role === "admin" && renderGroup("ADMIN", adminItems)}
        {role && role !== "admin" && renderGroup("MAIN", roleMainItems[role])}
        {accountItems.length > 0 && renderGroup("ACCOUNT", accountItems)}
        {role && renderGroup("HELP", supportItems)}

        <div className="mt-auto p-3 border-t border-sidebar-border">
          {isAuthenticated ? (
            <button
              onClick={handleSignOut}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl w-full text-sm font-medium text-[hsl(var(--destructive))] hover:bg-[hsl(var(--destructive)/0.12)] transition-colors"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              {open && <span>{t("nav.logout")}</span>}
            </button>
          ) : (
            <button
              onClick={() => navigate("/auth")}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl w-full text-sm font-semibold text-[hsl(var(--primary))] bg-[hsl(var(--indigo-soft))] hover:opacity-90 transition-opacity"
            >
              <LogIn className="h-4 w-4 shrink-0" />
              {open && <span>Sign In</span>}
            </button>
          )}
        </div>
      </SidebarContent>
    </Sidebar>
  );
}
