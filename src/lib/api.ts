const API_BASE = import.meta.env.VITE_API_URL || "/api";
const TOKEN_KEY = "crsp_auth_token";

export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string | null) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const text = await res.text();
  let data: any = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { error: text };
  }

  if (!res.ok) {
    throw new ApiError(data?.error || `Request failed (${res.status})`, res.status);
  }
  return data as T;
}

export interface ApiUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  gender: string;
  role: "passenger" | "driver" | "admin";
  govt_id_verified: boolean;
  rating: number;
  rating_count: number;
  total_rides_as_driver: number;
  total_rides_as_passenger: number;
  total_co2_saved_kg: number;
  referral_code: string;
  referral_earnings: number;
  referral_count: number;
  captain_application?: {
    status: "none" | "pending" | "approved" | "rejected";
    submittedAt?: string;
    documents?: Array<{ label: string; fileName: string }>;
  };
  created_at?: string;
}

export interface ApiTrip {
  id: string;
  driver_id: string;
  vehicle_id: string;
  start_location: string;
  end_location: string;
  start_coords: { lat: number; lng: number };
  end_coords: { lat: number; lng: number };
  route_polyline: string | null;
  total_distance_km: number;
  estimated_duration_minutes?: number;
  estimated_fuel_cost: number;
  departure_time: string;
  seats_total: number;
  seats_available: number;
  status: string;
  driver: { id: string; name: string; rating: number; govt_id_verified?: boolean };
  vehicle: { id: string; type: string; model: string; number_plate?: string; seats_total: number };
  my_booking?: ApiBooking | null;
  bookings?: ApiBooking[];
}

export interface ApiBooking {
  id: string;
  trip_id: string;
  passenger_id: string;
  seats_requested: number;
  pickup_location: string;
  pickup_coords: { lat: number; lng: number };
  drop_location: string;
  drop_coords: { lat: number; lng: number };
  overlap_distance_km: number;
  cost_contribution: number;
  status: string;
  approved_at?: string;
  confirmed_at?: string;
  cancelled_at?: string;
  created_at?: string;
  passenger?: { id: string; name: string; rating: number };
  trip?: ApiTrip;
}

