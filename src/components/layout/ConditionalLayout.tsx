"use client";

import { usePathname } from "next/navigation";
import { Navbar, Footer } from "@/components";

// Define the routes where navbar and footer should be hidden
const AUTH_ROUTES = [
  "/login",
  "/signup",
  "/auth/reset-password",
  "/auth/update-password",
  "/2fa",
  "/client/",
  "/therapist/",
];

export default function ConditionalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  // Check if current route is an auth route
  const isAuthRoute = AUTH_ROUTES.some((route) => pathname?.startsWith(route));

  return (
    <>
      {!isAuthRoute && <Navbar />}
      {children}
      {!isAuthRoute && <Footer />}
    </>
  );
}
