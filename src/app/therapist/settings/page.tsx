"use client";

import React, { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import PlanGuard from "@/components/PlanGuard";

const SettingsPage = () => {
  const [weeklySummary, setWeeklySummary] = useState(false);
  const [tone, setTone] = useState("coaching");

  return (
    <DashboardLayout>
      <PlanGuard
        requiredPlan="pro"
        requireActive={true}
        fallback={
          <div className="p-8 text-center">
            <p className="text-gray-600">Loading subscription information...</p>
          </div>
        }>
        <div className="w-full max-w-5xl mx-auto mt-4 mb-10 px-4 overflow-x-hidden">
          <div className="flex flex-col gap-6 mt-6">
            {/* Title and Subtitle */}
            <div className="px-2 sm:px-0">
              <h1 className="font-['Inter'] font-bold text-[24px] sm:text-[26px] lg:text-[30px] text-[#273445]">
                Settings
              </h1>
              <p className="font-['Inter'] font-medium text-[14px] sm:text-[16px] leading-[21.02px] tracking-[-0.05em] text-[#626784] mt-2">
                Manage your account, privacy, and personalization preferences
              </p>
            </div>

            {/* First Card - Professional Profile */}
            <div className="rounded-[10px] border border-[#D9D9D9] bg-white p-6 sm:p-7 w-full shadow-sm relative">
              {/* Edit Icon - Top Right */}
              <button className="absolute top-4 right-4 sm:top-5 sm:right-5">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-5 h-5 text-[#626784]">
                  <path
                    d="M11 4H4C3.46957 4 2.96086 4.21071 2.58579 4.58579C2.21071 4.96086 2 5.46957 2 6V20C2 20.5304 2.21071 21.0391 2.58579 21.4142C2.96086 21.7893 3.46957 22 4 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V13"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M18.5 2.5C18.8978 2.10217 19.4374 1.87868 20 1.87868C20.5626 1.87868 21.1022 2.10217 21.5 2.5C21.8978 2.89782 22.1213 3.43739 22.1213 4C22.1213 4.56261 21.8978 5.10217 21.5 5.5L12 15L8 16L9 12L18.5 2.5Z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>

              <h2 className="font-['Inter'] font-bold text-[20px] sm:text-[22px] lg:text-[26px] text-[#273445] mb-4 pr-8">
                Professional Profile
              </h2>

              {/* Input Fields in One Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Display Name */}
                <div>
                  <label className="block font-['Inter'] font-medium text-[14px] sm:text-[16px] text-[#273445] mb-2">
                    Display Name
                  </label>
                  <input
                    type="text"
                    defaultValue="Therapist"
                    className="w-full px-3 py-2 bg-[#FBFBFB] border border-[#D9D9D9] rounded-lg font-['Inter'] text-[14px] sm:text-[16px] text-[#273445] focus:outline-none focus:ring-2 focus:ring-[#7591B0] focus:border-transparent"
                  />
                  <p className="font-['Inter'] font-normal text-[12px] sm:text-[14px] text-[#626784] mt-1.5 whitespace-normal sm:whitespace-nowrap">
                    This name is visible to clients and used in professional
                    contexts.
                  </p>
                </div>

                {/* Username */}
                <div>
                  <label className="block font-['Inter'] font-medium text-[14px] sm:text-[16px] text-[#273445] mb-2">
                    Username
                  </label>
                  <input
                    type="text"
                    defaultValue="@john_chen"
                    className="w-full px-3 py-2 bg-[#FBFBFB] border border-[#D9D9D9] rounded-lg font-['Inter'] text-[14px] sm:text-[16px] text-[#273445] focus:outline-none focus:ring-2 focus:ring-[#7591B0] focus:border-transparent"
                  />
                </div>

                {/* Bio */}
                <div>
                  <label className="block font-['Inter'] font-medium text-[14px] sm:text-[16px] text-[#273445] mb-2">
                    Bio
                  </label>
                  <input
                    type="text"
                    defaultValue="@john_chen"
                    className="w-full px-3 py-2 bg-[#FBFBFB] border border-[#D9D9D9] rounded-lg font-['Inter'] text-[14px] sm:text-[16px] text-[#273445] focus:outline-none focus:ring-2 focus:ring-[#7591B0] focus:border-transparent"
                  />
                </div>
              </div>
            </div>

            {/* Second Card - Email Notifications */}
            <div className="rounded-[10px] border border-[#D9D9D9] bg-white p-6 sm:p-7 w-full shadow-sm">
              <h2 className="font-['Inter'] font-bold text-[20px] sm:text-[22px] lg:text-[26px] text-[#273445] mb-2">
                Email Notifications
              </h2>
              <p className="font-['Inter'] font-medium text-[14px] sm:text-[16px] leading-[21.02px] tracking-[-0.05em] text-[#626784] mb-4">
                Manage your weekly summary and notification preferences
              </p>

              {/* Weekly Summary Email */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <h3 className="font-['Inter'] font-bold text-[16px] sm:text-[18px] text-[#273445] mb-1.5">
                    Weekly Summary Email
                  </h3>
                  <p className="font-['Inter'] font-normal text-[14px] sm:text-[16px] text-[#626784]">
                    Receive a weekly digest of your wellness insights and client
                    engagement.
                  </p>
                </div>
                {/* Toggle Switch */}
                <button
                  onClick={() => setWeeklySummary(!weeklySummary)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-[#7591B0] focus:ring-offset-2 flex-shrink-0 ${
                    weeklySummary ? "bg-[#7591B0]" : "bg-gray-300"
                  }`}>
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      weeklySummary ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Third Card - AI Reflection Tone */}
            <div className="rounded-[10px] border border-[#D9D9D9] bg-white p-6 sm:p-7 w-full shadow-sm">
              <h2 className="font-['Inter'] font-bold text-[20px] sm:text-[22px] lg:text-[26px] text-[#273445] mb-2">
                AI Reflection Tone
              </h2>
              <p className="font-['Inter'] font-medium text-[14px] sm:text-[16px] leading-[21.02px] tracking-[-0.05em] text-[#626784] mb-6">
                Applies to AI reflections for your clients. Does not affect how
                clients are identified or displayed.
              </p>

              {/* Radio Options */}
              <div className="flex flex-col gap-4">
                {/* Gentle */}
                <label className="flex w-full items-start gap-3 cursor-pointer rounded-[10px] border border-[#E5E7EB] bg-[#F9FAFB] px-4 py-3">
                  <input
                    type="radio"
                    name="tone"
                    value="gentle"
                    checked={tone === "gentle"}
                    onChange={(e) => setTone(e.target.value)}
                    className="mt-1 w-4 h-4 text-[#7591B0] border-gray-300 focus:ring-[#7591B0] focus:ring-2"
                  />
                  <div className="flex-1">
                    <div className="font-['Inter'] font-bold text-[16px] sm:text-[18px] text-[#273445] mb-1">
                      Gentle
                    </div>
                    <div className="font-['Inter'] font-normal text-[14px] sm:text-[16px] text-[#626784]">
                      Soft, compassionate language focused on self-care and
                      understanding.
                    </div>
                  </div>
                </label>

                {/* Direct */}
                <label className="flex w-full items-start gap-3 cursor-pointer rounded-[10px] border border-[#E5E7EB] bg-[#F9FAFB] px-4 py-3">
                  <input
                    type="radio"
                    name="tone"
                    value="direct"
                    checked={tone === "direct"}
                    onChange={(e) => setTone(e.target.value)}
                    className="mt-1 w-4 h-4 text-[#7591B0] border-gray-300 focus:ring-[#7591B0] focus:ring-2"
                  />
                  <div className="flex-1">
                    <div className="font-['Inter'] font-bold text-[16px] sm:text-[18px] text-[#273445] mb-1">
                      Direct
                    </div>
                    <div className="font-['Inter'] font-normal text-[14px] sm:text-[16px] text-[#626784]">
                      Clear, straightforward insights without excess
                      elaboration.
                    </div>
                  </div>
                </label>

                {/* Coaching */}
                <label className="flex w-full items-start gap-3 cursor-pointer rounded-[10px] border border-[#E5E7EB] bg-[#F9FAFB] px-4 py-3">
                  <input
                    type="radio"
                    name="tone"
                    value="coaching"
                    checked={tone === "coaching"}
                    onChange={(e) => setTone(e.target.value)}
                    className="mt-1 w-4 h-4 text-[#7591B0] border-gray-300 focus:ring-[#7591B0] focus:ring-2"
                  />
                  <div className="flex-1">
                    <div className="font-['Inter'] font-bold text-[16px] sm:text-[18px] text-[#273445] mb-1">
                      Coaching
                    </div>
                    <div className="font-['Inter'] font-normal text-[14px] sm:text-[16px] text-[#626784]">
                      Encouraging, action-oriented language that motivates
                      growth.
                    </div>
                  </div>
                </label>

                {/* Neutral */}
                <label className="flex w-full items-start gap-3 cursor-pointer rounded-[10px] border border-[#E5E7EB] bg-[#F9FAFB] px-4 py-3">
                  <input
                    type="radio"
                    name="tone"
                    value="neutral"
                    checked={tone === "neutral"}
                    onChange={(e) => setTone(e.target.value)}
                    className="mt-1 w-4 h-4 text-[#7591B0] border-gray-300 focus:ring-[#7591B0] focus:ring-2"
                  />
                  <div className="flex-1">
                    <div className="font-['Inter'] font-bold text-[16px] sm:text-[18px] text-[#273445] mb-1">
                      Neutral
                    </div>
                    <div className="font-['Inter'] font-normal text-[14px] sm:text-[16px] text-[#626784]">
                      Objective, balanced observations without emotional
                      coloring.
                    </div>
                  </div>
                </label>
              </div>
            </div>
          </div>
        </div>
      </PlanGuard>
    </DashboardLayout>
  );
};

export default SettingsPage;
