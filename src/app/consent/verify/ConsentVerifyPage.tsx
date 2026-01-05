"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function ConsentVerifyPage() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setMessage("Invalid or missing consent token.");
      return;
    }

    fetch("/api/consent-verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (res.ok && data.success) {
          setStatus("success");
          setMessage("Thank you! Parental consent has been recorded. The minor's account is now fully enabled.");
        } else {
          setStatus("error");
          setMessage(data.message || "Invalid or expired consent link.");
        }
      })
      .catch(() => {
        setStatus("error");
        setMessage("Something went wrong. Please try again later.");
      });
  }, [token]);

  return (
    <div className="min-h-screen flex items-center justify-center px-4  p-8 border rounded">
      <h1 className="text-2xl font-bold mb-4">Parental Consent Verification</h1>
      {status === "loading" && <p className="text-gray-700">Verifying your consent link...</p>}
      {status !== "loading" && (
        <p className={status === "success" ? "text-green-600" : "text-red-600"}>
          {message}
        </p>
      )}
    </div>
  );
}
