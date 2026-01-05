"use client";
import { useState } from "react";
import { createClient } from "@/utils/supabase/client";
import AuthMarketingSection from "@/components/layout/AuthMarketingSection";
import Image from "next/image";
import { useRouter } from "next/navigation";

export default function ResetPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    setError(null);

    // Check if email exists in the users table
    const { data: userData, error: userCheckError } = await supabase
      .from("user_profiles")
      .select("email")
      .eq("email", email)
      .maybeSingle();

    if (userCheckError) {
      setError("An error occurred. Please try again.");
      setLoading(false);
      return;
    }

    if (!userData) {
      setError(
        "This email is not registered. Please sign up to create an account. Don't have an account? Sign up here: /signup"
      );
      setLoading(false);
      return;
    }

    // If email exists, send reset password email
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/update-password`,
    });
    if (error) {
      setError(error.message);
    } else {
      setMessage("Password reset link has been sent. Please check your email.");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen w-full mx-auto bg-[#273445] flex flex-col md:flex-row items-stretch justify-center">
      <div className="min-h-screen w-full md:max-w-4/5 mx-auto bg-[#273445] flex flex-col md:flex-row items-stretch justify-center">
        {/* Left: Marketing/Feature Section */}
        <AuthMarketingSection />
        {/* Right: Reset Password Card */}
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
              Reset Your Password
            </h2>
            <p className="w-[390px] h-[44px] text-center font-normal text-[16px] leading-[21.76px] tracking-normal opacity-100 mx-auto text-[#475569]">
              Forgot your password? No worries, then let’s submit password
              reset. It will be sent to your email.
            </p>
            <form
              onSubmit={handleSubmit}
              className="flex flex-col gap-4 w-full mt-10">
              <label
                htmlFor="email"
                className="text-sm font-semibold text-[#1A232E] mb-1">
                Email Address
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5A7FB5]">
                  {/* Email SVG icon */}
                  <svg width="20" height="20" fill="none" viewBox="0 0 24 24">
                    <path
                      d="M2 6.5A2.5 2.5 0 014.5 4h15A2.5 2.5 0 0122 6.5v11A2.5 2.5 0 0119.5 20h-15A2.5 2.5 0 012 17.5v-11z"
                      stroke="#5A7FB5"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M3 7l8.293 6.293a1 1 0 001.414 0L21 7"
                      stroke="#5A7FB5"
                      strokeWidth="1.5"
                    />
                  </svg>
                </span>
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  className="w-full pl-10 pr-4 py-3 border border-[#D1D5DB] rounded-lg text-[#253242] placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#6B8FBF]"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                />
              </div>
              <button
                type="submit"
                className="mt-2 w-full rounded-[8.45px] bg-[#7591B0] text-white font-semibold flex items-center justify-center gap-2 py-3 text-base cursor-pointer"
                disabled={loading}>
                {loading ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24">
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Resetting...
                  </>
                ) : (
                  <>
                    Reset Password
                    {/* Lock icon */}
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
              className="flex items-center justify-center gap-2 text-[#5A7FB5] mt-6 text-base font-bold">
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
              <div className="mt-4 text-green-600 text-center bg-green-50 border border-green-200 rounded-md px-4 py-2">
                {message}
              </div>
            )}
            {error && (
              <div className="mt-4 text-red-600 text-center bg-red-50 border border-red-200 rounded-md px-4 py-2">
                {error.includes("/signup") ? (
                  <span>
                    This email is not registered. Please sign up to create an
                    account.
                    <br />
                    <a href="/signup" className="underline text-blue-600">
                      Don&apos;t have an account? Sign up here
                    </a>
                  </span>
                ) : (
                  error
                )}
              </div>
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
