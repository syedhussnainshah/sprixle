"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import Image from "next/image";
import AuthMarketingSection from "@/components/layout/AuthMarketingSection";
import { useToast } from "@/components/ui";

export default function TwoFAPage() {
  const supabase = createClient();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [userId, setUserId] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [userFullName, setUserFullName] = useState("");
  const [userRole, setUserRole] = useState("");
  const [welcomeToastShown, setWelcomeToastShown] = useState(false);
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    const getUser = async () => {
      // get values from local storage
      const userInfo = localStorage.getItem("userInfo");
      if (userInfo) {
        const { userId, email, fullName, role } = JSON.parse(userInfo);
        setUserId(userId);
        setUserEmail(email);
        setUserFullName(fullName);
        setUserRole(role);
      }
      // If userId is not set, fetch from supabase
      if (!userId) {
        const { data } = await supabase.auth.getUser();
        setUserId(data.user?.id || "");
        setUserEmail(data.user?.email || "");
        setUserFullName(data.user?.user_metadata?.full_name || "");
        setUserRole(data.user?.user_metadata?.role || "");
      }
    };
    getUser();
  }, [supabase.auth, userId]);

  // Show welcome toast when coming from login page
  useEffect(() => {
    const fromLogin = searchParams.get("from");
    console.log("fromLogin", fromLogin);
    // supabase.auth.signOut();
    if (fromLogin == "login" && userEmail && !welcomeToastShown) {
      showToast({
        type: "info",
        title: "Check Your Email",
        message: `We've sent a 6-digit OTP code to ${userEmail}. Please check your email and enter the code above.`,
        duration: 8000, // Show for 8 seconds to give user time to read
      });
      setWelcomeToastShown(true);
    }
  }, [searchParams, userEmail, showToast, welcomeToastShown]);

  useEffect(() => {
    // Autofill code from URL if present
    const urlCode = searchParams.get("code");
    if (urlCode && urlCode.length === 6 && code.join("") !== urlCode) {
      setCode(urlCode.split(""));
      // Focus last input
      setTimeout(() => {
        inputsRef.current[5]?.focus();
      }, 100);
    }
  }, [searchParams, code]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    idx: number
  ) => {
    const value = e.target.value.replace(/[^0-9]/g, "");
    if (!value) return;
    const newCode = [...code];
    newCode[idx] = value.slice(-1);
    setCode(newCode);
    if (idx < 5 && value) {
      inputsRef.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    idx: number
  ) => {
    if (e.key === "Backspace" && !code[idx] && idx > 0) {
      const newCode = [...code];
      newCode[idx - 1] = "";
      setCode(newCode);
      inputsRef.current[idx - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const paste = e.clipboardData
      .getData("text")
      .replace(/[^0-9]/g, "")
      .slice(0, 6);
    if (paste.length === 6) {
      setCode(paste.split(""));
      inputsRef.current[5]?.focus();
      e.preventDefault();
    }
  };

  const isComplete = code.every((digit) => digit.length === 1);

  const handleResendOTP = async () => {
    if (!userId || !userEmail) {
      showToast({
        type: "error",
        title: "User Error",
        message: "User information not found. Please log in again.",
      });
      return;
    }

    setResendLoading(true);

    try {
      const response = await fetch("/api/send-2fa", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: userId,
          email: userEmail,
          fullName: userFullName,
          role: userRole,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        showToast({
          type: "error",
          title: "Failed to Send OTP",
          message: result.message || "Failed to send OTP code",
        });
      } else {
        showToast({
          type: "success",
          title: "OTP Sent",
          message: "A new OTP code has been sent to your email.",
        });
      }
    } catch (error) {
      console.error("Error resending OTP:", error);
      showToast({
        type: "error",
        title: "Network Error",
        message: "Failed to send OTP code. Please try again.",
      });
    } finally {
      setResendLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    if (!userId) {
      showToast({
        type: "error",
        title: "User Error",
        message: "User not found. Please log in again.",
      });
      setLoading(false);
      return;
    }
    // Call API to verify 2FA code
    const res = await fetch("/api/verify-2fa", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ code: code.join(""), user_id: userId }),
    });
    const result = await res.json();
    if (!res.ok || !result.success) {
      showToast({
        type: "error",
        title: "Invalid Code",
        message: result.message || "Invalid OTP code. Please try again.",
      });
      setLoading(false);
      return;
    }
    // Set 2fa_verified flag in localStorage
    localStorage.setItem("2fa_verified", "true");
    showToast({
      type: "success",
      title: "Verification Successful",
      message: "Redirecting to dashboard...",
      duration: 2000,
    });
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen w-full mx-auto bg-[#273445] flex flex-col md:flex-row items-stretch justify-center">
      <div className="min-h-screen w-full  md:max-w-4/4 lg:max-w-4/5 mx-auto bg-[#273445] flex flex-col md:flex-row items-stretch justify-center">
        {/* Left: Marketing/Feature Section */}
        <AuthMarketingSection />
        {/* Right: OTP Verification Card */}
        <div className="flex flex-col flex-1 items-center justify-center px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10 bg-[#273445] z-10">
          <div className="w-full sm:max-w-lg bg-white rounded-2xl shadow-2xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10 flex flex-col items-center">
            <Image
              src="/images/modified_logo.svg"
              alt="Sprixle Logo"
              width={60}
              height={60}
              className="mb-2 mx-auto sm:w-[71.72px] sm:h-[71.72px]"
            />
            <h2 className="text-2xl sm:text-3xl font-bold text-[#253242] text-center mb-2">
              OTP Verification
            </h2>
            <p className="text-center font-normal text-sm sm:text-base leading-relaxed opacity-100 mx-auto text-[#475569] mb-6 sm:mb-8 max-w-xs sm:max-w-none">
              Enter your 6 digit OTP code.
            </p>
            <form
              onSubmit={handleSubmit}
              className="w-full flex flex-col items-center">
              <div className="flex justify-center gap-1 sm:gap-2 mb-6 sm:mb-8">
                {code.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      inputsRef.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    className="w-12 h-12 sm:w-[60px] sm:h-[60px] text-lg sm:text-2xl text-[#253242] border-2 border-[#CBD5E1] rounded-xl sm:rounded-2xl text-center font-semibold focus:outline-none focus:border-[#6B8FBF]"
                    value={digit}
                    onChange={(e) => handleChange(e, idx)}
                    onKeyDown={(e) => handleKeyDown(e, idx)}
                    onPaste={handlePaste}
                    placeholder="0"
                    autoFocus={idx === 0}
                  />
                ))}
              </div>
              <button
                type="submit"
                className="w-full rounded-[8.45px] bg-[#7591B0] text-white font-semibold flex items-center justify-center gap-2 py-3 text-sm sm:text-base mb-4 sm:mb-6 disabled:opacity-60"
                disabled={!isComplete || loading}>
                {loading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Verifying...
                  </div>
                ) : (
                  "Verify"
                )}
              </button>
            </form>
            <div className="text-center mt-2">
              <span className="text-[#253242] font-bold text-sm sm:text-base">
                Didn&apos;t receive the code?{" "}
              </span>
              <button
                type="button"
                onClick={handleResendOTP}
                disabled={resendLoading}
                className="text-[#5A7FB5] font-bold hover:underline text-sm sm:text-base cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed">
                {resendLoading ? (
                  <span className="flex items-center">
                    <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-[#5A7FB5] mr-1"></div>
                    Sending...
                  </span>
                ) : (
                  "Send OTP Code"
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
