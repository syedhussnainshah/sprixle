// app/api/subscription/route.ts
import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json(
        { error: "User ID is required" },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const { data: userProfileData } = await supabase
      .from("user_profiles")
      .select("stripe_customer_id, user_id")
      .eq("user_id", userId)
      .single();

    if (!userProfileData || !userProfileData.stripe_customer_id) {
      return NextResponse.json(
        { error: "User profile not found or missing Stripe customer ID" },
        { status: 404 }
      );
    }

    // Get user's active subscription by querying the metadata field
 const { data: subscription, error } = await supabase
  .from("subscriptions")
  .select(`
    *,
    plan:plans(*)
  `)
  .eq("stripe_customer_id", userProfileData.stripe_customer_id)
  .eq("status", "active")
  .order("created_at", { ascending: false }) // latest first
  .limit(1)
  .maybeSingle(); // avoids error if no row exists

    console.log("Fetched subscription:", subscription);

    if (error && error.code !== "PGRST116") {
      // PGRST116 = no rows returned
      console.error("Database error:", error);
      return NextResponse.json({ error: "Database error" }, { status: 500 });
    }

    return NextResponse.json(subscription);
  } catch (error) {
    console.error("Error fetching subscription:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
