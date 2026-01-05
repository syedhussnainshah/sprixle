"use client";

import { useEffect, useState } from "react";
import UnderDevelopmentPage from "@/components/layout/UnderDevelopmentWrapper";
import { createClient } from "@/utils/supabase/client";
import { usePathname } from "next/navigation";

const HARDCODED_PASSWORD = "sprixle2025";

export default function RootLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isUnlocked, setIsUnlocked] = useState<boolean | null>(null);
  const [input, setInput] = useState("");
  const [hasFailed, setHasFailed] = useState(false);

  const pageName = "Sprixle";
  const progress = 8;
  const pathname = usePathname();

  useEffect(() => {
    const unlocked = localStorage.getItem("isUnlocked") === "true";
    setIsUnlocked(unlocked);
    const supabase = createClient();
    const is2faVerified = localStorage.getItem("2fa_verified");
    console.log("is2faVerified", is2faVerified);
    console.log("pathname", pathname);
    if (is2faVerified === "false" && pathname !== "/2fa") {
      //  check if user is logged in
      const userInfo = localStorage.getItem("userInfo");
      if (userInfo) {
        console.log("exiting");
        supabase.auth.signOut();
      }
    }
  }, [pathname]);

  const handleSubmit = () => {
    if (input === HARDCODED_PASSWORD) {
      localStorage.setItem("isUnlocked", "true");
      setIsUnlocked(true);
    } else {
      setHasFailed(true); // ❗ show under development
    }
  };

  if (isUnlocked === null) return null;

  if (isUnlocked) return children;

  if (hasFailed) {
    return <UnderDevelopmentPage pageName={pageName} progress={progress} />;
  }

  return (
    <div className="flex flex-col items-center justify-center h-screen space-y-4">
      <h1 className="text-2xl font-semibold">Enter Password</h1>
      <input
        type="password"
        className="border p-2 rounded"
        value={input}
        onChange={(e) => setInput(e.target.value)}
      />
      <button
        onClick={handleSubmit}
        className="bg-blue-500 text-white px-4 py-2 rounded">
        Unlock
      </button>
    </div>
  );
}
