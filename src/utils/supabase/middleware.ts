import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Define public routes (accessible without authentication)
const PUBLIC_ROUTES = [
  "/",
  "/login",
  "/signup",
  "/price",
  "/api/auth/confirm",
  "/auth/error",
  "/api/send-parental-consent",
  "/consent-pending",
  "/consent/verify",
  "/api/consent-verify",
  "/api/send-2fa",
  "/2fa",
  "/api/verify-2fa",
  "/auth/reset-password",
  "/auth/update-password",
  "/api/analyze-journal",
  "/api/store-analyze-journal",
  "/api/check-email",
  "/api/daily-journaling-prompt",
  "/api/sprixle-companion-chat",
  "/api/sprixle-companion-chat-ai",
  "/api/plans",
  "/api/checkout",
  "/api/webhook",
  "/api/webhooks/stripe",
  "/api/subscription",
  "/api/billing-history",
  "/api/subscription/cancel",
  "/api/referrals/generate",
  "/api/referrals/capture",
  "/api/referrals/track-click",
];

// Define role-based route mappings
const ROLE_ROUTES = {
  client: {
    allowedPrefixes: ["/client"],
    dashboard: "/client/dashboard",
  },
  therapist: {
    allowedPrefixes: ["/therapist"],
    dashboard: "/therapist/dashboard",
  },
  admin: {
    allowedPrefixes: ["/admin"],
    dashboard: "/admin/dashboard",
  },
} as const;

type UserRole = keyof typeof ROLE_ROUTES;

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // Do not run code between createServerClient and
  // supabase.auth.getUser(). A simple mistake could make it very hard to debug
  // issues with users being randomly logged out.

  // IMPORTANT: DO NOT REMOVE auth.getUser()

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const pathname = request.nextUrl.pathname;

  const isPublicRoute = PUBLIC_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(route + "/")
  );

  // 1. when user is not authenticated and accessing any public route
  // Allow access to public routes
  if (!user && isPublicRoute) {
    console.log("✓ user is not authenticated and accessing a public route");
    return supabaseResponse;
  }

  // 2. when user is not authenticated and accessing a protected route
  // Block unauthenticated access to protected routes and redirect to login
  if (!user && !isPublicRoute) {
    console.log("✓ user is not authenticated and accessing a protected route");
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  // 3. when user is authenticated and accessing a public auth(login/signup) routes
  // Redirect logged-in users away from login/signup (Auth Pages)
  if (user && ["/login", "/signup"].includes(pathname)) {
    console.log(
      "✓ user is authenticated and accessing a public auth(login/signup) routes"
    );
    const url = request.nextUrl.clone();
    url.pathname = "/";
    return NextResponse.redirect(url);
  }

  // 4. when user is authenticated and accessing a protected route
  // Allow access to protected routes
  if (user && !isPublicRoute) {
    const { data: profile, error: profileError } = await supabase
      .from("user_profiles")
      .select("role, is_used_otp, twofa_enable")
      .eq("user_id", user?.id)
      .single();

    if (profileError) {
      const url = request.nextUrl.clone();
      url.pathname = "/auth/error?message=Profile not found.";
      return NextResponse.redirect(url);
    }

    if (profile?.twofa_enable && !profile.is_used_otp) {
      await supabase.auth.signOut();
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      return NextResponse.redirect(url);
    }

    // Role-based route protection
    if (profile?.role) {
      const userRole = profile.role as UserRole;
      const roleConfig = ROLE_ROUTES[userRole];

      if (roleConfig) {
        const isAllowedRoute = roleConfig.allowedPrefixes.some((prefix) =>
          pathname.startsWith(prefix)
        );

        // --- Intake enforcement for client role ---
        if (userRole === "client" && pathname.startsWith("/client")) {
          if (pathname !== "/client/intake") {
            const { data: intake } = await supabase
              .from("client_intake")
              .select("id")
              .eq("user_id", user.id)
              .single();
            if (!intake) {
              const url = request.nextUrl.clone();
              url.pathname = "/client/intake";
              return NextResponse.redirect(url);
            }
          }
        }
        // --- End intake enforcement ---

        // --- Intake enforcement for therapist role ---
        if (userRole === "therapist" && pathname.startsWith("/therapist")) {
          if (pathname !== "/therapist/intake") {
            const { data: intake } = await supabase
              .from("therapist_intake")
              .select("*")
              .eq("user_id", user.id)
              .single();
            if (!intake) {
              const url = request.nextUrl.clone();
              url.pathname = "/therapist/intake";
              return NextResponse.redirect(url);
            }
          }
        }
        // --- End intake enforcement ---

        // If user is trying to access a route not allowed for their role
        if (!isAllowedRoute) {
          const url = request.nextUrl.clone();
          url.pathname = roleConfig.dashboard;
          return NextResponse.redirect(url);
        }
      } else {
        // Unknown role - redirect to login
        const url = request.nextUrl.clone();
        url.pathname = "/login";
        return NextResponse.redirect(url);
      }
    }
  }

  // 5. when user is authenticated and accessing a public route (including home page)
  // Allow access to public routes (including home page for everyone)
  console.log(
    "✓ user is authenticated and accessing a public route (including home page)"
  );

  return supabaseResponse;
}
