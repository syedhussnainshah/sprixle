import { createClient } from "@/utils/supabase/client";

export type UserRole = "client" | "therapist" | "admin";

export interface UserProfile {
  email: string;
  full_name: string;
  id: string;
  user_id: string;
  role: UserRole;
  is_used_otp: boolean;
  twofa_enable: boolean;
  birthdate: string;
  created_at: string;
  updated_at: string;
}

/**
 * Get the current user's profile from Supabase
 */
export async function getUserProfile(): Promise<UserProfile | null> {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile, error } = await supabase
    .from("user_profiles")
    .select("*")
    .eq("user_id", user.id)
    .single();

  if (error || !profile) return null;
  return profile;
}

/**
 * Check if the current user has a specific role
 */
export async function hasRole(role: UserRole): Promise<boolean> {
  const profile = await getUserProfile();
  return profile?.role === role;
}

/**
 * Get the current user's role
 */
export async function getUserRole(): Promise<UserRole | null> {
  const profile = await getUserProfile();
  return profile?.role || null;
}

/**
 * Check if the current user can access a specific route
 */
export async function canAccessRoute(route: string): Promise<boolean> {
  const role = await getUserRole();
  if (!role) return false;

  const roleRoutes = {
    client: ["/client"],
    therapist: ["/therapist"],
    admin: ["/admin"],
  };

  const allowedPrefixes = roleRoutes[role];
  return allowedPrefixes.some((prefix) => route.startsWith(prefix));
}

/**
 * Get the dashboard URL for a specific role
 */
export function getDashboardUrl(role: UserRole): string {
  const dashboardUrls = {
    client: "/client/dashboard",
    therapist: "/therapist/dashboard",
    admin: "/admin/dashboard",
  };
  return dashboardUrls[role];
}
