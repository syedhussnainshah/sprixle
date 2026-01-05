import { useAuth } from "@/contexts/AuthContext";

/**
 * @deprecated Use useAuth from AuthContext instead for better performance
 */
export function useCurrentUser() {
  console.warn("useCurrentUser is deprecated. Use useAuth from AuthContext instead.");
  return useAuth();
}