export const api = {
  health: () => request<{ ok: boolean; database: string; db_name: string | null; request_id: string }>("/health"),

  auth: {
    register: (body: { name: string; email: string; password: string; phone?: string; role?: "passenger" | "driver" }) =>
      request<{ token: string; user: ApiUser }>("/auth/register", { method: "POST", body: JSON.stringify(body) }),
    login: (body: { email: string; password: string; expectedRole?: "passenger" | "driver" | "admin" }) =>
      request<{ token: string; user: ApiUser }>("/auth/login", { method: "POST", body: JSON.stringify(body) }),
    me: () => request<{ user: ApiUser }>("/auth/me"),
    updateProfile: (body: { name?: string; phone?: string; gender?: string }) =>
      request<{ user: ApiUser }>("/auth/profile", { method: "PUT", body: JSON.stringify(body) }),
  },

  routes: {
    calculate: (origin: { lat: number; lng: number }, destination: { lat: number; lng: number }) =>
      request<{
        distance_km: number;
        duration_minutes: number;
        polyline: string | null;
        route_points: Array<{ lat: number; lng: number }>;
        source: string;
      }>("/routes/calculate", { method: "POST", body: JSON.stringify({ origin, destination }) }),
  },

  trips: {
    list: (params: Record<string, string | number | undefined> = {}) => {
      const qs = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== "") qs.set(k, String(v));
      });
      const q = qs.toString();
      return request<ApiTrip[]>(`/trips${q ? `?${q}` : ""}`);
    },
    get: (id: string) => request<ApiTrip>(`/trips/${id}`),
    create: (body: any) => request<ApiTrip>("/trips", { method: "POST", body: JSON.stringify(body) }),
    updateStatus: (id: string, status: string) =>
      request<{ ok: boolean; status: string }>(`/trips/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
  },

  bookings: {
    list: () => request<ApiBooking[]>("/bookings"),
    active: () => request<ApiBooking | null>("/bookings/active"),
    create: (body: {
      trip_id: string;
      seats_requested: number;
      pickup_location?: string;
      pickup_coords?: { lat: number; lng: number };
      drop_location?: string;
      drop_coords?: { lat: number; lng: number };
    }) => request<ApiBooking>("/bookings", { method: "POST", body: JSON.stringify(body) }),
    approve: (id: string) => request<ApiBooking>(`/bookings/${id}/approve`, { method: "PATCH" }),
    reject: (id: string) => request<ApiBooking>(`/bookings/${id}/reject`, { method: "PATCH" }),
    cancel: (id: string) => request<ApiBooking>(`/bookings/${id}/cancel`, { method: "PATCH" }),
  },

  payments: {
    create: (body: { booking_id: string; method: string; amount?: number }) =>
      request<{ ok: boolean; payment: any; booking: ApiBooking }>("/payments/create", {
        method: "POST",
        body: JSON.stringify(body),
      }),
    list: () => request<any[]>("/payments"),
  },

  ecoStats: () =>
    request<{
      total_km_shared: number;
      total_co2_saved_kg: number;
      total_trips_completed: number;
      active_users: number;
      active_trips: number;
      active_drivers: number;
    }>("/eco-stats"),

  captain: {
    apply: (documents: Array<{ label: string; fileName: string }>) =>
      request<{ ok: boolean; captain_application: any }>("/captain/apply", {
        method: "POST",
        body: JSON.stringify({ documents }),
      }),
  },

  notifications: () =>
    request<Array<{ id: string; title: string; desc: string; time: string; unread: boolean }>>("/notifications"),

  support: {
    chat: (messages: Array<{ role: "user" | "assistant"; content: string }>, lang = "en") =>
      request<{
        reply: string;
        intent: "chat" | "navigate" | "search_rides" | "book_ride" | "post_ride";
        page:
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
          | "support"
          | null;
        search: { from: string; to: string; date: string; vehicleType: string };
        request_id: string;
      }>("/support/chat", {
        method: "POST",
        body: JSON.stringify({ messages, lang }),
      }),
    sendMessage: (message: string, email?: string) =>
      request<{ ok: boolean; id: string }>("/support/message", {
        method: "POST",
        body: JSON.stringify({ message, email }),
      }),
  },

  admin: {
    overview: () =>
      request<{
        total_users: number;
        total_drivers: number;
        total_passengers: number;
        total_admins: number;
        blocked_users: number;
        pending_captains: number;
        total_trips: number;
        open_trips: number;
        total_bookings: number;
        total_revenue: number;
        captured_payments: number;
        total_co2_saved_kg: number;
      }>("/admin/overview"),
    users: (role?: string) => request<Array<ApiUser & { blocked_at?: string | null }>>(`/admin/users${role ? `?role=${role}` : ""}`),
    toggleBlockUser: (id: string, block?: boolean) =>
      request<{ ok: boolean; blocked_at: string | null }>(`/admin/users/${id}/block`, {
        method: "PATCH",
        body: JSON.stringify({ block }),
      }),
    toggleVerifyUser: (id: string, verified?: boolean) =>
      request<{ ok: boolean; govt_id_verified: boolean }>(`/admin/users/${id}/verify`, {
        method: "PATCH",
        body: JSON.stringify({ verified }),
      }),
    decideCaptain: (id: string, decision: "approved" | "rejected") =>
      request<{ ok: boolean; user: ApiUser }>(`/admin/users/${id}/captain`, {
        method: "PATCH",
        body: JSON.stringify({ decision }),
      }),
    trips: () => request<ApiTrip[]>("/admin/trips"),
    bookings: () => request<ApiBooking[]>("/admin/bookings"),
    payments: () => request<any[]>("/admin/payments"),
    auditLogs: () => request<any[]>("/admin/audit-logs"),
  },
};
