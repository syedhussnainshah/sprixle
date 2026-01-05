// app/dashboard/subscription/page.tsx
"use client";
import React, { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useAuth } from "@/contexts/AuthContext"; // Use your existing auth context
// import { createClient } from "@/utils/supabase/client"; // Use your existing client

interface Subscription {
  id: number;
  status: string;
  amount: number;
  current_period_start: string;
  current_period_end: string;
  plan?: {
    name: string;
  };
}

interface BillingHistory {
  id: number;
  amount: number;
  currency: string;
  status: string;
  created_at: string;
  description: string;
  subscription?: {
    plan?: {
      name: string;
    };
  };
}

const SubscriptionDashboard = () => {
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [billingHistory, setBillingHistory] = useState<BillingHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Use your existing auth context
  const { user, loading: authLoading } = useAuth();
  // const supabase = createClient();

  const loadSubscriptionData = useCallback(async () => {
    if (!user?.id) return;

    try {
      setLoading(true);

      // Load subscription data
      const [userSub, billingHist] = await Promise.all([
        getUserSubscription(user.id),
        getBillingHistory(user.id),
      ]);

      setSubscription(userSub);
      setBillingHistory(billingHist);
    } catch (error) {
      console.error("Error loading subscription data:", error);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    // Wait for auth to load
    if (authLoading) return;

    // Check if user is authenticated
    if (!user) {
      router.push("/login");
      return;
    }

    // Load subscription data once user is confirmed
    loadSubscriptionData();
  }, [user, authLoading, router, loadSubscriptionData]);

  // Client-side functions to fetch data
  const getUserSubscription = async (userId: string) => {
    try {
      console.log("Fetching subscription for user:", userId);
      const response = await fetch(`/api/subscription?userId=${userId}`);

      if (!response.ok) {
        throw new Error(`Failed to fetch subscription: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Error fetching subscription:", error);
      return null;
    }
  };

  const getBillingHistory = async (userId: string) => {
    try {
      const response = await fetch(`/api/billing-history?userId=${userId}`);

      if (!response.ok) {
        throw new Error(
          `Failed to fetch billing history: ${response.statusText}`
        );
      }

      const data = await response.json();
      return data || [];
    } catch (error) {
      console.error("Error fetching billing history:", error);
      return [];
    }
  };

  const handleCancelSubscription = async () => {
    if (
      !subscription ||
      !user?.id ||
      !confirm("Are you sure you want to cancel your subscription?")
    ) {
      return;
    }

    try {
      const response = await fetch("/api/subscription/cancel", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: user.id,
          subscriptionId: subscription.id,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to cancel subscription");
      }

      const result = await response.json();

      if (result.success) {
        alert("Subscription cancelled successfully");
        // Refresh subscription data
        loadSubscriptionData();
      } else {
        alert("Failed to cancel subscription: " + result.error);
      }
    } catch (error) {
      console.error("Error cancelling subscription:", error);
      alert("An error occurred while cancelling your subscription");
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "active":
        return "bg-[#29BE66] text-white";
      case "canceled":
      case "cancelled":
        return "bg-[#EF4444] text-white";
      case "past_due":
        return "bg-[#F59E0B] text-white";
      default:
        return "bg-gray-200 text-gray-700";
    }
  };

  // Show loading while auth is loading or data is loading
  if (authLoading || loading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        </div>
      </DashboardLayout>
    );
  }

  // If no user after auth loading is complete, don't render anything
  // (user will be redirected to login)
  if (!user) {
    return null;
  }

  // Rest of your existing component code remains the same...
  return (
    <DashboardLayout>
      <div className="mt-[25px] px-6 md:px-8 w-full flex flex-col items-center overflow-hidden">
        <div className="flex items-start justify-between w-full gap-4 flex-wrap md:flex-nowrap mb-6 sm:mb-8">
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#273445] font-['Inter']">
              Subscription
            </h1>
          </div>
        </div>

        {subscription ? (
          <>
            <div className="bg-white border-[#D9D9D9] border-[0.88px] rounded-[10px] p-6 md:p-8 w-full">
              <div className="flex items-center justify-between mb-2">
                <h2 className="font-['Inter'] font-bold text-[30px] tracking-[-0.02em] text-[#273445]">
                  Current Plan:{" "}
                  <span className="text-[#7591B0]">
                    {subscription.plan?.name || "Professional"}
                  </span>
                </h2>
                <div className="flex justify-center items-center gap-[19px]">
                  <span
                    className={`inline-flex items-center justify-center gap-[6px] font-['Inter'] font-medium text-[12px] tracking-[-0.04em] leading-[20px] px-[10px] py-[2px] rounded-full ${getStatusColor(
                      subscription.status
                    )}`}>
                    {subscription.status.charAt(0).toUpperCase() +
                      subscription.status.slice(1)}
                  </span>
                </div>
              </div>

              <p className="font-['Inter'] font-medium text-[16px] leading-[1.5] tracking-[-0.05em] text-[#626784]">
                Your current subscription plan
              </p>

              <div className="flex flex-col sm:flex-row justify-between mb-0 mt-8 gap-6">
                <div>
                  <p className="font-['Inter'] font-semibold text-[16px] tracking-[-0.04em] text-[#626784]">
                    Monthly Price
                  </p>
                  <p className="font-['Inter'] font-bold text-[31.02px] tracking-[-0.04em] text-[#273445] mt-1">
                    ${subscription.amount?.toFixed(2) || "0.00"}
                  </p>
                </div>
                <div>
                  <p className="font-['Inter'] font-semibold text-[16px] tracking-[-0.04em] text-[#626784]">
                    Start Date
                  </p>
                  <p className="font-['Inter'] font-bold text-[31.02px] tracking-[-0.04em] text-[#273445] mt-1">
                    {formatDate(subscription.current_period_start)}
                  </p>
                </div>
                <div>
                  <p className="font-['Inter'] font-semibold text-[16px] tracking-[-0.04em] text-[#626784]">
                    Next Billing Date
                  </p>
                  <p className="font-['Inter'] font-bold text-[31.02px] tracking-[-0.04em] text-[#273445] mt-1">
                    {formatDate(subscription.current_period_end)}
                  </p>
                </div>
              </div>
            </div>

            <div className="w-full mx-auto mt-[20px] bg-white border-[#D9D9D9] border-[0.88px] rounded-[10px] p-6 md:p-8">
              <div className="mb-6">
                <h2 className="font-['Inter'] font-bold text-[30px] tracking-[-0.02em] text-[#273445]">
                  Billing History
                </h2>
                <p className="font-['Inter'] font-medium text-[16px] tracking-[-0.05em] text-[#626784] mt-2">
                  Your recent transactions
                </p>
              </div>

              {billingHistory.length > 0 ? (
                <>
                  {/* Desktop Table View */}
                  <div className="hidden md:block overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-200">
                          <th className="text-left py-4 px-2 font-['Inter'] font-semibold text-[16px] text-[#273445] w-[15%]">
                            Plan
                          </th>
                          <th className="text-left py-4 px-2 font-['Inter'] font-semibold text-[16px] text-[#273445] w-[12%]">
                            Status
                          </th>
                          <th className="text-left py-4 px-2 font-['Inter'] font-semibold text-[16px] text-[#273445] w-[15%]">
                            Date
                          </th>
                          <th className="text-left py-4 px-2 font-['Inter'] font-semibold text-[16px] text-[#273445] w-[38%]">
                            Description
                          </th>
                          <th className="text-right py-4 px-2 font-['Inter'] font-semibold text-[16px] text-[#273445] w-[20%]">
                            Amount
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {billingHistory.map((item) => (
                          <tr
                            key={item.id}
                            className="border-b border-gray-100 last:border-b-0">
                            <td className="py-4 px-2">
                              <span className="font-['Inter'] font-medium text-[16px] text-[#273445]">
                                {item.subscription?.plan?.name || "Professional"}
                              </span>
                            </td>
                            <td className="py-4 px-2">
                              <span
                                className="font-['Inter'] font-medium text-[16px]"
                                style={{
                                  color:
                                    item.status === "failed" ||
                                    item.status === "cancel" ||
                                    item.status === "canceled" ||
                                    item.status === "cancelled"
                                      ? "#EF4444"
                                      : item.status === "paid"
                                      ? "#29BE66"
                                      : "#273445",
                                }}>
                                {item.status.charAt(0).toUpperCase() +
                                  item.status.slice(1)}
                              </span>
                            </td>
                            <td className="py-4 px-2">
                              <span className="font-['Inter'] font-medium text-[16px] text-[#273445]">
                                {formatDate(item.created_at)}
                              </span>
                            </td>
                            <td className="py-4 px-2">
                              <span className="font-['Inter'] font-medium text-[16px] text-[#273445]">
                                {item.description || "Payment"}
                              </span>
                            </td>
                            <td className="py-4 px-2 text-right">
                              <span className="font-['Inter'] font-medium text-[16px] text-[#273445]">
                                ${item.amount.toFixed(2)}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile Card View */}
                  <div className="md:hidden flex flex-col gap-4">
                    {billingHistory.map((item) => (
                      <div
                        key={item.id}
                        className="border border-gray-200 rounded-lg p-4 space-y-2">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <p className="font-['Inter'] font-semibold text-[14px] text-[#626784] mb-1">
                              Plan
                            </p>
                            <p className="font-['Inter'] font-medium text-[16px] text-[#273445]">
                              {item.subscription?.plan?.name || "Professional"}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-['Inter'] font-semibold text-[14px] text-[#626784] mb-1">
                              Amount
                            </p>
                            <p className="font-['Inter'] font-medium text-[16px] text-[#273445]">
                              ${item.amount.toFixed(2)}
                            </p>
                          </div>
                        </div>
                        <div>
                          <p className="font-['Inter'] font-semibold text-[14px] text-[#626784] mb-1">
                            Status
                          </p>
                          <p
                            className="font-['Inter'] font-medium text-[16px]"
                            style={{
                              color:
                                item.status === "failed" ||
                                item.status === "cancel" ||
                                item.status === "canceled" ||
                                item.status === "cancelled"
                                  ? "#EF4444"
                                  : item.status === "paid"
                                  ? "#29BE66"
                                  : "#273445",
                            }}>
                            {item.status.charAt(0).toUpperCase() +
                              item.status.slice(1)}
                          </p>
                        </div>
                        <div>
                          <p className="font-['Inter'] font-semibold text-[14px] text-[#626784] mb-1">
                            Date
                          </p>
                          <p className="font-['Inter'] font-medium text-[16px] text-[#273445]">
                            {formatDate(item.created_at)}
                          </p>
                        </div>
                        <div>
                          <p className="font-['Inter'] font-semibold text-[14px] text-[#626784] mb-1">
                            Description
                          </p>
                          <p className="font-['Inter'] font-medium text-[16px] text-[#273445]">
                            {item.description || "Payment"}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-500">No billing history available.</p>
                </div>
              )}
            </div>

            {subscription.status === "active" && (
              <div>
                <button
                  className="text-[20px] font-[600] text-[#EF4444] underline mt-[26px] mb-5"
                  onClick={handleCancelSubscription}>
                  Cancel Subscription
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="bg-white border border-[#D9D9D9] rounded-lg p-8 shadow-sm w-full text-center">
            <h2 className="text-2xl font-bold text-gray-700 mb-4">
              No Active Subscription
            </h2>
            <p className="text-gray-600 mb-6">
              You don&apos;t have an active subscription.
            </p>
            <button
              onClick={() => router.push("/plans")}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition">
              Browse Plans
            </button>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default SubscriptionDashboard;
