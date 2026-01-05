// components/PlanGuard.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getUserPlan, checkPlanAccess } from "@/utils/subscription";
import { useAuth } from "@/contexts/AuthContext";

interface PlanGuardProps {
  children: React.ReactNode;
  requiredPlan: string;
  fallback?: React.ReactNode;
  requireActive?: boolean; // Whether subscription must be active
}

export default function PlanGuard({
  children,
  requiredPlan,
  fallback,
  requireActive = true,
}: PlanGuardProps) {
  const [hasAccess, setHasAccess] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [planInfo, setPlanInfo] = useState<{
    plan: string;
    isActive: boolean;
  } | null>(null);
  
  const router = useRouter();
  const { user } = useAuth();

  useEffect(() => {
    const checkAccess = async () => {
      setLoading(true);
      
      try {
        if (!user?.id) {
          setHasAccess(false);
          setLoading(false);
          return;
        }

        // Get user's plan information
        const planData = await getUserPlan(user.id);
        setPlanInfo({
          plan: planData.plan,
          isActive: planData.isActive
        });
        
        // Check if they have the required plan
        const planAccess = checkPlanAccess(planData.plan, requiredPlan);
        
        // Check if subscription needs to be active
        const activeAccess = !requireActive || planData.isActive;
        
        const access = planAccess && activeAccess;
        setHasAccess(access);

        if (!access && !fallback) {
          router.push("/plans/upgrade");
        }
      } catch (error) {
        console.error("Error checking plan access:", error);
        setHasAccess(false);
      } finally {
        setLoading(false);
      }
    };

    if (user?.id) {
      checkAccess();
    } else {
      setLoading(false);
      setHasAccess(false);
    }
  }, [requiredPlan, fallback, router, user, requireActive]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  // Debug info - you can remove this in production
  if (process.env.NODE_ENV === "development" && planInfo) {
    console.log("PlanGuard Debug:", {
      userId: user?.id,
      userPlan: planInfo.plan,
      isActive: planInfo.isActive,
      requiredPlan,
      hasAccess
    });
  }

  if (!hasAccess && fallback) {
    return <>{fallback}</>;
  }

  if (!hasAccess) {
    return (
      <div className="p-8 text-center bg-white rounded-lg shadow">
        <div className="inline-flex items-center justify-center w-16 h-16 mb-4 bg-red-100 rounded-full">
          <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m0 0v2m0-2h2m-2 0H8m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        
        <h2 className="text-xl font-bold text-gray-800 mb-2">
          {!planInfo?.isActive ? "Subscription Inactive" : "Upgrade Required"}
        </h2>
        
        <p className="text-gray-600 mb-6">
          {!planInfo?.isActive 
            ? `Your ${planInfo?.plan} subscription is not active. Please update your payment method.`
            : `You need a ${requiredPlan} plan to access this feature. Your current plan is ${planInfo?.plan}.`
          }
        </p>
        
        <div className="space-x-4">
          <button
            onClick={() => router.push("/plans/upgrade")}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            {!planInfo?.isActive ? "Update Subscription" : "Upgrade Plan"}
          </button>
          
          {!planInfo?.isActive && (
            <button
              onClick={() => router.push("/therapist/billing")}
              className="px-6 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition"
            >
              View Billing
            </button>
          )}
        </div>
      </div>
    );
  }

  return <>{children}</>;
}