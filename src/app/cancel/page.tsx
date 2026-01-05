import Link from "next/link";

export default function CancelPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#FFF7F5] to-white px-4">
      <div className="max-w-lg w-full bg-white shadow-xl rounded-2xl p-8 border border-[#F3F4F6]">
        <div className="flex items-center justify-center w-14 h-14 rounded-full bg-rose-50 mx-auto mb-4">
          <svg
            width="32"
            height="32"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true">
            <circle cx="12" cy="12" r="11" className="stroke-rose-400" strokeWidth="2" />
            <path
              d="M9 9L15 15M15 9L9 15"
              className="stroke-rose-500"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <h1 className="text-2xl md:text-3xl font-semibold text-center text-[#111827] mb-2">
          Payment Canceled
        </h1>
        <p className="text-center text-[#4B5563] mb-6">
          It looks like you didn&apos;t complete the checkout. No charges were made to your
          payment method.
        </p>

        <div className="space-y-2 text-sm text-[#6B7280] mb-6 text-center">
          <p>You can restart the checkout process at any time from your account.</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/price"
            className="inline-flex items-center justify-center rounded-full bg-[#4F46E5] px-6 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-[#4338CA] transition-colors">
            Back to Plans
          </Link>
          <Link
            href="/client/dashboard"
            className="inline-flex items-center justify-center rounded-full border border-[#E5E7EB] px-6 py-2.5 text-sm font-medium text-[#111827] bg-white hover:bg-[#F9FAFB] transition-colors">
            Go to Dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}

