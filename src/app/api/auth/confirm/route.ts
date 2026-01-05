import { type EmailOtpType } from "@supabase/supabase-js";
import { type NextRequest } from "next/server";

import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const token_hash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const next = searchParams.get("next") ?? "/login";
  const supabase = await createClient();

  if (token_hash && type == "email") {
    const { data, error } = await supabase.auth.verifyOtp({
      type,
      token_hash,
    });
    console.log("Data from verifyOtp:", data);

    if (!error) {
      const { user } = data;
      const userId = user?.id;
      const { email, full_name, role, birthdate, age, parent_email } =
        user?.user_metadata || {};
      console.log(parent_email);
      const { error: profileError } = await supabase
        .from("user_profiles")
        .insert({
          user_id: userId,
          email: email,
          full_name: full_name,
          birthdate: birthdate,
          role: role,
        });

      if (profileError) {
        if (profileError.message.includes("duplicate key")) {
          await supabase.auth.signOut();
          redirect(
            "/auth/error?message=Email already exists. Please log in instead."
          );
        } else {
          await supabase.auth.signOut();
          redirect(
            `/auth/error?message=Failed to create profile: " + ${profileError.message}`
          );
        }
      }

      if (role === "client" && age >= 13 && age < 18) {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_BASE_URL}/api/send-parental-consent`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              user_id: userId,
              parent_contact: parent_email,
              method: "email",
            }),
          }
        );

        if (!response.ok) {
          await supabase.auth.signOut();
          redirect(
            `/auth/error?message=Failed to send parental consent email.`
          );
        }
        await supabase.auth.signOut();
        redirect("/consent-pending");
      }
      // redirect user to specified redirect URL or root of app
      await supabase.auth.signOut();
      redirect(next);
    }
  }

  if (token_hash && type === "recovery") {
    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash,
    });
    if (!error) {
      // redirect user to specified redirect URL or root of app
      redirect("/auth/update-password#token_hash=" + token_hash);
    }
  }
  // redirect the user to an error page with some instructions
  redirect("/auth/error?message=Invalid%20or%20expired%20token");
}
