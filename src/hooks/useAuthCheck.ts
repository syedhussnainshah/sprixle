import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { checkAuthAndIntake } from "@/utils/helper";

export const useAuthCheck = () => {
  const router = useRouter();
  const { loading: authLoading, initialized } = useAuth();
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const checkAuthentication = async () => {
      if (!initialized || authLoading) return;

      try {
        const result = await checkAuthAndIntake();
        if (result.shouldRedirect) {
          router.push(result.shouldRedirect);
        }
      } catch (error) {
        console.error("Auth check failed:", error);
        setAuthError("Authentication failed");
      }
    };

    checkAuthentication();
  }, [router, initialized, authLoading]);

  return { authError };
};
