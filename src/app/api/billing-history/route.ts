// app/api/billing-history/route.ts
import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server"; // Use your existing server client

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

    // Use your existing server client instead of createRouteHandlerClient
    const supabase = await createClient();
    
    // Get user's billing history
    const { data: billingHistory, error } = await supabase
      .from("billing_history")
      .select(`
        *,
        subscription:subscriptions(
          plan:plans(*)
        )
      `)
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) {
      console.error("Database error:", error);
      return NextResponse.json(
        { error: "Database error" },
        { status: 500 }
      );
    }

    return NextResponse.json(billingHistory || []);
  } catch (error) {
    console.error("Error fetching billing history:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}