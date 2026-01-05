"use client";
import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { getAge } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import Image from "next/image";
import AuthMarketingSection from "@/components/layout/AuthMarketingSection";
import { PasswordInput } from "@/components/ui";

export default function SignupPage() {
  const supabase = createClient();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [parentalRequired, setParentalRequired] = useState(false);
  const [form, setForm] = useState({
    email: "",
    password: "",
    full_name: "",
    birthdate: "",
    parent_email: "",
    role: "client", // Default role
    remember: false,
  });
  // Track if role select is open
  const [roleSelectOpen, setRoleSelectOpen] = useState(false);

  // Capture referral code on page load
  useEffect(() => {
    const referralCode = searchParams.get("ref");
    if (referralCode) {
      // Store referral code in localStorage as backup to cookies
      localStorage.setItem("referral_code", referralCode);

      // Also send to API to store in cookies server-side
      fetch("/api/referrals/capture", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ referralCode }),
      }).catch(console.error);

      // Track referral click for analytics
      fetch("/api/referrals/track-click", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ referralCode }),
      }).catch(console.error);
    }
  }, [searchParams]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    // Handle full name validation - only allow letters and spaces
    if (name === "full_name") {
      // Only allow letters, spaces, and common name characters like hyphens and apostrophes
      const nameRegex = /^[a-zA-Z\s\-']*$/;
      if (nameRegex.test(value) || value === "") {
        setForm((prev) => {
          const updatedForm = {
            ...prev,
            [name]: value,
          };
          const age = getAge(updatedForm.birthdate);
          const isClient = updatedForm.role === "client";
          const needsParental = isClient && age >= 13 && age < 18;
          setParentalRequired(needsParental);
          return updatedForm;
        });
      }
      return; // Exit early for full_name handling
    }

    setForm((prev) => {
      const updatedForm = {
        ...prev,
        [name]: type === "checkbox" ? checked : value,
      };
      const age = getAge(updatedForm.birthdate);
      const isClient = updatedForm.role === "client";
      const needsParental = isClient && age >= 13 && age < 18;
      setParentalRequired(needsParental);
      return updatedForm;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    try {
      e.preventDefault();
      setError("");
      setLoading(true);

      // Validate full name format
      if (!/^[a-zA-Z\s\-']+$/.test(form.full_name)) {
        setError(
          "Full name can only contain letters, spaces, hyphens, and apostrophes."
        );
        setLoading(false);
        return;
      }

      const age = getAge(form.birthdate);
      if (form.role === "client" && age < 13) {
        setError("You must be at least 13 years old to sign up.");
        setLoading(false);
        return;
      }
      if (form.role !== "client" && age < 18) {
        setError("You must be at least 18 years old to sign up.");
        setLoading(false);
        return;
      }

      // Check if email already exists
      const emailCheckResponse = await fetch("/api/check-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: form.email }),
      });

      if (emailCheckResponse.ok) {
        const emailCheckData = await emailCheckResponse.json();
        if (emailCheckData.exists) {
          setError(
            "This email is already in use. Please use a different email address to sign up."
          );
          setLoading(false);
          return;
        }
      } else {
        console.error("Error checking email existence");
        // If we can't check, proceed with signup and let Supabase handle the error
      }

      // Get referral code
      const referralCode = localStorage.getItem("referral_code");

      const { error: signUpError } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
        options: {
          data: {
            full_name: form.full_name,
            birthdate: form.birthdate,
            role: form.role,
            age: age,
            parent_email: form.parent_email || null,
            referral_code: referralCode, // Include referral code in user metadata
          },
        },
      });
      if (signUpError) {
        setError(signUpError.message);
        setLoading(false);
        return;
      }

      // Clear referral code after successful signup
      localStorage.removeItem("referral_code");

      router.push("/login?from=signup");
    } catch (error) {
      console.log(error);
      setError("An unexpected error occurred. Please try again later.");
      setLoading(false);
      return;
    }
  };

  return (
    <div className="min-h-screen w-full  mx-auto bg-[#273445] flex flex-col md:flex-row items-stretch justify-center">
      <div className=" min-h-screen  w-full md:max-w-4/5 mx-auto bg-[#273445] flex flex-col md:flex-row items-stretch justify-center">
        {/* Left: Marketing/Feature Section */}
        <AuthMarketingSection />

        {/* Right: Signup Form Card */}
        <div className="flex flex-col  flex-1 items-center justify-center px-4 py-10 bg-[#273445] z-10">
          <div className="w-full md:max-w-md bg-white rounded-2xl shadow-2xl px-4 md:px-8 py-10 flex flex-col items-center">
            <Image
              src="/images/modified_logo.svg"
              alt="Sprixle Logo"
              width={71.72}
              height={71.72}
              className="mb-2"
            />
            <h2 className="text-2xl font-bold text-[#273445] mb-1">Sign Up</h2>
            <p className="text-gray-500 mb-6 text-center">
              Unleash your next move 4.0 right now.
            </p>
            <form onSubmit={handleSubmit} className="w-full">
              {/* Full Name */}
              <div className="mb-3">
                <label
                  htmlFor="full_name"
                  className="block text-[#1A232E] text-sm font-semibold mb-1"
                >
                  Full Name
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <svg width="20" height="20" fill="none" viewBox="0 0 24 24">
                      <circle
                        cx="12"
                        cy="8"
                        r="4"
                        stroke="#6B8FBF"
                        strokeWidth="1.5"
                      />
                      <path
                        d="M4 20c0-2.21 3.582-4 8-4s8 1.79 8 4"
                        stroke="#6B8FBF"
                        strokeWidth="1.5"
                      />
                    </svg>
                  </span>
                  <input
                    type="text"
                    id="full_name"
                    name="full_name"
                    placeholder="Enter your full name (letters only)"
                    value={form.full_name}
                    onChange={handleChange}
                    required
                    pattern="[a-zA-Z\s\-']+"
                    title="Please enter only letters, spaces, hyphens, and apostrophes"
                    className="w-full pl-10 pr-4 py-3 border border-[#D1D5DB] rounded-lg text-[#1A232E] placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#6B8FBF]"
                  />
                </div>
              </div>
              {/* Frame: Email & Password */}
              <div className=" rounded-xl mb-4 bg-white">
                {/* Email */}
                <div className="mb-3">
                  <label
                    htmlFor="email"
                    className="block text-[#1A232E] text-sm font-semibold mb-1"
                  >
                    Email Address
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                      <svg
                        width="20"
                        height="20"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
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
                <PasswordInput
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  label="Password"
                  placeholder="Password"
                  showStrengthIndicator={true}
                />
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
                    className="text-[#6B8FBF] hover:text-[#5A7FB5] text-sm font-medium transition-colors duration-200"
                    onClick={() => router.push("/reset-password")}
                  >
                    Forgot Password?
                  </button>
                </div>
              </div>
              {/* Role Selection */}
              <div className="mb-4">
                <label
                  htmlFor="role"
                  className="block text-[#1A232E] text-sm font-semibold mb-1"
                >
                  Select Your Role
                </label>
                <div className="relative">
                  <select
                    id="role"
                    name="role"
                    value={form.role}
                    onChange={handleChange}
                    required
                    className="w-full pl-2 pr-12 py-3 border border-[#D1D5DB] rounded-lg text-[#1A232E] focus:outline-none focus:ring-2 focus:ring-[#6B8FBF] appearance-none"
                    onClick={() => setRoleSelectOpen(!roleSelectOpen)}
                    onBlur={() => setRoleSelectOpen(false)}
                  >
                    <option value="">Select Your Role</option>
                    <option value="client">Client (Explorer)</option>
                    <option value="therapist">Therapist (Guide)</option>
                    <option value="admin">Admin</option>
                  </select>
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                    {roleSelectOpen ? (
                      // Upward arrow
                      <svg
                        width="16"
                        height="16"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <path
                          d="M6 15l6-6 6 6"
                          stroke="#9CA3AF"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    ) : (
                      // Downward arrow
                      <svg
                        width="16"
                        height="16"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <path
                          d="M6 9l6 6 6-6"
                          stroke="#9CA3AF"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </span>
                </div>
              </div>
              {/* Birthdate */}
              <div className="mb-4">
                <label
                  htmlFor="birthdate"
                  className="block text-[#1A232E] text-sm font-semibold mb-1"
                >
                  Select date of birth
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <svg width="20" height="20" fill="none" viewBox="0 0 24 24">
                      <rect
                        x="3"
                        y="5"
                        width="18"
                        height="16"
                        rx="2"
                        stroke="#6B8FBF"
                        strokeWidth="1.5"
                      />
                      <path
                        d="M8 3v4M16 3v4M3 9h18"
                        stroke="#6B8FBF"
                        strokeWidth="1.5"
                      />
                    </svg>
                  </span>
                  <input
                    type="date"
                    id="birthdate"
                    name="birthdate"
                    value={form.birthdate}
                    onChange={handleChange}
                    required
                    className="w-full pl-10 pr-4 py-3 border border-[#D1D5DB] rounded-lg text-[#1A232E] placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#6B8FBF]"
                  />
                </div>
              </div>
              {/* Parent Email (conditional) */}
              {parentalRequired && (
                <div className="mb-4">
                  <label
                    htmlFor="parent_email"
                    className="block text-[#1A232E] text-sm font-semibold mb-1"
                  >
                    Guardian Email Address
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                      <svg
                        width="20"
                        height="20"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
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
                      id="parent_email"
                      name="parent_email"
                      placeholder="Guardian Email Address"
                      value={form.parent_email}
                      onChange={handleChange}
                      required
                      className="w-full pl-10 pr-4 py-3 border border-[#D1D5DB] rounded-lg text-[#1A232E] placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#6B8FBF]"
                    />
                  </div>
                  <p className="text-xs text-gray-400 mt-1 ml-2">
                    Required for users under 18 years old
                  </p>
                </div>
              )}
              {/* Error Message */}
              {error && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 mb-2">
                  <p className="text-red-500 text-sm">{error}</p>
                </div>
              )}
              {/* Submit Button */}
              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="bg-[#7591B0] w-full  opacity-100 rounded-[8.45px] pt-[10.14px] pr-[16.91px] pb-[10.14px] pl-[16.91px] gap-[8.45px] flex items-center justify-center text-white font-semibold text-base"
                disabled={loading}
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Creating Account...
                  </div>
                ) : (
                  <span className="flex items-center gap-2">
                    Sign Up{" "}
                    <Image
                      src="/images/icons/SignOut.svg"
                      alt="Arrow"
                      width={18}
                      height={18}
                    />
                  </span>
                )}
              </Button>

              {/* Social Buttons (UI only) */}
            </form>
            <div className="mt-6 text-center">
              <p className="text-gray-500 text-sm font-bold">
                Already have an account?{" "}
                <button
                  onClick={() => router.push("/login")}
                  className="text-[#6B8FBF] hover:text-[#5A7FB5] font-bold transition-colors duration-200 cursor-pointer"
                >
                  Sign in
                </button>
              </p>
            </div>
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
