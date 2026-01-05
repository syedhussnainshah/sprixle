import Link from "next/link";

export default function SuccessPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#F5F7FF] to-white px-4">
      <div className="max-w-lg w-full bg-white shadow-xl rounded-2xl p-8 border border-[#E2E8F0]">
        <div className="flex items-center justify-center w-14 h-14 rounded-full bg-emerald-50 mx-auto mb-4">
          <svg
            width="32"
            height="32"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true">
            <circle cx="12" cy="12" r="11" className="stroke-emerald-500" strokeWidth="2" />
            <path
              d="M8 12.5L10.5 15L16 9.5"
              className="stroke-emerald-600"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <h1 className="text-2xl md:text-3xl font-semibold text-center text-[#111827] mb-2">
          Payment Successful
        </h1>
        <p className="text-center text-[#4B5563] mb-6">
          Thank you for your purchase. Your subscription is being activated and will be
          available in your account shortly.
        </p>

        <div className="space-y-2 text-sm text-[#6B7280] mb-6 text-center">
          <p>If this page was opened after checkout, you can safely close this tab.</p>
          <p>
            If you don&apos;t see changes to your plan within a few minutes, try refreshing
            your dashboard.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/client/dashboard"
            className="inline-flex items-center justify-center rounded-full bg-[#4F46E5] px-6 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-[#4338CA] transition-colors">
            Go to Dashboard
          </Link>
          <Link
            href="/price"
            className="inline-flex items-center justify-center rounded-full border border-[#E5E7EB] px-6 py-2.5 text-sm font-medium text-[#111827] bg-white hover:bg-[#F9FAFB] transition-colors">
            View Plans
          </Link>
        </div>
      </div>
    </main>
  );
}

