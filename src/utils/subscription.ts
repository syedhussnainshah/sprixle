// src/utils/subscription.ts
"use client";

import { createClient } from "@/utils/supabase/client";

// Get user's active subscription
export async function getUserActiveSubscription(userId: string) {
  const supabase = createClient();
  
  try {
    // Get user profile first to check current_subscription_id
    const { data: userProfile, error: profileError } = await supabase
      .from("user_profiles")
      .select(`
        current_subscription_id,
        stripe_customer_id,
        subscription_status,
        current_plan_type
      `)
      .eq("user_id", userId)
      .single();
      
    if (profileError) {
      console.error("Error fetching user profile:", profileError);
      return null;
    }
    
    // If user has a current_subscription_id, get that subscription
    if (userProfile?.current_subscription_id) {
      const { data: subscription, error: subscriptionError } = await supabase
        .from("subscriptions")
        .select(`
          *,
          plan:plans(*)
        `)
        .eq("id", userProfile.current_subscription_id)
        .eq("status", "active")
        .single();
        
      if (!subscriptionError && subscription) {
        return {
          ...subscription,
          user_profile: userProfile
        };
      }
    }
    
    // Fallback: Get the most recent active subscription
    const { data: latestSubscription, error: latestError } = await supabase
      .from("subscriptions")
      .select(`
        *,
        plan:plans(*)
      `)
      .eq("user_id", userId)
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .limit(1)
      .single();
      
    if (!latestError && latestSubscription) {
      return {
        ...latestSubscription,
        user_profile: userProfile
      };
    }
    
    // If no active subscription, check for any subscription
    const { data: anySubscription, error: anyError } = await supabase
      .from("subscriptions")
      .select(`
        *,
        plan:plans(*)
      `)
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(1)
      .single();
      
    if (!anyError && anySubscription) {
      return {
        ...anySubscription,
        user_profile: userProfile
      };
    }
    
    return null;
    
  } catch (error) {
    console.error("Error fetching subscription:", error);
    return null;
  }
}

// Get user's current plan (with fallback logic)
export async function getUserPlan(userId: string) {
  const subscription = await getUserActiveSubscription(userId);
  
  if (!subscription) {
    return {
      plan: "free",
      subscription: null,
      isActive: false
    };
  }
  
  const planName = subscription.plan?.name?.toLowerCase() || "free";
  const isActive = subscription.status === "active" || 
                   subscription.status === "trialing" || 
                   subscription.status === "past_due";
  
  return {
    plan: planName,
    subscription: subscription,
    isActive: isActive
  };
}

// Check plan access
export function checkPlanAccess(userPlan: string, requiredPlan: string): boolean {
  const planHierarchy = {
    'free': 0,
    'basic': 1,
    'pro': 2,
    'professional': 2, // Alias for pro
    'premium': 3,
    'enterprise': 4
  };

  const userPlanLevel = planHierarchy[userPlan.toLowerCase() as keyof typeof planHierarchy] || 0;
  const requiredPlanLevel = planHierarchy[requiredPlan.toLowerCase() as keyof typeof planHierarchy] || 0;

  return userPlanLevel >= requiredPlanLevel;
}

// Get all plans available for upgrade
export async function getAvailablePlans(role: 'client' | 'therapist' = 'therapist') {
  const supabase = createClient();
  
  const { data: plans, error } = await supabase
    .from("plans")
    .select("*")
    .eq("active", true)
    .eq("role", role)
    .order("amount");
    
  if (error) {
    console.error("Error fetching plans:", error);
    return [];
  }
  
  return plans || [];
}

// Update user's subscription in user_profiles
export async function updateUserSubscription(
  userId: string, 
  subscriptionId: number, 
  planType: string,
  status: string = 'active'
) {
  const supabase = createClient();
  
  const { error } = await supabase
    .from("user_profiles")
    .update({
      current_subscription_id: subscriptionId,
      current_plan_type: planType,
      subscription_status: status
    })
    .eq("user_id", userId);
    
  if (error) {
    console.error("Error updating user subscription:", error);
    return false;
  }
  
  return true;
}