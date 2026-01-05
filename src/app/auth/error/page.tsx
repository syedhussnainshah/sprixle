"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

function ErrorContent() {
  const searchParams = useSearchParams();
  const error = searchParams.get("message");
  const errorMessage = error
    ? error
    : "An unexpected error occurred. Please try again later.";

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="max-w-md mx-auto mt-20 p-8 border rounded text-center">
        <p className="text-red-600">{errorMessage}</p>
        <p className="mt-4">
          Please try again or contact support if the issue persists.
        </p>
      </div>
    </div>
  );
}

export default function ErrorPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ErrorContent />
    </Suspense>
  );
}
