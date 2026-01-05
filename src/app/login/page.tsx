"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { getAge } from "@/lib/utils";
import Image from "next/image";
import AuthMarketingSection from "@/components/layout/AuthMarketingSection";
import { useToast } from "@/components/ui";

export default function LoginPage() {
  const supabase = createClient();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const [form, setForm] = useState({
    email: "",
    password: "",
    role: "admin",
    remember: false,
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const signupToastShownRef = useRef(false);

  // Show welcome toast when coming from signup page
  useEffect(() => {
    const fromSignup = searchParams.get("from");
    if (fromSignup === "signup" && !signupToastShownRef.current) {
      showToast({
        type: "success",
        title: "Account Created Successfully!",
        message:
          "Please check your email for confirmation. You can now sign in with your credentials.",
        duration: 8000, // Show for 8 seconds to give user time to read
      });
      signupToastShownRef.current = true;
    }
  }, [searchParams, showToast]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Sign in
      const { data, error: signInError } =
        await supabase.auth.signInWithPassword({
          email: form.email,
          password: form.password,
        });

      if (signInError) {
        setError(signInError.message);
        setLoading(false);
        return;
      }
      const userId = data.user?.id;
      const fullName = data.user?.user_metadata.full_name;
      const role = data.user?.user_metadata.role;
      // Save In Local Storage in userInfo
      localStorage.setItem(
        "userInfo",
        JSON.stringify({
          userId,
          email: form.email,
          fullName,
          role,
        })
      );
      if (!userId) {
        setError("User not found.");
        setLoading(false);
        return;
      }

      // Fetch user profile
      const { data: profile, error: profileError } = await supabase
        .from("user_profiles")
        .select("role, birthdate, twofa_enable")
        .eq("user_id", userId)
        .single();
      if (profileError) {
        setError("Profile not found.");
        setLoading(false);
        await supabase.auth.signOut();
        return;
      }

      const age = getAge(profile.birthdate);

      // Check parental consent for minors (under 18)
      if (age < 18) {
        const { data: consent, error: consentError } = await supabase
          .from("parent_consents")
          .select("consent_given")
          .eq("user_id", userId)
          .single();
        if (consentError || !consent || !consent.consent_given) {
          setError(
            "Parental consent required. Please contact your parent/guardian to approve your account."
          );
          setLoading(false);
          await supabase.auth.signOut();
          return;
        }
      }

      // Check 2FA requirement
      if (profile.twofa_enable) {
        const { error: updateUserProfileError } = await supabase
          .from("user_profiles")
          .update({ is_used_otp: false })
          .eq("user_id", userId);

        if (updateUserProfileError) {
          setError("Failed to update user profile for 2FA.");
          setLoading(false);
          await supabase.auth.signOut();
          return;
        }

        // Call API to generate/send 2FA code
        const twoFAResponse = await fetch("/api/send-2fa", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            user_id: userId,
            email: form.email,
            fullName: fullName,
            role: role,
          }),
        });

        if (!twoFAResponse.ok) {
          setError("Failed to send 2FA code.");
          setLoading(false);
          await supabase.auth.signOut();
          return;
        }
        localStorage.setItem("2fa_verified", "false");

        router.push("/2fa?from=login");
        return;
      }

      // Otherwise, proceed to dashboard
      router.push("/dashboard");
    } catch (error) {
      console.log(error);
      setError("An unexpected error occurred. Please try again.");
      setLoading(false);
      await supabase.auth.signOut();
    }
  };

  return (
    <div className="min-h-screen w-full mx-auto bg-[#273445] flex flex-col md:flex-row items-stretch justify-center">
      <div className="min-h-screen w-full md:max-w-4/5 mx-auto bg-[#273445] flex flex-col md:flex-row items-stretch justify-center">
        {/* Left: Marketing/Feature Section */}
        <AuthMarketingSection />
        {/* Right: Login Form Card */}
        <div className="flex flex-col flex-1 items-center justify-center px-4 py-10 bg-[#273445] z-10">
          <div className="w-full md:max-w-md bg-white rounded-2xl shadow-2xl px-4 md:px-8 py-10 flex flex-col items-center">
            <Image
              src="/images/modified_logo.svg"
              alt="Sprixle Logo"
              width={71.72}
              height={71.72}
              className="mb-2"
            />
            <h2 className="text-2xl font-bold text-[#273445] mb-1">Sign In</h2>
            <p className="text-gray-500 mb-6 text-center">
              Unleash your next move 4.0 right now.
            </p>
            <form onSubmit={handleSubmit} className="w-full">
              {/* Email */}
              <div className="mb-4">
                <label
                  htmlFor="email"
                  className="block text-[#1A232E] text-sm font-semibold mb-1"
                >
                  Email Address
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <svg width="20" height="20" fill="none" viewBox="0 0 24 24">
                      <path
                        d="M2 6.5A2.5 2.5 0 014.5 4h15A2.5 2.5 0 0122 6.5v11A2.5 2.5 0 0119.5 20h-15A2.5 2.5 0 012 17.5v-11z"
                        stroke="#6B8FBF"
                        strokeWidth="1.5"
                      />
                      <path
                        d="M3 7l8.293 6.293a1 1 0 001.414 0L21 7"
                        stroke="#6B8FBF"
                        strokeWidth="1.5"
                      />
                    </svg>
                  </span>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    placeholder="Email Address"
                    value={form.email}
                    onChange={handleChange}
                    required
                    className="w-full pl-10 pr-4 py-3 border border-[#D1D5DB] rounded-lg text-[#1A232E] placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#6B8FBF]"
                  />
                </div>
              </div>
              {/* Password */}
              <div className="mb-4">
                <label
                  htmlFor="password"
                  className="block text-[#1A232E] text-sm font-semibold mb-1"
                >
                  Password
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <svg width="20" height="20" fill="none" viewBox="0 0 24 24">
                      <rect
                        x="3"
                        y="11"
                        width="18"
                        height="9"
                        rx="2"
                        stroke="#6B8FBF"
                        strokeWidth="1.5"
                      />
                      <path
                        d="M7 11V7a5 5 0 1110 0v4"
                        stroke="#6B8FBF"
                        strokeWidth="1.5"
                      />
                    </svg>
                  </span>
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    name="password"
                    placeholder="Password"
                    value={form.password}
                    onChange={handleChange}
                    required
                    className="w-full pl-10 pr-10 py-3 border border-[#D1D5DB] rounded-lg text-[#1A232E] placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#6B8FBF]"
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                    onClick={() => setShowPassword((prev) => !prev)}
                    tabIndex={-1}
                  >
                    {showPassword ? (
                      // Eye-off SVG
                      <svg
                        width="20"
                        height="20"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <path
                          d="M17.94 17.94A10.06 10.06 0 012 12s3.64-7 10-7c2.03 0 3.87.5 5.44 1.36M22 12s-3.64 7-10 7c-1.13 0-2.21-.13-3.22-.36M9.88 9.88A3 3 0 1112 15a3 3 0 01-2.12-5.12z"
                          stroke="#6B8FBF"
                          strokeWidth="1.5"
                        />
                        <path
                          d="M1 1l22 22"
                          stroke="#6B8FBF"
                          strokeWidth="1.5"
                        />
                      </svg>
                    ) : (
                      // Eye SVG
                      <svg
                        width="20"
                        height="20"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <ellipse
                          cx="12"
                          cy="12"
                          rx="10"
                          ry="7"
                          stroke="#6B8FBF"
                          strokeWidth="1.5"
                        />
                        <circle
                          cx="12"
                          cy="12"
                          r="3"
                          stroke="#6B8FBF"
                          strokeWidth="1.5"
                        />
                      </svg>
                    )}
                  </button>
                </div>
              </div>
              {/* Remember Me & Forgot Password */}
              <div className="flex items-center justify-between mt-2">
                <label className="flex items-center gap-2 text-[#1A232E] text-sm">
                  <input
                    type="checkbox"
                    name="remember"
                    checked={form.remember}
                    onChange={handleChange}
                    className="accent-[#6B8FBF] rounded"
                  />
                  Remember For 30 Days
                </label>
                <button
                  type="button"
                  className="text-[#6B8FBF] hover:text-[#5A7FB5] text-sm font-medium transition-colors duration-200 cursor-pointer"
                  onClick={() => router.push("/auth/reset-password")}
                >
                  Forgot Password?
                </button>
              </div>
              {/* Role Selection
              <div className="mb-4 mt-2">
                <label
                  htmlFor="role"
                  className="block text-[#1A232E] text-sm font-semibold mb-1">
                  Select Your Role
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <svg width="20" height="20" fill="none" viewBox="0 0 24 24">
                      <rect
                        x="3"
                        y="7"
                        width="18"
                        height="14"
                        rx="2"
                        stroke="#6B8FBF"
                        strokeWidth="1.5"
                      />
                      <path
                        d="M7 7V5a5 5 0 1110 0v2"
                        stroke="#6B8FBF"
                        strokeWidth="1.5"
                      />
                    </svg>
                  </span>
                  <select
                    id="role"
                    name="role"
                    value={form.role}
                    onChange={handleChange}
                    required
                    className="w-full pl-10 pr-4 py-3 border border-[#D1D5DB] rounded-lg text-[#1A232E] focus:outline-none focus:ring-2 focus:ring-[#6B8FBF]">
                    <option value="admin">Admin</option>
                    <option value="client">Client (Explorer)</option>
                    <option value="therapist">Therapist (Guide)</option>
                  </select>
                </div>
              </div> */}
              {/* Error Message */}
              {error && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-lg mt-3 p-3 mb-2 text-red-500 text-sm">
                  {error}
                </div>
              )}
              {/* Submit Button */}
              <button
                type="submit"
                className="bg-[#7591B0] w-full opacity-100 rounded-[8.45px] pt-[10.14px] pr-[16.91px] pb-[10.14px] pl-[16.91px] gap-[8.45px] flex items-center justify-center text-white font-semibold text-base mt-4"
                disabled={loading}
              >
                <span className="flex items-center gap-2">
                  {loading ? (
                    <>
                      <span className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></span>
                      Signing In...
                    </>
                  ) : (
                    <>
                      Sign In
                      <Image
                        src="/images/icons/SignOut.svg"
                        alt="Arrow"
                        width={18}
                        height={18}
                      />
                    </>
                  )}
                </span>
              </button>
              <div className="mt-2 text-center">
                <span className="text-gray-500 text-sm font-bold">
                  Don’t have an account?{" "}
                </span>
                <button
                  type="button"
                  onClick={() => router.push("/signup")}
                  className="text-[#6B8FBF] hover:text-[#5A7FB5] font-bold transition-colors duration-200 text-sm"
                >
                  Sign Up
                </button>
              </div>
            </form>
          </div>
          <Image
            src="/images/icons/Union.svg"
            alt="Union"
            width={407}
            height={489}
            style={{
              zIndex: -1,
            }}
            className="absolute h-[489.09px] bottom-0 right-0 opacity-100 border"
          />
        </div>
      </div>
    </div>
  );
}
