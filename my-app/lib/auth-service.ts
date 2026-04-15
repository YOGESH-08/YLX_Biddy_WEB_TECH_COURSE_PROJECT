import { apiFetch, API_BASE_URL } from "@/lib/api";

export interface AuthPayload {
  name?: string;
  email: string;
  password: string;
  phone?: string;
  roomNo?: string;
  block?: string;
  campus?: string;
  upiId?: string;
  showUpiId?: boolean;
}

export interface AuthUser {
  _id: string;
  name: string;
  email: string;
  role: string;
  regNo?: string;
  roomNo?: string;
  block?: string;
  phone?: string;
  campus?: string;
  upiId?: string;
  showUpiId?: boolean;
  likedProducts?: string[];
}

export const authService = {
  register: async (userData: AuthPayload) =>
    apiFetch<AuthUser>("/auth/register", {
      method: "POST",
      body: JSON.stringify(userData),
    }),
  login: async (userData: Pick<AuthPayload, "email" | "password">) =>
    apiFetch<AuthUser>("/auth/login", {
      method: "POST",
      body: JSON.stringify(userData),
    }),
  logout: async () =>
    apiFetch("/auth/logout?noredirect=true", {
      method: "GET",
    }),
  getCurrentUser: async () =>
    apiFetch<AuthUser>("/auth/current_user", {
      method: "GET",
    }),
  getGoogleAuthUrl: () => `${API_BASE_URL}/auth/google`,
};
