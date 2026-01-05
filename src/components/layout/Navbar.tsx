"use client";
import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";

interface NavItem {
  label: string;
  href?: string;
  hasDropdown?: boolean;
}

const navItems: NavItem[] = [
  { label: "About Us", hasDropdown: true },
  { label: "Services", hasDropdown: true },
  { label: "Pricing", href: "/price" },
  { label: "How It Works", hasDropdown: true },
];

const DropdownIcon = () => (
  <svg
    className="w-3 h-3 ml-1"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M19 9l-7 7-7-7"
    />
  </svg>
);

export function Navbar() {
  const supabase = createClient();
  const router = useRouter();
  const pathname = usePathname();
  const darkNavbarRoutes = [
    "/therapist/dashboard",
    "/admin/dashboard",
    "/",
    // add more dark routes as needed
  ];
  const variant = darkNavbarRoutes.includes(pathname) ? "dark" : "light";
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userName, setUserName] = useState<string | null>(null);
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dashboardRoute, setDashboardRoute] = useState("/client/dsahboard");

  useEffect(() => {
    const checkAuth = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setIsLoggedIn(!!user);
      setUserEmail(user?.email || null);
      setUserName(user?.user_metadata?.full_name || null);
      setDashboardRoute(
        user?.user_metadata?.role === "therapist"
          ? "/therapist/dashboard"
          : "/client/dashboard"
      );
    };

    checkAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setIsLoggedIn(!!session?.user);
      setUserEmail(session?.user?.email || null);
    });

    return () => subscription.unsubscribe();
  }, [supabase.auth]);

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Logout error:", error.message);
      return;
    }

    // Clear local auth-related state
    setIsLoggedIn(false);
    setUserEmail(null);
    setUserName(null);

    // Force a full reload to clear all cached data
    router.push("/");
    setTimeout(() => window.location.reload(), 200);
  };

  return (
    <header
      className={`w-full ${variant === "dark" ? "bg-[#273445]" : "bg-white"}`}>
      <div className="lg:max-w-4/5 mx-auto px-4">
        <nav className="flex items-center justify-between h-16 relative">
          {/* Logo and Navigation */}
          <div className="flex items-center gap-8">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2">
              <div className="h-[42.75px] w-[127.77px] relative">
                {variant === "dark" ? (
                  <Image
                    src="/images/Logo.svg"
                    alt="Sprixle Logo"
                    fill
                    style={{ objectFit: "contain" }}
                    priority
                  />
                ) : (
                  <Image
                    src="/images/Sprixle_Logo.svg"
                    alt="Sprixle Logo"
                    fill
                    style={{ objectFit: "contain" }}
                  />
                )}
              </div>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-8">
              {navItems.map((item) => (
                <div
                  key={item.label}
                  className={`flex items-center cursor-pointer ${
                    variant === "dark" ? "text-[#FFFFFF]" : "text-[#273445]"
                  } transition-colors duration-200`}>
                  {item.href ? (
                    <Link href={item.href}>{item.label}</Link>
                  ) : (
                    <div className="flex items-center">
                      <span>{item.label}</span>
                      {item.hasDropdown && <DropdownIcon />}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Right Side - Desktop Actions and Mobile Toggle */}
          <div className="flex items-center gap-3">
            {/* Desktop Actions */}
            <div className="hidden md:flex gap-3 items-center">
              {isLoggedIn ? (
                <>
                  <span
                    className={`text-sm ${
                      variant === "dark" ? "text-[#FFFFFF]" : "text-[#273445]"
                    } hidden sm:block`}>
                    {userName}
                  </span>
                  <button
                    onClick={handleLogout}
                    className={`px-4 py-2 rounded-lg border border-gray-500 cursor-pointer ${
                      variant === "dark"
                        ? "text-gray-200 hover:bg-[#334155]"
                        : "text-[#273445]"
                    } transition`}>
                    Log out
                  </button>
                  <Link
                    href={dashboardRoute}
                    className="px-4 py-2 rounded-lg bg-[#6B8FBF] text-white hover:bg-[#5A7FB5] transition">
                    Dashboard
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="px-4 py-2 rounded-lg bg-white text-[#273445] hover:bg-gray-100 transition">
                    Sign in
                  </Link>
                  <Link
                    href="/signup"
                    className="px-4 py-2 rounded-lg bg-[#6B8FBF] text-white hover:bg-[#5A7FB5] transition">
                    Sign up
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Menu Toggle */}
            <button
              className="md:hidden text-gray-200 focus:outline-none"
              onClick={() => setMobileMenuOpen(!isMobileMenuOpen)}>
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </nav>
      </div>

      {/* Mobile Navigation */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-[#273445] border-t border-[#334155] px-4 pb-6">
          <div className="flex flex-col items-start gap-4 py-4 pl-2">
            {navItems.map((item) => (
              <div key={item.label} className="text-gray-200 text-left w-full">
                {item.href ? (
                  <Link
                    href={item.href}
                    className="block w-full"
                    onClick={() => setMobileMenuOpen(false)}>
                    {item.label}
                  </Link>
                ) : (
                  <div className="flex items-center justify-between w-full">
                    <span>{item.label}</span>
                    {item.hasDropdown && <DropdownIcon />}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="flex flex-col items-start gap-3 pl-2">
            {isLoggedIn ? (
              <>
                <span className="text-sm text-gray-200">{userEmail}</span>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="w-full px-4 py-2 rounded-lg border border-gray-500 text-gray-200 hover:bg-[#334155] transition text-left">
                  Log out
                </button>
                <Link
                  href={dashboardRoute}
                  className="w-full text-left px-4 py-2 rounded-lg bg-[#6B8FBF] text-white hover:bg-[#5A7FB5] transition"
                  onClick={() => setMobileMenuOpen(false)}>
                  Dashboard
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="w-full text-left px-4 py-2 rounded-lg bg-white text-[#273445] hover:bg-gray-100 transition"
                  onClick={() => setMobileMenuOpen(false)}>
                  Sign in
                </Link>
                <Link
                  href="/signup"
                  className="w-full text-left px-4 py-2 rounded-lg bg-[#6B8FBF] text-white hover:bg-[#5A7FB5] transition"
                  onClick={() => setMobileMenuOpen(false)}>
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
