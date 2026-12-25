export type AppRole = "admin" | "driver" | "passenger";

const roleRoutes: Record<AppRole, string[]> = {
  admin: ["/admin", "/profile", "/settings", "/support"],
  driver: ["/dashboard", "/post-ride", "/my-rides", "/profile", "/settings", "/support"],
  passenger: [
    "/dashboard",
    "/find-rides",
    "/my-rides",
    "/track",
    "/payment",
    "/rewards",
    "/profile",
    "/settings",
    "/support",
  ],
};

export function roleHome(role: AppRole): string {
  return role === "admin" ? "/admin" : "/dashboard";
}

export function canAccessRoleRoute(role: AppRole, path: string): boolean {
  if (path.startsWith("/trip/")) return role === "driver" || role === "passenger";
  return roleRoutes[role].includes(path);
}
