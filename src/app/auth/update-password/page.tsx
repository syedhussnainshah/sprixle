"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import AuthMarketingSection from "@/components/layout/AuthMarketingSection";
import Image from "next/image";

export default function UpdatePasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [validHash, setValidHash] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    // This runs only on the client
    const hash = window?.location?.hash || "";
    if (hash.includes("token_hash") || hash.includes("type=recovery")) {
      setValidHash(true);
    } else {
      setError("Invalid or expired reset link. Please request a new one.");
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    setError(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      setLoading(false);
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      setLoading(false);
      return;
    }

    try {
      const res = await supabase.auth.updateUser({ password });

      if (res.error) {
        console.log(res.error, "error updating password");
        setError(res.error.message);
      } else {
        console.log("Password updated successfully");
        setMessage(
          "Your password has been updated successfully. Redirecting to login..."
        );
        setTimeout(() => router.push("/login"), 2000);
      }
    } catch (err) {
      console.error("Unexpected error:", err);
      setError("Something went wrong while updating your password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full mx-auto bg-[#273445] flex flex-col md:flex-row items-stretch justify-center">
      <div className="min-h-screen w-full md:max-w-4/5 mx-auto bg-[#273445] flex flex-col md:flex-row items-stretch justify-center">
        {/* Left: Marketing/Feature Section */}
        <AuthMarketingSection />
        {/* Right: Update Password Card */}
        <div className="flex flex-col flex-1 items-center justify-center px-4 py-10 bg-[#273445] z-10">
          <div className="w-full md:max-w-md bg-white rounded-2xl shadow-2xl px-4 md:px-8 py-10 flex flex-col items-center">
            <Image
              src="/images/modified_logo.svg"
              alt="Sprixle Logo"
              width={71.72}
              height={71.72}
              className="mb-2 mx-auto"
            />
            <h2 className="text-3xl font-bold text-[#253242] text-center mb-2">
              Set New Password
            </h2>
            <p className="w-[390px] h-[44px] text-center font-normal text-[16px] leading-[21.76px] tracking-normal opacity-100 mx-auto text-[#475569]">
              Create a strong password to secure your account.
            </p>
            <form
              onSubmit={handleSubmit}
              className="flex flex-col gap-4 w-full mt-10"
            >
              {/* New Password */}
              <div>
                <label
                  htmlFor="password"
                  className="text-sm font-semibold text-[#1A232E] mb-1"
                >
                  New Password
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5A7FB5]">
                    <svg width="20" height="20" fill="none" viewBox="0 0 24 24">
                      <rect
                        x="3"
                        y="11"
                        width="18"
                        height="9"
                        rx="2"
                        stroke="#5A7FB5"
                        strokeWidth="1.5"
                      />
                      <path
                        d="M7 11V7a5 5 0 1110 0v4"
                        stroke="#5A7FB5"
                        strokeWidth="1.5"
                      />
                    </svg>
                  </span>
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    className="w-full pl-10 pr-10 py-3 border border-[#D1D5DB] rounded-lg text-[#253242] placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#6B8FBF]"
                    placeholder="Enter your new password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={loading}
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5A7FB5]"
                    onClick={() => setShowPassword((prev) => !prev)}
                    tabIndex={-1}
                  >
                    {showPassword ? (
                      <svg
                        width="20"
                        height="20"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <path
                          d="M17.94 17.94A10.06 10.06 0 012 12s3.64-7 10-7c2.03 0 3.87.5 5.44 1.36M22 12s-3.64 7-10 7c-1.13 0-2.21-.13-3.22-.36M9.88 9.88A3 3 0 1112 15a3 3 0 01-2.12-5.12z"
                          stroke="#5A7FB5"
                          strokeWidth="1.5"
                        />
                        <path
                          d="M1 1l22 22"
                          stroke="#5A7FB5"
                          strokeWidth="1.5"
                        />
                      </svg>
                    ) : (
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
                          stroke="#5A7FB5"
                          strokeWidth="1.5"
                        />
                        <circle
                          cx="12"
                          cy="12"
                          r="3"
                          stroke="#5A7FB5"
                          strokeWidth="1.5"
                        />
                      </svg>
                    )}
                  </button>
                </div>
              </div>
              {/* Confirm Password */}
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="text-sm font-semibold text-[#1A232E] mb-1"
                >
                  Confirm New Password
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5A7FB5]">
                    <svg width="20" height="20" fill="none" viewBox="0 0 24 24">
                      <rect
                        x="3"
                        y="11"
                        width="18"
                        height="9"
                        rx="2"
                        stroke="#5A7FB5"
                        strokeWidth="1.5"
                      />
                      <path
                        d="M7 11V7a5 5 0 1110 0v4"
                        stroke="#5A7FB5"
                        strokeWidth="1.5"
                      />
                    </svg>
                  </span>
                  <input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    className="w-full pl-10 pr-10 py-3 border border-[#D1D5DB] rounded-lg text-[#253242] placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#6B8FBF]"
                    placeholder="Confirm your new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    disabled={loading}
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5A7FB5]"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    tabIndex={-1}
                  >
                    {showConfirmPassword ? (
                      <svg
                        width="20"
                        height="20"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <path
                          d="M17.94 17.94A10.06 10.06 0 012 12s3.64-7 10-7c2.03 0 3.87.5 5.44 1.36M22 12s-3.64 7-10 7c-1.13 0-2.21-.13-3.22-.36M9.88 9.88A3 3 0 1112 15a3 3 0 01-2.12-5.12z"
                          stroke="#5A7FB5"
                          strokeWidth="1.5"
                        />
                        <path
                          d="M1 1l22 22"
                          stroke="#5A7FB5"
                          strokeWidth="1.5"
                        />
                      </svg>
                    ) : (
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
                          stroke="#5A7FB5"
                          strokeWidth="1.5"
                        />
                        <circle
                          cx="12"
                          cy="12"
                          r="3"
                          stroke="#5A7FB5"
                          strokeWidth="1.5"
                        />
                      </svg>
                    )}
                  </button>
                </div>
              </div>
              <button
                type="submit"
                className="mt-2 w-full rounded-[8.45px] bg-[#7591B0] text-white font-semibold flex items-center justify-center gap-2 py-3 text-base cursor-pointer"
                disabled={loading || !validHash}
              >
                {loading ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Updating Password...
                  </>
                ) : (
                  <>
                    Update Password
                    <Image
                      src="/images/icons/lock.svg"
                      alt="Lock"
                      width={15.625}
                      height={17.5}
                      className="ml-[2.19px] mt-[0.31px]"
                    />
                  </>
                )}
              </button>
            </form>
            <button
              type="button"
              onClick={() => router.push("/login")}
              className="flex items-center justify-center gap-2 text-[#5A7FB5] mt-6 text-base font-bold"
            >
              <svg width="20" height="20" fill="none" viewBox="0 0 24 24">
                <path
                  d="M15 19l-7-7 7-7"
                  stroke="#5A7FB5"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Back to login screen
            </button>
            {message && (
              <div className="mt-4 text-green-600 text-center">{message}</div>
            )}
            {error && (
              <div className="mt-4 text-red-600 text-center">{error}</div>
            )}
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
