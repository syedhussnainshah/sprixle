"use client";
import React, { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";

// const therapistPlans = [
//   {
//     id: "connect",
//     name: "Connect",
//     subTitle: "Stay Informed",
//     price: "$29",
//     period: "per month",
//     description:
//       "Perfect for therapists just getting started with group sessions and client management.",
//     features: [
//       "View journaling summaries and tone trends",
//       "AI-generated weekly summaries",
//       "Basic therapist dashboard",
//       "1 prompt assignment per month",
//       "Preview Client Insights",
//     ],
//     buttonText: "Get Started",
//     buttonStyle:
//       "border border-[#7591B0] text-[#535862] text-[16px] font-[400]",
//     popular: false,
//   },
//   {
//     id: "engage",
//     name: "Engage",
//     subTitle: "Stay Informed",
//     price: "$59",
//     period: "per month",
//     description:
//       "Ideal for growing practices with enhanced features and expanded client capacity.",
//     features: [
//       "Full insight dashboard with tone graphs &heatmaps",
//       "AI suggestions by theoretical orientation (CBT, Narrative, etc.)",
//       "Unlimited prompt assignments &goal-tracking.",
//       "Export client reports (PDF.CSV)",
//       "Secure encrypted messaging",
//       "AI Thought Partner Chat",
//       "Profile in therapist directory",
//     ],
//     buttonText: "Get Started",
//     buttonStyle: "bg-[#7591B0] text-white hover:bg-[#6B85A5]",
//     popular: true,
//   },
//   {
//     id: "expand",
//     name: "Expand",
//     subTitle: "Stay Informed",
//     price: "$99",
//     period: "per month",
//     description:
//       "Comprehensive solution for established practices requiring advanced features.",
//     features: [
//       "Everything in Engage, Plus",
//       "Group journaling facilitation & moderation",
//       "Custom prompt library uploads",
//       "Enhanced therapists profile customization",
//       "Private client notes (encrypted)",
//       "Advanced AI Thought Partner with memory",
//       "Early-access experimental tools",
//       "Advanced analytics & session planning",
//     ],
//     buttonText: "Contact Sales",
//     buttonStyle: "border border-gray-300 text-gray-700 hover:bg-gray-50",
//     popular: false,
//   },
// ];
interface Plans {
  priceId: string;
  productName: string;
  description: string;
  amount: number;
  interval: string;
  features: [
    {
      name: string;
    }
  ];
  popular: boolean;
}

const comparisonFeatures = [
  {
    category: "Core Features",
    features: [
      {
        name: "Dashboard access",
        connect: true,
        engage: true,
        expand: true,
      },
      {
        name: "View journaling summaries & tone trends",
        connect: true,
        engage: true,
        expand: true,
      },
      {
        name: "AI-generated weekly summaries",
        connect: true,
        engage: true,
        expand: true,
      },
      {
        name: "Prompt assignments",
        connect: "1/month",
        engage: true,
        expand: true,
      },
      {
        name: "Full insight dashboard with graphs",
        connect: false,
        engage: true,
        expand: true,
      },
      {
        name: "AI suggestions by theoretical orientation",
        connect: false,
        engage: true,
        expand: true,
      },
      {
        name: "Goal-tracking tools",
        connect: false,
        engage: true,
        expand: true,
      },
      {
        name: "Export client reports (PDF/CSV)",
        connect: false,
        engage: true,
        expand: true,
      },
      {
        name: "Secure encrypted messaging",
        connect: false,
        engage: true,
        expand: true,
      },
      {
        name: "AI Thought Partner Chat",
        connect: false,
        engage: "Basic",
        expand: "Advanced with memory",
      },
      {
        name: "Therapist profile in directory",
        connect: false,
        engage: "Basic",
        expand: "Advanced with memory",
      },
      {
        name: "Group journaling & moderation",
        connect: false,
        engage: false,
        expand: true,
      },
      {
        name: "Custom prompt library",
        connect: false,
        engage: false,
        expand: true,
      },
      {
        name: "Private client notes (encrypted)",
        connect: false,
        engage: false,
        expand: true,
      },
      {
        name: "Early-access experimental tools",
        connect: false,
        engage: false,
        expand: true,
      },
      {
        name: "Priority tech support",
        connect: false,
        engage: true,
        expand: true,
      },
    ],
  },
];

const faqs = [
  {
    question: "Not sure which plan is right?",
    answer:
      "All plans include end-to-end encryption, HIPAA compliance, and secure data handling. Start with Connect and upgrade anytime as your practice grows.",
  },
];

export default function PricePage() {
  const [plans, setPlans] = useState([] as Plans[]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubscribing, setIsSubscribing] = useState(false);
  // I want to call useAuth to get user current authenticated user
  const { user } = useAuth();

  const getPlans = async () => {
    try {
      setIsLoading(true);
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
      console.log("data", data);
      setPlans(data);
    } catch (err) {
      console.error("Error fetching plans:", err);
      setError(err instanceof Error ? err.message : "Failed to load plans");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getPlans();
  }, []);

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

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-gray-50 py-16 px-4">
        <div className="max-w-6xl mx-auto text-center flex flex-col items-center gap-[21px]">
          <h1 className="text-[60px] font-bold text-[#181D27]">
            Therapist Plans
          </h1>
          <p className="text-[30px] text-[#181D27] font-[600]">
            Connect, Engage, Expand,
          </p>
          <p className="text-[#535862] text-[20px] font-[400] max-w-[672px] text-center">
            Choose the plan that fits your practice. From basic client
            monitoring to advanced AI-powered insights and group facilitation.
          </p>
        </div>
      </div>

      {/* Pricing Cards */}
      <div className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          {isLoading ? (
            <div className="flex justify-center items-center min-h-[400px]">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#7591B0]"></div>
            </div>
          ) : error ? (
            <div className="text-center py-16">
              <div className="text-red-500 text-lg mb-4">{error}</div>
              <button
                onClick={getPlans}
                className="bg-[#7591B0] text-white px-6 py-3 rounded-lg hover:bg-[#6B85A5] transition-colors">
                Try Again
              </button>
            </div>
          ) : plans.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-gray-500 text-lg">
                No plans available at the moment.
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {plans.map((plan) => (
                <div
                  key={plan.priceId}
                  className={`relative bg-white rounded-2xl shadow-lg border-2 px-[27px] py-[25px] flex flex-col justify-between ${
                    plan.popular ? "border-[#7591B0]" : "border-[#D9D9D9]"
                  }`}>
                  <div>
                    {plan.popular && (
                      <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                        <span className="bg-[#7591B0] text-white px-6 py-2 rounded-full text-sm font-semibold">
                          Most Popular
                        </span>
                      </div>
                    )}

                    <div className="mb-[14px]">
                      <h3 className="text-2xl font-bold text-gray-900 mb-1">
                        {plan.productName}
                      </h3>
                      <h5 className="font-[600] text-[16px] text-[#535862] mb-[17px]">
                        {plan.description}
                      </h5>
                      <div className="mb-4">
                        <span className="text-[47px] font-bold text-[#181D27]">
                          ${plan.amount / 100}
                        </span>
                        <span className="text-[16px] font-[600] text-[#535862] ml-2">
                          /{plan.interval}
                        </span>
                      </div>
                      {/* <p className="text-gray-600 text-sm">{plan.description}</p> */}
                    </div>

                    <ul className="space-y-3">
                      {plan.features.map((feature, index) => (
                        <li key={index} className="flex items-start gap-[10px]">
                          <svg
                            width="25"
                            height="25"
                            viewBox="0 0 25 25"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg">
                            <path
                              d="M0 12.2718C0 5.49427 5.49427 0 12.2718 0C19.0493 0 24.5436 5.49427 24.5436 12.2718C24.5436 19.0493 19.0493 24.5436 12.2718 24.5436C5.49427 24.5436 0 19.0493 0 12.2718Z"
                              fill="#DCFAE6"
                            />
                            <path
                              fillRule="evenodd"
                              clipRule="evenodd"
                              d="M17.4836 7.55751L10.1614 14.624L8.21838 12.548C7.86045 12.2106 7.29799 12.1901 6.88893 12.4765C6.4901 12.773 6.37761 13.2946 6.62304 13.7139L8.92401 17.4568C9.14899 17.8045 9.5376 18.0192 9.97734 18.0192C10.3966 18.0192 10.7955 17.8045 11.0204 17.4568C11.3886 16.9761 18.4142 8.60061 18.4142 8.60061C19.3346 7.65977 18.2199 6.83143 17.4836 7.54728V7.55751Z"
                              fill="#079455"
                            />
                          </svg>

                          <span className="text-gray-700 text-sm">
                            {feature.name}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    onClick={() => subscribe(plan.priceId)}
                    disabled={isSubscribing}
                    className={`mt-10 w-full py-3 px-6 rounded-xl border border-[#7591B0] text-[#535862] text-[16px] font-[400] transition-all duration-200 ${
                      plan.popular
                        ? "bg-[#7591B0] text-white hover:bg-[#6B85A5]"
                        : "hover:bg-gray-50"
                    } ${isSubscribing ? "opacity-50 cursor-not-allowed" : ""}`}>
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
              ))}
            </div>
          )}
        </div>

        {/* Show error message for checkout errors */}
        {error && !isLoading && (
          <div className="flex justify-center mt-4">
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              {error}
            </div>
          </div>
        )}

        <div className="flex flex-col justify-center items-center mt-[39px]">
          <p className="font-[400] text-[13px] text-[#535862] mb-1">
            All plans include secure payment processing via Stripe
          </p>
          <p className="font-[400] text-[13px] text-[#535862]">
            Cancel anytime • Billing in USD • Multi-language support
            (English/Spanish)
          </p>
        </div>
      </div>

      {/* FAQ Section */}
      <div className="bg-[#273445] py-16 px-4">
        <div className="">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="flex flex-col items-center text-white rounded-lg p-8 text-center">
              <div className="flex justify-center mb-4">
                <div className=" flex items-center justify-center">
                  <svg
                    width="133"
                    height="133"
                    viewBox="0 0 133 133"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg">
                    <g filter="url(#filter0_dddi_2105_4271)">
                      <g clip-path="url(#clip0_2105_4271)">
                        <path
                          d="M10.5 51.8C10.5 36.1185 10.5 28.2778 13.5518 22.2883C16.2363 17.0197 20.5197 12.7363 25.7883 10.0518C31.7778 7 39.6185 7 55.3 7H77.7C93.3815 7 101.222 7 107.212 10.0518C112.48 12.7363 116.764 17.0197 119.448 22.2883C122.5 28.2778 122.5 36.1185 122.5 51.8V74.2C122.5 89.8815 122.5 97.7222 119.448 103.712C116.764 108.98 112.48 113.264 107.212 115.948C101.222 119 93.3815 119 77.7 119H55.3C39.6185 119 31.7778 119 25.7883 115.948C20.5197 113.264 16.2363 108.98 13.5518 103.712C10.5 97.7222 10.5 89.8815 10.5 74.2V51.8Z"
                          fill="white"
                        />
                        <path
                          d="M10.5 51.8C10.5 36.1185 10.5 28.2778 13.5518 22.2883C16.2363 17.0197 20.5197 12.7363 25.7883 10.0518C31.7778 7 39.6185 7 55.3 7H77.7C93.3815 7 101.222 7 107.212 10.0518C112.48 12.7363 116.764 17.0197 119.448 22.2883C122.5 28.2778 122.5 36.1185 122.5 51.8V74.2C122.5 89.8815 122.5 97.7222 119.448 103.712C116.764 108.98 112.48 113.264 107.212 115.948C101.222 119 93.3815 119 77.7 119H55.3C39.6185 119 31.7778 119 25.7883 115.948C20.5197 113.264 16.2363 108.98 13.5518 103.712C10.5 97.7222 10.5 89.8815 10.5 74.2V51.8Z"
                          fill="url(#paint0_linear_2105_4271)"
                          fill-opacity="0.06"
                        />
                        <path
                          d="M46.0889 55.4023C44.9068 56.3621 43.462 65.8191 43.5378 67.7994C44.1945 84.8492 57.607 86.491 68.5744 94.2909C75.071 98.9133 76.3744 106.708 70.8629 112.77C70.1556 113.548 69.0695 113.695 68.8169 114.508C81.8202 113.478 93.6363 97.6302 86.5941 85.3695C81.416 76.3521 62.093 69.2897 53.2119 62.6769C49.7616 60.1106 49.6504 59.1053 47.2407 56.0439C46.9982 55.7357 46.9275 54.7304 46.094 55.4074L46.0889 55.4023Z"
                          fill="#6E9CD0"
                        />
                        <path
                          d="M39.6787 77.1209C35.2483 64.3954 37.1528 53.9231 48.6102 46.406C59.4514 39.2931 73.6216 33.5846 83.7909 26.017C86.4228 24.0569 88.7871 21.329 90.4441 18.5303C94.344 24.3903 94.142 34.1858 91.1412 40.4399C88.5648 45.8099 85.0235 47.7953 80.2395 50.7556C67.0189 58.9445 51.5605 64.8147 41.0982 76.2772C40.6486 76.7723 40.6335 77.3532 39.6787 77.1209Z"
                          fill="#7591B0"
                        />
                        <path
                          d="M49.8885 39.7922C54.7515 39.7922 58.6938 35.8499 58.6938 30.9869C58.6938 26.1239 54.7515 22.1816 49.8885 22.1816C45.0255 22.1816 41.0833 26.1239 41.0833 30.9869C41.0833 35.8499 45.0255 39.7922 49.8885 39.7922Z"
                          fill="#EC866C"
                        />
                        <path
                          d="M31.3076 60.8984C32.3232 60.8984 33.1464 60.0751 33.1464 59.0596C33.1464 58.044 32.3232 57.2207 31.3076 57.2207C30.292 57.2207 29.4688 58.044 29.4688 59.0596C29.4688 60.0751 30.292 60.8984 31.3076 60.8984Z"
                          fill="#7591B0"
                        />
                        <path
                          d="M30.457 68.0781C31.4726 68.0781 32.2959 67.2548 32.2959 66.2392C32.2959 65.2237 31.4726 64.4004 30.457 64.4004C29.4414 64.4004 28.6182 65.2237 28.6182 66.2392C28.6182 67.2548 29.4414 68.0781 30.457 68.0781Z"
                          fill="#7591B0"
                        />
                        <path
                          d="M32.125 75.3076C33.1406 75.3076 33.9638 74.4843 33.9638 73.4687C33.9638 72.4532 33.1406 71.6299 32.125 71.6299C31.1094 71.6299 30.2861 72.4532 30.2861 73.4687C30.2861 74.4843 31.1094 75.3076 32.125 75.3076Z"
                          fill="#7591B0"
                        />
                        <path
                          d="M36.3286 82.1923C37.3442 82.1923 38.1674 81.3691 38.1674 80.3535C38.1674 79.3379 37.3442 78.5146 36.3286 78.5146C35.313 78.5146 34.4897 79.3379 34.4897 80.3535C34.4897 81.3691 35.313 82.1923 36.3286 82.1923Z"
                          fill="#7591B0"
                        />
                        <path
                          d="M42.6897 86.9843C43.7052 86.9843 44.5285 86.1611 44.5285 85.1455C44.5285 84.1299 43.7052 83.3066 42.6897 83.3066C41.6741 83.3066 40.8508 84.1299 40.8508 85.1455C40.8508 86.1611 41.6741 86.9843 42.6897 86.9843Z"
                          fill="#7591B0"
                        />
                        <path
                          d="M49.7822 91.3447C50.7978 91.3447 51.6211 90.5214 51.6211 89.5058C51.6211 88.4903 50.7978 87.667 49.7822 87.667C48.7666 87.667 47.9434 88.4903 47.9434 89.5058C47.9434 90.5214 48.7666 91.3447 49.7822 91.3447Z"
                          fill="#7591B0"
                        />
                        <path
                          d="M56.8242 95.6621C57.8398 95.6621 58.6631 94.8388 58.6631 93.8232C58.6631 92.8077 57.8398 91.9844 56.8242 91.9844C55.8086 91.9844 54.9854 92.8077 54.9854 93.8232C54.9854 94.8388 55.8086 95.6621 56.8242 95.6621Z"
                          fill="#7591B0"
                        />
                        <path
                          d="M62.706 100.328C63.7216 100.328 64.5449 99.5048 64.5449 98.4892C64.5449 97.4737 63.7216 96.6504 62.706 96.6504C61.6905 96.6504 60.8672 97.4737 60.8672 98.4892C60.8672 99.5048 61.6905 100.328 62.706 100.328Z"
                          fill="#7591B0"
                        />
                        <path
                          d="M66.9783 106.945C67.9938 106.945 68.8171 106.122 68.8171 105.106C68.8171 104.091 67.9938 103.268 66.9783 103.268C65.9627 103.268 65.1394 104.091 65.1394 105.106C65.1394 106.122 65.9627 106.945 66.9783 106.945Z"
                          fill="#7591B0"
                        />
                        <path
                          d="M90.6113 85.1266C90.6113 85.1266 90.192 71.0877 107.302 76.8366C107.302 76.8366 107.56 90.6482 90.6113 85.1266Z"
                          fill="#EC866C"
                        />
                        <path
                          d="M88.3529 85.3859C88.3529 85.3859 80.5551 76.7927 88.3529 64.9242C88.3529 64.9242 94.5969 57.2626 108.181 54.8428C108.181 54.8428 111.293 64.6584 100.179 70.6094C100.179 70.6094 90.6767 73.5899 88.3478 85.3909L88.3529 85.3859Z"
                          fill="#EC866C"
                        />
                        <path
                          d="M94.8147 64.9229C94.8147 64.9229 84.9734 75.4982 88.348 85.3846"
                          stroke="white"
                          stroke-width="0.799891"
                          stroke-miterlimit="10"
                        />
                        <path
                          d="M90.6104 85.1278C90.6104 85.1278 96.583 79.715 102.413 78.9219"
                          stroke="white"
                          stroke-width="0.799891"
                          stroke-miterlimit="10"
                        />
                        <path
                          d="M69.5131 114.381C89.9988 101.037 75.3863 79.5331 65.5193 70.4492C82.622 77.591 88.0724 84.7798 89.0121 92.7674C87.8844 108.742 75.4646 113.676 69.5131 114.381Z"
                          fill="#63D3FF"
                        />
                        <path
                          d="M93.006 28.3965C62.7473 45.6872 55.8091 59.7202 56.1223 64.5754C57.4379 63.4477 73.8985 54.6301 82.1993 50.0098C93.4758 43.1969 94.024 32.3119 93.006 28.3965Z"
                          fill="#637F9E"
                        />
                      </g>
                      <path
                        d="M55.2998 7.34961H77.7002C85.5464 7.34961 91.4101 7.35045 96.0615 7.73047C100.709 8.11017 104.116 8.86678 107.053 10.3633C112.255 13.0142 116.486 17.2446 119.137 22.4473C120.633 25.3844 121.39 28.7912 121.77 33.4385C122.15 38.0899 122.15 43.9536 122.15 51.7998V74.2002C122.15 82.0464 122.15 87.9101 121.77 92.5615C121.39 97.2088 120.633 100.616 119.137 103.553C116.486 108.755 112.255 112.986 107.053 115.637C104.116 117.133 100.709 117.89 96.0615 118.27C91.4101 118.65 85.5464 118.65 77.7002 118.65H55.2998C47.4536 118.65 41.5899 118.65 36.9385 118.27C32.2912 117.89 28.8844 117.133 25.9473 115.637C20.7446 112.986 16.5142 108.755 13.8633 103.553C12.3668 100.616 11.6102 97.2088 11.2305 92.5615C10.8505 87.9101 10.8496 82.0464 10.8496 74.2002V51.7998C10.8496 43.9536 10.8505 38.0899 11.2305 33.4385C11.6102 28.7912 12.3668 25.3844 13.8633 22.4473C16.5142 17.2446 20.7446 13.0142 25.9473 10.3633C28.8844 8.86678 32.2912 8.11017 36.9385 7.73047C41.5899 7.35045 47.4536 7.34961 55.2998 7.34961Z"
                        stroke="#0A0D12"
                        stroke-opacity="0.12"
                        stroke-width="0.7"
                      />
                    </g>
                    <defs>
                      <filter
                        id="filter0_dddi_2105_4271"
                        x="0"
                        y="0"
                        width="133"
                        height="133"
                        filterUnits="userSpaceOnUse"
                        color-interpolation-filters="sRGB">
                        <feFlood
                          flood-opacity="0"
                          result="BackgroundImageFix"
                        />
                        <feColorMatrix
                          in="SourceAlpha"
                          type="matrix"
                          values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
                          result="hardAlpha"
                        />
                        <feOffset dy="3.5" />
                        <feGaussianBlur stdDeviation="3.5" />
                        <feColorMatrix
                          type="matrix"
                          values="0 0 0 0 0.0392157 0 0 0 0 0.0509804 0 0 0 0 0.0705882 0 0 0 0.06 0"
                        />
                        <feBlend
                          mode="normal"
                          in2="BackgroundImageFix"
                          result="effect1_dropShadow_2105_4271"
                        />
                        <feColorMatrix
                          in="SourceAlpha"
                          type="matrix"
                          values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
                          result="hardAlpha"
                        />
                        <feOffset dy="3.5" />
                        <feGaussianBlur stdDeviation="5.25" />
                        <feColorMatrix
                          type="matrix"
                          values="0 0 0 0 0.0392157 0 0 0 0 0.0509804 0 0 0 0 0.0705882 0 0 0 0.1 0"
                        />
                        <feBlend
                          mode="normal"
                          in2="effect1_dropShadow_2105_4271"
                          result="effect2_dropShadow_2105_4271"
                        />
                        <feColorMatrix
                          in="SourceAlpha"
                          type="matrix"
                          values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
                          result="hardAlpha"
                        />
                        <feMorphology
                          radius="1.75"
                          operator="erode"
                          in="SourceAlpha"
                          result="effect3_dropShadow_2105_4271"
                        />
                        <feOffset dy="3.5" />
                        <feGaussianBlur stdDeviation="1.75" />
                        <feComposite in2="hardAlpha" operator="out" />
                        <feColorMatrix
                          type="matrix"
                          values="0 0 0 0 0.0392157 0 0 0 0 0.0509804 0 0 0 0 0.0705882 0 0 0 0.13 0"
                        />
                        <feBlend
                          mode="normal"
                          in2="effect2_dropShadow_2105_4271"
                          result="effect3_dropShadow_2105_4271"
                        />
                        <feBlend
                          mode="normal"
                          in="SourceGraphic"
                          in2="effect3_dropShadow_2105_4271"
                          result="shape"
                        />
                        <feColorMatrix
                          in="SourceAlpha"
                          type="matrix"
                          values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
                          result="hardAlpha"
                        />
                        <feOffset dy="-1.75" />
                        <feGaussianBlur stdDeviation="0.875" />
                        <feComposite
                          in2="hardAlpha"
                          operator="arithmetic"
                          k2="-1"
                          k3="1"
                        />
                        <feColorMatrix
                          type="matrix"
                          values="0 0 0 0 0.0392157 0 0 0 0 0.0509804 0 0 0 0 0.0705882 0 0 0 0.1 0"
                        />
                        <feBlend
                          mode="normal"
                          in2="shape"
                          result="effect4_innerShadow_2105_4271"
                        />
                      </filter>
                      <linearGradient
                        id="paint0_linear_2105_4271"
                        x1="66.5"
                        y1="7"
                        x2="66.5"
                        y2="119"
                        gradientUnits="userSpaceOnUse">
                        <stop stop-color="white" />
                        <stop offset="1" stop-color="#0A0D12" />
                      </linearGradient>
                      <clipPath id="clip0_2105_4271">
                        <path
                          d="M10.5 51.8C10.5 36.1185 10.5 28.2778 13.5518 22.2883C16.2363 17.0197 20.5197 12.7363 25.7883 10.0518C31.7778 7 39.6185 7 55.3 7H77.7C93.3815 7 101.222 7 107.212 10.0518C112.48 12.7363 116.764 17.0197 119.448 22.2883C122.5 28.2778 122.5 36.1185 122.5 51.8V74.2C122.5 89.8815 122.5 97.7222 119.448 103.712C116.764 108.98 112.48 113.264 107.212 115.948C101.222 119 93.3815 119 77.7 119H55.3C39.6185 119 31.7778 119 25.7883 115.948C20.5197 113.264 16.2363 108.98 13.5518 103.712C10.5 97.7222 10.5 89.8815 10.5 74.2V51.8Z"
                          fill="white"
                        />
                      </clipPath>
                    </defs>
                  </svg>
                </div>
              </div>
              <h3 className="text-[45px] font-bold text-[#F7F9FC] mb-4">
                {faq.question}
              </h3>
              <p className="text-[22px] font-[400] text-[#F7F9FC] mb-6 max-w-[825px]">
                {faq.answer}
              </p>
              <button className="bg-[#7591B0] text-[18px] text-white px-8 py-3 rounded-lg font-semibold hover:bg-[#6B85A5] transition-colors ">
                Get Started
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Comparison Table */}
      <div className="py-[91px] px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-[50px] font-bold text-center text-[#181D27]">
            Compare Plans
          </h2>
          <h4 className="text-[20px] text-[#535862] font-[400] text-center">
            See what’s included in each tier
          </h4>

          <div className="bg-[#FFFFFF] rounded-xl shadow-lg overflow-hidden mt-[33px] border border-[#D9D9D9]">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-[#FFFFFF]">
                    <th className="text-left text-[20px] py-4 px-6 font-semibold text-[#181D27]">
                      Features
                    </th>
                    <th className="text-center text-[22px] py-4 px-6 font-semibold text-[#181D27]">
                      Connect
                      <br />
                      <span className="text-[20px] font-[600] text-[#535862]">
                        $29/mo
                      </span>
                    </th>
                    <th className="text-center text-[22px] py-4 px-6 font-semibold text-[#181D27]">
                      Engage
                      <br />
                      <span className="text-[20px] font-[600] text-[#535862]">
                        $59/mo
                      </span>
                    </th>
                    <th className="text-center text-[22px] py-4 px-6 font-semibold text-[#181D27]">
                      Expand
                      <br />
                      <span className="text-[20px] font-[600] text-[#535862]">
                        $99/mo
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {comparisonFeatures[0].features.map((feature, index) => (
                    <tr
                      key={index}
                      className={
                        index % 2 === 0
                          ? "bg-[#E6F5F0] border border-[#D9D9D9]"
                          : "bg-white"
                      }>
                      <td className="py-3 px-6 text-gray-900 font-medium">
                        {feature.name}
                      </td>
                      <td className="py-3 px-6 text-center flex justify-center items-center">
                        {typeof feature.connect === "boolean" ? (
                          feature.connect ? (
                            <svg
                              width="16"
                              height="13"
                              viewBox="0 0 16 13"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg">
                              <path
                                d="M4.98771 12.0123C4.85637 12.0124 4.7263 11.9866 4.60497 11.9364C4.48364 11.8861 4.37344 11.8123 4.28071 11.7193L0.280712 7.71929C0.0985542 7.53069 -0.00224062 7.27808 3.78025e-05 7.01589C0.00231622 6.75369 0.107485 6.50288 0.292894 6.31747C0.478302 6.13206 0.729114 6.02689 0.991311 6.02461C1.25351 6.02234 1.50611 6.12313 1.69471 6.30529L4.98771 9.59819L14.2807 0.305288C14.373 0.209778 14.4833 0.133596 14.6053 0.0811869C14.7273 0.0287779 14.8585 0.00119157 14.9913 3.77571e-05C15.1241 -0.00111606 15.2558 0.0241854 15.3787 0.0744663C15.5016 0.124747 15.6132 0.199 15.7071 0.292893C15.801 0.386786 15.8753 0.498438 15.9255 0.621334C15.9758 0.744231 16.0011 0.87591 16 1.00869C15.9988 1.14147 15.9712 1.27269 15.9188 1.39469C15.8664 1.5167 15.7902 1.62704 15.6947 1.71929L5.69471 11.7193C5.60198 11.8123 5.49179 11.8861 5.37045 11.9364C5.24912 11.9866 5.11905 12.0124 4.98771 12.0123Z"
                                fill="#7591B0"
                              />
                            </svg>
                          ) : (
                            <svg
                              width="14"
                              height="14"
                              viewBox="0 0 14 14"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg">
                              <path
                                d="M1.99163 0.341706C1.53601 -0.113902 0.797325 -0.113902 0.341706 0.341706C-0.113902 0.797325 -0.113902 1.53601 0.341706 1.99163L5.35011 7.00001L0.341706 12.0084C-0.113902 12.464 -0.113902 13.2027 0.341706 13.6583C0.797325 14.1139 1.53601 14.1139 1.99163 13.6583L7.00001 8.64992L12.0084 13.6583C12.464 14.1139 13.2027 14.1139 13.6583 13.6583C14.1139 13.2027 14.1139 12.464 13.6583 12.0084L8.64992 7.00001L13.6583 1.99163C14.1139 1.53601 14.1139 0.797325 13.6583 0.341706C13.2027 -0.113902 12.464 -0.113902 12.0084 0.341706L7.00001 5.35011L1.99163 0.341706Z"
                                fill="#D0D5DD"
                              />
                            </svg>
                          )
                        ) : (
                          <span className="text-gray-700 text-sm">
                            {feature.connect}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-6 text-center ">
                        <div className="flex justify-center items-center">
                          {typeof feature.engage === "boolean" ? (
                            feature.engage ? (
                              <svg
                                width="16"
                                height="13"
                                viewBox="0 0 16 13"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg">
                                <path
                                  d="M4.98771 12.0123C4.85637 12.0124 4.7263 11.9866 4.60497 11.9364C4.48364 11.8861 4.37344 11.8123 4.28071 11.7193L0.280712 7.71929C0.0985542 7.53069 -0.00224062 7.27808 3.78025e-05 7.01589C0.00231622 6.75369 0.107485 6.50288 0.292894 6.31747C0.478302 6.13206 0.729114 6.02689 0.991311 6.02461C1.25351 6.02234 1.50611 6.12313 1.69471 6.30529L4.98771 9.59819L14.2807 0.305288C14.373 0.209778 14.4833 0.133596 14.6053 0.0811869C14.7273 0.0287779 14.8585 0.00119157 14.9913 3.77571e-05C15.1241 -0.00111606 15.2558 0.0241854 15.3787 0.0744663C15.5016 0.124747 15.6132 0.199 15.7071 0.292893C15.801 0.386786 15.8753 0.498438 15.9255 0.621334C15.9758 0.744231 16.0011 0.87591 16 1.00869C15.9988 1.14147 15.9712 1.27269 15.9188 1.39469C15.8664 1.5167 15.7902 1.62704 15.6947 1.71929L5.69471 11.7193C5.60198 11.8123 5.49179 11.8861 5.37045 11.9364C5.24912 11.9866 5.11905 12.0124 4.98771 12.0123Z"
                                  fill="#7591B0"
                                />
                              </svg>
                            ) : (
                              <svg
                                className="w-5 h-5 text-gray-300 mx-auto"
                                fill="currentColor"
                                viewBox="0 0 20 20">
                                <path
                                  fillRule="evenodd"
                                  d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            )
                          ) : (
                            <span className="text-gray-700 text-sm">
                              {feature.engage}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-6 text-center">
                        <div className=" flex justify-center items-center">
                          {typeof feature.expand === "boolean" ? (
                            feature.expand ? (
                              <svg
                                width="16"
                                height="13"
                                viewBox="0 0 16 13"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg">
                                <path
                                  d="M4.98771 12.0123C4.85637 12.0124 4.7263 11.9866 4.60497 11.9364C4.48364 11.8861 4.37344 11.8123 4.28071 11.7193L0.280712 7.71929C0.0985542 7.53069 -0.00224062 7.27808 3.78025e-05 7.01589C0.00231622 6.75369 0.107485 6.50288 0.292894 6.31747C0.478302 6.13206 0.729114 6.02689 0.991311 6.02461C1.25351 6.02234 1.50611 6.12313 1.69471 6.30529L4.98771 9.59819L14.2807 0.305288C14.373 0.209778 14.4833 0.133596 14.6053 0.0811869C14.7273 0.0287779 14.8585 0.00119157 14.9913 3.77571e-05C15.1241 -0.00111606 15.2558 0.0241854 15.3787 0.0744663C15.5016 0.124747 15.6132 0.199 15.7071 0.292893C15.801 0.386786 15.8753 0.498438 15.9255 0.621334C15.9758 0.744231 16.0011 0.87591 16 1.00869C15.9988 1.14147 15.9712 1.27269 15.9188 1.39469C15.8664 1.5167 15.7902 1.62704 15.6947 1.71929L5.69471 11.7193C5.60198 11.8123 5.49179 11.8861 5.37045 11.9364C5.24912 11.9866 5.11905 12.0124 4.98771 12.0123Z"
                                  fill="#7591B0"
                                />
                              </svg>
                            ) : (
                              <svg
                                className="w-5 h-5 text-gray-300 mx-auto"
                                fill="currentColor"
                                viewBox="0 0 20 20">
                                <path
                                  fillRule="evenodd"
                                  d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            )
                          ) : (
                            <span className="text-gray-700 text-sm">
                              {feature.expand}
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
