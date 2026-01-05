"use client";
import { useEffect, useState } from "react";
import { getUserProfile, type UserProfile } from "@/lib/utils/auth";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

export default function AdminDashboardPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    async function loadProfile() {
      const userProfile = await getUserProfile();
      setProfile(userProfile);
      setLoading(false);
    }
    loadProfile();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#253242]">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#253242]">
        <div className="text-white">Access denied</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#253242] text-white">
      <button
        onClick={handleLogout}
        className="absolute top-8 right-8 px-4 py-2 rounded-lg bg-[#6B8FBF] text-white font-semibold hover:bg-[#5A7FB5] transition">
        Log out
      </button>
      <div className="max-w-6xl mx-auto px-6 py-8 relative">
        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-8 border border-white/20">
          <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            <div className="bg-white/10 rounded-lg p-6 border border-white/20">
              <h3 className="text-lg font-semibold mb-2">
                Welcome, {profile.role}!
              </h3>
              <p className="text-white/80">
                Manage the entire Sprixle platform.
              </p>
            </div>

            <div className="bg-white/10 rounded-lg p-6 border border-white/20">
              <h3 className="text-lg font-semibold mb-2">User Management</h3>
              <p className="text-white/80">
                Manage all users, therapists, and clients.
              </p>
            </div>

            <div className="bg-white/10 rounded-lg p-6 border border-white/20">
              <h3 className="text-lg font-semibold mb-2">System Analytics</h3>
              <p className="text-white/80">
                Monitor platform usage and performance.
              </p>
            </div>
          </div>

          <div className="bg-white/5 rounded-lg p-6 border border-white/10">
            <h2 className="text-xl font-semibold mb-4">
              Role-Based Access Control
            </h2>
            <p className="text-white/80 mb-4">
              This page is only accessible to users with the{" "}
              <strong>admin</strong> role. If you try to access client or
              therapist pages, you&apos;ll be automatically redirected here.
            </p>
            <div className="text-sm text-white/60">
              <p>• Clients can only access /client/** routes</p>
              <p>• Therapists can only access /therapist/** routes</p>
              <p>• Admins can only access /admin/** routes</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
