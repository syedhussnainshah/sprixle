import { supabaseAdmin } from "@/lib/supabase/client";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const supabase = supabaseAdmin;

    // Check if user exists in auth.users
    const {
      data: { users },
      error,
    } = await supabase.auth.admin.listUsers();

    if (error) {
      console.error("Error checking email existence:", error);
      return NextResponse.json(
        { error: "Failed to check email existence" },
        { status: 500 }
      );
    }

    const emailExists = users.some((user) => user.email === email);

    return NextResponse.json({
      exists: emailExists,
      message: emailExists
        ? "This email is already in use. Please use a different email address to sign up."
        : "Email is available",
    });
  } catch (error) {
    console.error("Error in check-email API:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
