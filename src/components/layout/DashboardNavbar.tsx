"use client";

import React, { useState, useRef, useMemo, useEffect } from "react";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/components/ui";
import moment from "moment-timezone";

const DashboardNavbar = () => {
  const router = useRouter();
  const pathname = usePathname();
  const { user, intakeForm, signOut: authSignOut } = useAuth();
  const getGreeting = useMemo(() => {
    const hour = moment().hour();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  }, []);
  const displayName: string = useMemo(
    () =>
      typeof intakeForm?.username === "string"
        ? intakeForm.username
        : "Aurora_42",
    [intakeForm]
  );
  const { showToast } = useToast();
  const supabase = createClient();
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [notifications] = useState(0);
  const profileDropdownRef = useRef<HTMLDivElement>(null);

  // const displayName = user?.user_metadata?.full_name || user?.email || "User";
  const userType = user?.user_metadata?.role || "client"; // Default to 'client' if role is undefined
  const userAvatar = "/images/dummy1.png";
  const userInitials = displayName
    .split(" ")
    .map((name: string) => name[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  // Handle logout
  const handleLogout = async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);
    setIsProfileDropdownOpen(false); // Close dropdown immediately
    
    try {
      // Add a small delay to show the loading screen
      await new Promise(resolve => setTimeout(resolve, 500));

      // Clear localStorage items
      localStorage.removeItem("userInfo");
      localStorage.removeItem("2fa_verified");
      localStorage.removeItem("isUnlocked");

      // Sign out from Supabase
      await supabase.auth.signOut();

      // Use auth context signOut if available
      if (authSignOut) {
        await authSignOut();
      }

      // Add another small delay before redirect
      await new Promise(resolve => setTimeout(resolve, 500));

      showToast({
        type: "success",
        title: "Logged Out",
        message: "You have been successfully logged out.",
      });

      // Redirect to login
      router.push("/login");
    } catch (error) {
      console.error("Logout error:", error);
      showToast({
        type: "error",
        title: "Logout Failed",
        message: "There was an error logging out. Please try again.",
      });
    } finally {
      // Keep loading state until navigation completes
      setTimeout(() => {
        setIsLoggingOut(false);
      }, 1000);
    }
  };

  // Handle profile navigation
  const handleProfileClick = () => {
    const profileRoute = `/${userType}/profile`;
    router.push(profileRoute);
    setIsProfileDropdownOpen(false);
  };

  const handleSettingsClick = () => {
    const settingsRoute = `/${userType}/settings`;
    router.push(settingsRoute);
    setIsProfileDropdownOpen(false);
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        profileDropdownRef.current &&
        !profileDropdownRef.current.contains(event.target as Node)
      ) {
        setIsProfileDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    // setIsMobileMenuOpen(false);
  }, [pathname]);

  // Prevent scrolling when loading
  useEffect(() => {
    if (isLoggingOut) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    // Cleanup on unmount
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isLoggingOut]);

  return (
    <>
      {/* Full Screen Loading Overlay */}
      {isLoggingOut && (
        <div className="fixed inset-0 z-[9999] bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center">
          <div className="bg-white rounded-2xl p-8 flex flex-col items-center justify-center min-w-[300px] shadow-2xl">
            {/* Loading Spinner */}
            <div className="relative">
              <div className="w-16 h-16 border-4 border-[#7591B0] border-opacity-20 rounded-full animate-spin">
                <div className="absolute top-0 left-0 w-16 h-16 border-4 border-transparent border-t-[#7591B0] rounded-full animate-spin"></div>
              </div>
            </div>
            
            {/* Loading Text */}
            <div className="mt-6 text-center">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Logging you out...
              </h3>
              <p className="text-sm text-gray-600">
                Please wait while we securely sign you out
              </p>
            </div>

            {/* Progress Animation */}
            <div className="w-full mt-6">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-[#7591B0] h-2 rounded-full animate-pulse" style={{
                  animation: 'loading-progress 2s ease-in-out infinite'
                }}></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Navigation Bar */}
      <nav className={`bg-transparent border-b border-[#D9D9D9] ${isLoggingOut ? 'pointer-events-none' : ''}`}>
      <div className="max-w-full px-8">
        <div className="flex justify-between items-center min-h-20 ">
          {/* Logo and Brand */}
          <div className="flex items-start justify-center flex-col">
            <h1 className="text-[20px] font-bold text-gray-900">
              {getGreeting},{" "}
              <span className="text-[#7591B0]">{displayName}</span>
            </h1>
            <p className="text-sm text-[#7D818B] font-[500]">
              How are you feeling today?
            </p>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {/* {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  item.isActive
                    ? "text-[#7591B0] bg-[#7591B0]/10"
                    : "text-gray-600 hover:text-[#7591B0] hover:bg-gray-50"
                }`}
              >
                {item.label}
              </Link>
            ))} */}
          </div>

          {/* Right Side - Notifications and Profile */}
          <div className="flex items-center space-x-4">
            {/* Notifications */}
            <button
              className="relative p-2 text-gray-600 hover:text-[#7591B0] cursor-pointer rounded-md transition-colors disabled:opacity-50"
              aria-label="Notifications"
              disabled={isLoggingOut}>
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M5.10941 10.1819C5.10821 9.31934 5.27773 8.46509 5.60821 7.66837C5.93869 6.87166 6.4236 6.14823 7.03497 5.5398C7.64634 4.93136 8.37209 4.44994 9.17039 4.1233C9.96869 3.79666 10.8237 3.63125 11.6863 3.6366C15.2853 3.66336 18.1641 6.6549 18.1641 10.264V10.9091C18.1641 14.1651 18.8453 16.0545 19.4453 17.0872C19.5099 17.1975 19.5443 17.3229 19.545 17.4508C19.5457 17.5787 19.5127 17.7045 19.4492 17.8155C19.3858 17.9265 19.2942 18.0189 19.1836 18.0832C19.0731 18.1475 18.9476 18.1815 18.8197 18.1819H4.4531C4.32521 18.1815 4.19967 18.1475 4.08914 18.0832C3.97861 18.0188 3.88701 17.9265 3.82356 17.8154C3.76012 17.7044 3.72709 17.5786 3.72779 17.4507C3.7285 17.3228 3.76292 17.1973 3.82759 17.087C4.42789 16.0543 5.10941 14.1649 5.10941 10.9091L5.10941 10.1819Z"
                  stroke="#1D2026"
                  strokeWidth="1.45455"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M8.72729 18.1819V18.9092C8.72729 19.6807 9.03379 20.4206 9.57935 20.9662C10.1249 21.5118 10.8648 21.8182 11.6364 21.8182C12.4079 21.8182 13.1479 21.5118 13.6934 20.9662C14.239 20.4206 14.5455 19.6807 14.5455 18.9092V18.1819"
                  stroke="#1D2026"
                  strokeWidth="1.45455"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle
                  cx="16.4849"
                  cy="5.57581"
                  r="3.87879"
                  fill="#FF6636"
                  stroke="white"
                  strokeWidth="0.969697"
                />
              </svg>

              {notifications > 0 && (
                <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                  {notifications > 9 ? "9+" : notifications}
                </span>
              )}
            </button>

            {/* Profile Dropdown */}
            <div className="relative" ref={profileDropdownRef}>
              <button
                onClick={() => !isLoggingOut && setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                className="flex items-center space-x-3 p-2 rounded-md cursor-pointer transition-colors disabled:opacity-50"
                aria-label="User menu"
                disabled={isLoggingOut}>
                {/* Avatar */}
                <div className="h-8 w-8 rounded-full bg-[#7591B0] flex items-center justify-center overflow-hidden">
                  {userAvatar ? (
                    <Image
                      src={userAvatar}
                      alt={displayName}
                      width={32}
                      height={32}
                      className="rounded-full object-cover"
                    />
                  ) : (
                    <span className="text-white text-sm font-medium">
                      {userInitials}
                    </span>
                  )}
                </div>

                {/* User Info - Hidden on mobile */}
                <div className="hidden sm:block text-left">
                  <p className="text-sm font-medium text-gray-900">
                    {displayName}
                  </p>
                  <p className="text-xs text-gray-500 capitalize">{userType}</p>
                </div>

                <svg
                  className="h-4 w-4 text-gray-600"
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
              </button>

              {/* Dropdown Menu */}
              {isProfileDropdownOpen && !isLoggingOut && (
                <div className="absolute right-0 mt-2 w-56 rounded-md bg-white border border-[#D9D9D9] z-50 shadow-lg">
                  <div className="py-1">
                    {/* User Info Header */}
                    <div className="px-4 py-3 border-b border-gray-100">
                      <p className="text-sm font-medium text-gray-900">
                        {displayName}
                      </p>
                      {/* <p className="text-sm text-gray-500">{user?.email}</p> */}
                    </div>

                    {/* Menu Items */}
                    <button
                      onClick={handleProfileClick}
                      className="flex items-center w-full cursor-pointer px-4 py-2 text-sm text-gray-700 hover:bg-[#7591B0] hover:text-[#FFFFFF] transition-colors">
                      <svg
                        className="h-4 w-4 mr-3"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                        />
                      </svg>
                      Profile
                    </button>

                    <button
                      onClick={handleSettingsClick}
                      className="flex items-center w-full cursor-pointer px-4 py-2 text-sm text-gray-700 hover:bg-[#7591B0] hover:text-[#FFFFFF] transition-colors">
                      <svg
                        className="h-4 w-4 mr-3"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                      </svg>
                      Settings
                    </button>

                    <div className="border-t border-gray-100 my-1" />

                    <button
                      onClick={handleLogout}
                      disabled={isLoggingOut}
                      className="flex items-center w-full px-4 py-2 cursor-pointer text-sm text-gray-700 hover:bg-[#7591B0] hover:text-[#FFFFFF] transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                      <svg
                        className="h-4 w-4 mr-3"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                        />
                      </svg>
                      {isLoggingOut ? "Logging out..." : "Logout"}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            {/* <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 rounded-md text-gray-600 hover:text-[#7591B0] hover:bg-gray-50 transition-colors"
              aria-label="Toggle mobile menu">
              {isMobileMenuOpen ? (
                <svg
                  className="h-6 w-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              ) : (
                <svg
                  className="h-6 w-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              )}
            </button> */}
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {/* {isMobileMenuOpen && (
          <div className="md:hidden border-t border-gray-200 bg-white">
            <div className="px-2 pt-2 pb-3 space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`block px-3 py-2 rounded-md text-base font-medium transition-colors ${
                    item.isActive
                      ? "text-[#7591B0] bg-[#7591B0]/10"
                      : "text-gray-600 hover:text-[#7591B0] hover:bg-gray-50"
                  }`}>
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        )} */}
      </div>
    </nav>

      {/* Custom CSS for loading animation */}
      <style jsx>{`
        @keyframes loading-progress {
          0% { width: 0%; }
          50% { width: 70%; }
          100% { width: 100%; }
        }
      `}</style>
    </>
  );
};

export default DashboardNavbar;
