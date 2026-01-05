"use client";
import React, { useState, useEffect } from "react";
import Image from "next/image";
import { useAuth } from "@/contexts/AuthContext";

// Types matching your existing Plans interface
interface Plans {
  priceId: string;
  productName: string;
  description: string;
  amount: number;
  interval: string;
  features: Array<{
    name: string;
  }>;
  popular: boolean;
  role?: string | null;
  active: boolean;
}

// Static fallback data (your existing plans)
const plansIndividuals = [
  {
    title: "Sprixle Free",
    subtitle: "Perfect for getting started",
    price: "Free",
    features: [
      "Basic daily journaling",
      "Limited AI reflections (single-session, no memory)",
      "Basic weekly summary",
      "No AI memory",
      "No deep insights",
      "No group journaling",
      "No advanced goal tracking",
    ],
    button: "Get Started Free",
    highlight: false,
  },
  {
    title: "Sprixle Unlimited",
    subtitle: "Everything you need for unlimited growth",
    price: "$9.99 Early Adopter",
    subprice: "$19.99 Regular",
    features: [
      "AI reflections with memory",
      "Deeper insights and pattern tracking",
      "Goal setting and progress tracking",
      "Group journaling access",
      "Advanced weekly summaries",
    ],
    button: "Start Early Access",
    highlight: true,
  },
];

const planTherapist = [
  {
    title: "Sprixle Professional",
    subtitle: "For therapists and coaches",
    price: "$49 Early Adopter",
    subprice: "$99 Regular",
    features: [
      "Full-featured therapist/coach dashboard",
      "Manage your clients and schedule sessions",
      "Host unlimited group events and workshops",
      "Secure, HIPAA-aligned messaging and documentation",
      "Early access to platform updates and features",
      "Every client you enroll receives Sprixle Unlimited at no extra charge",
    ],
    button: "Start Professional",
  },
  {
    title: "Connect",
    subtitle: "Stay Informed",
    price: "Free",
    features: [
      "Create and manage up to 3 clients",
      "Basic therapist dashboard",
      "Limited weekly summaries",
      "No wellness tools",
      "No advanced analytics",
      "No group journaling",
      "No affiliate dashboard or marketplace visibility",
    ],
    button: " Get Started Free",
  },
];

// Loading skeleton component
const PricingCardSkeleton: React.FC = () => (
  <div className="relative flex flex-col rounded-2xl bg-white shadow-sm border border-gray-200 w-full max-w-md mx-auto animate-pulse">
    <div
      className="px-6 pt-8 pb-4 rounded-t-2xl bg-white"
      style={{ minHeight: "190px" }}>
      <div className="h-8 bg-gray-200 rounded mb-2"></div>
      <div className="h-4 bg-gray-200 rounded mb-4"></div>
      <div className="h-12 bg-gray-200 rounded mb-2"></div>
      <div className="h-6 bg-gray-200 rounded"></div>
    </div>
    <div className="border-b border-gray-200 mb-4" />
    <div className="px-6 pb-8 flex flex-col flex-1">
      <div className="flex flex-col gap-3 mb-6 mt-3">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex items-start gap-2">
            <div className="w-6 h-6 bg-gray-200 rounded-full"></div>
            <div className="h-4 bg-gray-200 rounded flex-1"></div>
          </div>
        ))}
      </div>
      <div className="h-12 bg-gray-200 rounded"></div>
    </div>
  </div>
);

function CheckIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg">
      <path
        d="M0 12C0 5.37258 5.37258 0 12 0C18.6274 0 24 5.37258 24 12C24 18.6274 18.6274 24 12 24C5.37258 24 0 18.6274 0 12Z"
        fill="#DCFAE6"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M17.0964 7.39016L9.93638 14.3002L8.03638 12.2702C7.68638 11.9402 7.13638 11.9202 6.73638 12.2002C6.34638 12.4902 6.23638 13.0002 6.47638 13.4102L8.72638 17.0702C8.94638 17.4102 9.32638 17.6202 9.75638 17.6202C10.1664 17.6202 10.5564 17.4102 10.7764 17.0702C11.1364 16.6002 18.0064 8.41016 18.0064 8.41016C18.9064 7.49016 17.8164 6.68016 17.0964 7.38016V7.39016Z"
        fill="#079455"
      />
    </svg>
  );
}

function CrossIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg">
      <path
        d="M0 12C0 5.37258 5.37258 0 12 0C18.6274 0 24 5.37258 24 12C24 18.6274 18.6274 24 12 24C5.37258 24 0 18.6274 0 12Z"
        fill="#FADCDC"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M16.7071 7.29289C17.0976 7.68342 17.0976 8.31658 16.7071 8.70711L13.4142 12L16.7071 15.2929C17.0976 15.6834 17.0976 16.3166 16.7071 16.7071C16.3166 17.0976 15.6834 17.0976 15.2929 16.7071L12 13.4142L8.70711 16.7071C8.31658 17.0976 7.68342 17.0976 7.29289 16.7071C6.90237 16.3166 6.90237 15.6834 7.29289 15.2929L10.5858 12L7.29289 8.70711C6.90237 8.31658 6.90237 7.68342 7.29289 7.29289C7.68342 6.90237 8.31658 6.90237 8.70711 7.29289L12 10.5858L15.2929 7.29289C15.6834 6.90237 16.3166 6.90237 16.7071 7.29289Z"
        fill="#E66A6A"
      />
    </svg>
  );
}

function DynamicPricingCard({
  plan,
  mostPopular = false,
}: {
  plan: Plans;
  mostPopular?: boolean;
}) {
  const { user } = useAuth(); // Add this hook
  const [isSubscribing, setIsSubscribing] = useState(false); // Add loading state
  const [error, setError] = useState<string | null>(null); // Add error state

  const isTherapistPlan = plan.role === "therapist";
  console.log("isTherapistPlan", isTherapistPlan);
  const isProfessional =
    plan.productName.toLowerCase().includes("professional") ||
    plan.productName.toLowerCase().includes("unlimited");

  // Add the subscription function from your price page
  const subscribe = async (priceId: string) => {
    try {
      setIsSubscribing(true);
      setError(null);

      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          priceId,
          userId: user?.id,
          email: user?.email,
        }),
      });

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error(
          "API endpoint returned HTML instead of JSON. Check if the endpoint exists."
        );
      }

      const data = await res.json();

      if (data.url) {
        // Redirect directly to Stripe checkout
        window.location.href = data.url;
      } else {
        throw new Error("No checkout URL received");
      }
    } catch (err) {
      console.error("Error during checkout:", err);
      setError(err instanceof Error ? err.message : "Checkout failed");
    } finally {
      setIsSubscribing(false);
    }
  };

  const handleGetStarted = () => {
    if (!user) {
      // If user is not logged in, redirect to login/signup
      window.location.href = "/login";
      return;
    }

    // If user is logged in, proceed with checkout
    subscribe(plan.priceId);
  };

  return (
    <div
      className={`relative flex flex-col rounded-2xl bg-white shadow-sm border border-gray-200 w-full max-w-md mx-auto ${
        mostPopular ? "z-10" : ""
      }`}
      aria-label={plan.productName}>
      {/* ...existing header code... */}
      <div
        className={`px-6 pt-8 pb-4 rounded-t-2xl ${
          isProfessional ? "bg-[#273445]" : "bg-white"
        }`}
        style={{ minHeight: "190px" }}>
        {mostPopular && (
          <>
            <span
              className="absolute -top-4 left-1/2 -translate-x-1/2 w-[162px] h-[37px] px-[36px] py-[10px] bg-[#7591B0] text-white text-xs font-semibold rounded-[12px] opacity-100 shadow"
              role="status">
              Most Popular
            </span>
            <Image
              src="/images/price-batch.svg"
              alt="most popular"
              width={152}
              height={37}
              className="absolute -top-8 right-[-15%] -translate-x-1/2 transform rotate-[-10deg] hidden md:block"
            />
          </>
        )}
        {isProfessional && plan.role == "therapist" && (
          <Image
            src="/images/price-batch-pro.svg"
            alt="professional plan"
            width={165}
            height={95}
            className="absolute top-[130px] right-[-15%] h-[100px] w-[100px] md:h-[95px] md:w-[165px] -translate-x-1/2 md:-translate-x-1/12 hidden md:block"
          />
        )}
        <h3
          className={`text-2xl font-bold text-center ${
            isProfessional ? "text-white" : "text-gray-900"
          }`}>
          {plan.productName}
        </h3>
        <p
          className={`text-center mt-1 mb-2 ${
            isProfessional ? "text-white" : "text-gray-500"
          }`}>
          {plan.description}
        </p>
        <div className="text-center mt-2">
          <span
            className={`text-4xl font-extrabold ${
              isProfessional ? "text-white" : "text-gray-900"
            }`}>
            ${plan.amount / 100}
          </span>
          <span
            className={`text-lg font-medium ml-1 ${
              isProfessional ? "text-white" : "text-gray-600"
            }`}>
            /{plan.interval}
          </span>
        </div>
      </div>
      {!isProfessional && <div className="border-b border-gray-200 mb-4" />}
      <div className="px-6 pb-8 flex flex-col flex-1">
        <ul className="flex flex-col gap-3 mb-6 mt-3">
          {plan.features.map((feature, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2 text-gray-700 text-base">
              <CheckIcon />
              <span>{feature.name}</span>
            </li>
          ))}
        </ul>

        {/* Show error message if checkout fails */}
        {error && (
          <div className="mb-3 p-2 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
            {error}
          </div>
        )}

        {/* Updated button with direct Stripe checkout */}
        <button
          className={`mt-auto w-full rounded-lg border ${
            isProfessional
              ? "bg-[#273445] text-white border-[#273445] hover:bg-[#1a222a]"
              : mostPopular
              ? "bg-[#7591B0] text-white border-[#7591B0] hover:bg-[#6580a0]"
              : "border-[#7591B0] text-[#535862] hover:bg-gray-50"
          } font-normal py-3 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 ${
            isSubscribing ? "opacity-50 cursor-not-allowed" : ""
          }`}
          type="button"
          disabled={isSubscribing}
          onClick={handleGetStarted}>
          {isSubscribing ? (
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
              Processing...
            </div>
          ) : (
            "Get Started"
          )}
        </button>
      </div>
    </div>
  );
}

