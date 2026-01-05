"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import DashboardLayout from "@/components/layout/DashboardLayout";
import ClientDashboardContent from "@/components/client/ClientDashboardContent";
import { useAuth } from "@/contexts/AuthContext";
import { AuthProvider } from "@/contexts/AuthContext";

export default function ClientDashboardPage() {
  return (
    <AuthProvider>
      <ClientDashboardPageInner />
    </AuthProvider>
  );
}

function ClientDashboardPageInner() {
  const [checkingIntake, setCheckingIntake] = useState(true);
  const router = useRouter();
  const supabase = createClient();

  const { user, loading: userLoading, initialized } = useAuth();

  // Check intake status only once when user is available
  useEffect(() => {
    const checkIntakeStatus = async () => {
      if (!user || !initialized) return;

      console.log("Checking intake status for user:", user.id);
      setCheckingIntake(true);
      try {
        const { data: intake } = await supabase
          .from("client_intake")
          .select("*")
          .eq("user_id", user.id)
          .maybeSingle();

        if (!intake) {
          router.push("/client/intake");
          return;
        }
      } catch (error) {
        console.error("Error checking intake:", error);
      } finally {
        setCheckingIntake(false);
      }
    };

    checkIntakeStatus();
  }, [user, initialized, supabase, router]);

  if (userLoading || checkingIntake) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <span className="text-gray-600">Loading dashboard...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    router.push("/login");
    return null;
  }

  return (
    <DashboardLayout>
      <ClientDashboardContent />
    </DashboardLayout>
  );
}
