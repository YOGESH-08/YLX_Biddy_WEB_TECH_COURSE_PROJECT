import { apiFetch } from "@/lib/api";

export interface AdminUserDto {
  _id: string;
  name: string;
  email: string;
  regNo?: string;
  roomNo?: string;
  block?: string;
  phone?: string;
  campus?: string;
  role: "user" | "admin";
  warnings: number;
  isBanned: boolean;
  upiId?: string;
  showUpiId?: boolean;
  createdAt?: string;
}

export const adminService = {
  getUsers: () => apiFetch<AdminUserDto[]>("/admin/users"),
  warnUser: (userId: string) =>
    apiFetch<{ message: string }>(`/admin/warn/${userId}`, {
      method: "PUT",
    }),
  banUser: (userId: string) =>
    apiFetch<{ message: string }>(`/admin/ban/${userId}`, {
      method: "PUT",
    }),
  unbanUser: (userId: string) =>
    apiFetch<{ message: string }>(`/admin/unban/${userId}`, {
      method: "PUT",
    }),
};