// Static pricing card (fallback)
function PricingCard({
  plan,
  mostPopular = false,
}: {
  plan: (typeof plansIndividuals)[0] | (typeof planTherapist)[0];
  mostPopular?: boolean;
}) {
  const handleGetStarted = () => {
    // For static plans, you might want to redirect to login or a specific page
    // Since these don't have priceId, redirect to the price page for now
    window.location.href = "/price";
  };

  return (
    <div
      className={`relative flex flex-col rounded-2xl bg-white shadow-sm border border-gray-200 w-full max-w-md mx-auto ${
        mostPopular ? "z-10" : ""
      }`}
      aria-label={plan.title}>
      {/* ...existing code... */}
      <div className="px-6 pb-8 flex flex-col flex-1">
        <ul className="flex flex-col gap-3 mb-6 mt-3">
          {plan.features.map((feature, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2 text-gray-700 text-base">
              {(plan.title === "Sprixle Free" || plan.title === "Connect") &&
              idx >= 3 ? (
                <CrossIcon />
              ) : (
                <CheckIcon />
              )}
              <span>{feature}</span>
            </li>
          ))}
        </ul>
        <button
          className={`mt-auto w-full rounded-lg border ${
            plan.title === "Sprixle Professional"
              ? "bg-[#273445] text-white border-[#273445] hover:bg-[#1a222a]"
              : mostPopular
              ? "bg-[#7591B0] text-white border-[#7591B0] hover:bg-[#7591B0]"
              : "border-[#7591B0] text-[#535862] hover:bg-gray-50"
          } font-normal py-2 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2`}
          type="button"
          onClick={handleGetStarted}>
          {plan.button}
        </button>
      </div>
    </div>
  );
}

