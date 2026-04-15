import { apiFetch } from "@/lib/api";
import type { UserProfile } from "@/store/useStore";

export interface UserProfileDto {
  _id: string;
  name: string;
  email: string;
  regNo?: string;
  roomNo?: string;
  block?: string;
  phone?: string;
  campus?: string;
  upiId?: string;
  showUpiId?: boolean;
  likedProducts?: Array<{ _id: string } | string>;
}

export const userService = {
  getProfile: () => apiFetch<UserProfileDto>("/user/profile"),
  updateProfile: (profile: Partial<UserProfile>) =>
    apiFetch<UserProfileDto>("/user/profile", {
      method: "PUT",
      body: JSON.stringify(profile),
    }),
  toggleLike: (productId: string) =>
    apiFetch<{ liked: boolean; likedProducts: string[] }>(`/user/like`, {
      method: "POST",
      body: JSON.stringify({ productId }),
    }),
};
