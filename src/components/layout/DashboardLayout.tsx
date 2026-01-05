"use client";
import React, { ReactNode, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import DashboardNavbar from "./DashboardNavbar";
import Sidebar from "./Sidebar";
import Image from "next/image";

interface DashboardLayoutProps {
  children: ReactNode;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const pathname = usePathname();
  const { user } = useAuth();

  // Determine user role from pathname or user data
  const isTherapist =
    pathname?.includes("/therapist") ||
    user?.user_metadata?.role === "therapist";

  return (
    <AuthProvider>
      <div className="max-h-screen overflow-hidden bg-gray-50 flex">
        {/* Desktop Sidebar */}
        <Sidebar />

        {/* Mobile Sidebar Overlay */}
        {isSidebarOpen && (
          <div className="fixed  inset-0 z-50 lg:hidden">
            <div
              className="fixed inset-0 bg-black/30 backdrop-blur-md transition-all"
              onClick={() => setIsSidebarOpen(false)}
            />
            <div className="fixed left-0 top-0 bottom-0 w-64 bg-white shadow-lg">
              <Sidebar isMobile onItemClick={() => setIsSidebarOpen(false)} />
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Dashboard Navbar with Mobile Menu Button */}
          <div className="lg:hidden">
            <div className="flex items-center justify-between p-4 bg-white shadow-sm">
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100">
                <svg
                  className="w-6 h-6"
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
              </button>
              <Link
                href={
                  isTherapist ? "/therapist/dashboard" : "/client/dashboard"
                }>
                <Image
                  src="/images/Sprixle_Logo.svg"
                  alt="Sprixle"
                  className="object-cover"
                  height={34}
                  width={103}
                />
              </Link>
              <div className="w-10" /> {/* Spacer for centering */}
            </div>
          </div>

          <DashboardNavbar />

          {/* Main Content */}
          <main className="flex-1 overflow-scroll">{children}</main>
        </div>
      </div>
    </AuthProvider>
  );
};

export default DashboardLayout;