export function PricingSection() {
  const [plans, setPlans] = useState<Plans[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();
  
  // Fetch plans from your existing API
  useEffect(() => {
    const fetchPlans = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch("/api/plans");

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const contentType = response.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) {
          throw new Error("Response is not JSON");
        }

        const data = await response.json();
        setPlans(data);
      } catch (err) {
        console.error("Error fetching plans:", err);
        setError(err instanceof Error ? err.message : "Failed to load plans");
      } finally {
        setLoading(false);
      }
    };

    fetchPlans();
  }, []);

  // Separate plans by role
  const individualPlans = plans.filter(
    (plan) => plan.role === "client" && plan.active === true
  );

  const therapistPlans = plans.filter(
    (plan) => plan.role === "therapist" && plan.active === true
  );

  // Loading state
  if (loading) {
    return (
      <section className="w-full bg-[#f8f9fb] py-16 px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center text-gray-900 mb-2 font-['Abhaya_Libre']">
            Sprixle Pricing (Launch Edition)
          </h2>
          <p className="text-center text-gray-500 mb-10 text-lg">
            Choose the plan that fits your wellness journey.
          </p>
          <div className="flex flex-col md:flex-row gap-6 md:gap-8 justify-center mb-14">
            <PricingCardSkeleton />
            <PricingCardSkeleton />
          </div>
        </div>
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center text-gray-900 mb-2 font-['Abhaya_Libre']">
            Therapist Plans
          </h2>
          <p className="text-center text-gray-500 mb-10 text-lg">
            Choose the plan that fits your practice.
          </p>
          <div className="flex flex-col md:flex-row gap-6 md:gap-8 justify-center mb-14">
            <PricingCardSkeleton />
            <PricingCardSkeleton />
          </div>
        </div>
      </section>
    );
  }

  // Error state - fallback to static plans
  if (error) {
    console.warn("Using fallback pricing due to error:", error);
  }

  return (
    <section className="w-full bg-[#f8f9fb] py-16 px-4">
      {user?.user_metadata?.role === "client" && (
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center text-gray-900 mb-2 font-['Abhaya_Libre']">
            Sprixle Pricing (Launch Edition)
          </h2>
          <p className="text-center text-gray-500 mb-10 text-lg">
            Choose the plan that fits your wellness journey.
          </p>
          <div className="flex flex-col md:flex-row gap-6 md:gap-8 justify-center mb-14">
            {!error && individualPlans.length > 0 ? (
              // Show dynamic individual plans
              individualPlans.map(
                (plan) =>
                  plan.role == "client" && (
                    <DynamicPricingCard
                      key={plan.priceId}
                      plan={plan}
                      mostPopular={plan.popular}
                    />
                  )
              )
            ) : (
              // Fallback to static individual plans
              <>
                <PricingCard plan={plansIndividuals[0]} />
                <PricingCard plan={plansIndividuals[1]} mostPopular />
              </>
            )}
          </div>
        </div>
      )}

      {user?.user_metadata?.role === "therapist" && (
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center text-gray-900 mb-2 font-['Abhaya_Libre']">
            Therapist Plans
          </h2>
          <p className="text-center text-gray-500 mb-10 text-lg">
            Choose the plan that fits your practice.
          </p>
          <div className="flex flex-col md:flex-row gap-6 md:gap-8 justify-center mb-14">
            {!error && therapistPlans.length > 0 ? (
              // Show dynamic therapist plans
              therapistPlans.map((plan) => (
                <DynamicPricingCard
                  key={plan.priceId}
                  plan={plan}
                  mostPopular={plan.popular}
                />
              ))
            ) : (
              // Fallback to static therapist plans
              <>
                <PricingCard plan={planTherapist[1]} />
                <PricingCard plan={planTherapist[0]} />
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export default PricingSection;
