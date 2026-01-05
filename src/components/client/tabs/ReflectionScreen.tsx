"use client";

import { ReflectionScreenProps } from "@/types/dashboard";
import React, { useState, useMemo } from "react";

type ReflectionTier = "short" | "moderate" | "detailed";

const ReflectionScreen: React.FC<ReflectionScreenProps> = ({
  reflectionData,
  clientIntakeData,
  // onBack,
  onStartCompanionChat,
  handleGeneratePromptAsNeeded,
  className = "",
}) => {
  const [showMoreDetails, setShowMoreDetails] = useState(false);
  // Parse AI insights
  const parsedInsights = useMemo(() => {
    try {
      return typeof reflectionData.aiInsights === "string"
        ? JSON.parse(reflectionData.aiInsights)
        : reflectionData.aiInsights;
    } catch {
      return null;
    }
  }, [reflectionData.aiInsights]);

  const tierLabel: ReflectionTier = parsedInsights?.reflection?.short
    ? "short"
    : parsedInsights?.reflection?.moderate
    ? "moderate"
    : "detailed";

  // Format mood display
  const formatMood = (mood: string): string => {
    return mood.charAt(0).toUpperCase() + mood.slice(1).toLowerCase();
  };

  return (
    <div className="w-full flex flex-col flex-wrap">
      <div
        className={`w-full p-6 bg-[#FFFFFF] rounded-lg border border-[#D9D9D9] ${className}`}>
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Your Reflection
          </h1>
          <p className="text-gray-600">
            Here&apos;s what Sprixle noticed about your reflection today
          </p>
        </div>

        {/* Main Reflection Card */}
        <div className="bg-[#F7F9FD] rounded-lg border border-gray-200 shadow-sm p-6 mb-6">
          {/* Card Header */}
          <div className="flex items-center justify-between mb-6 flex-wrap md:flex-nowrap gap-2">
            <div className="flex items-center gap-3 flex-wrap md:flex-nowrap ">
              <div className="w-10 h-10 bg-[#7591B0] rounded-full flex items-center justify-center">
                <svg
                  width="17"
                  height="16"
                  viewBox="0 0 17 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M7.6333 1.5603C7.78 0.840896 8.75533 0.793652 9.00635 1.42554L9.04639 1.5603C9.33884 2.99174 10.0456 4.30551 11.0786 5.33862C12.1117 6.37168 13.4256 7.07834 14.8569 7.37085C15.6258 7.52839 15.6258 8.62835 14.8569 8.78589C13.4255 9.07839 12.1117 9.78504 11.0786 10.8181C10.0455 11.8512 9.33889 13.165 9.04639 14.5964C8.88864 15.3663 7.79007 15.3642 7.6333 14.5974V14.5964L7.57373 14.3298C7.25127 13.002 6.56887 11.7867 5.6001 10.8181C4.63122 9.84945 3.41543 9.16764 2.0874 8.84546L1.8208 8.78589C1.05203 8.62828 1.052 7.52841 1.8208 7.37085V7.37183C3.25248 7.07961 4.56672 6.37267 5.6001 5.3396C6.63351 4.30642 7.34076 2.99202 7.6333 1.5603Z"
                    stroke="white"
                    stroke-width="0.893824"
                  />
                  <path
                    d="M15.3774 2.36768C15.4583 2.50864 15.5572 2.63925 15.6733 2.75537C15.7891 2.87117 15.9195 2.96958 16.0601 3.05029C15.9194 3.13105 15.7893 3.23027 15.6733 3.34619C15.5574 3.46211 15.4582 3.59223 15.3774 3.73291C15.2967 3.5924 15.1983 3.46198 15.0825 3.34619C14.9664 3.23008 14.8358 3.13111 14.6948 3.05029C14.8357 2.96952 14.9665 2.87137 15.0825 2.75537C15.1985 2.63937 15.2966 2.50849 15.3774 2.36768Z"
                    stroke="white"
                    stroke-width="0.893824"
                  />
                </svg>
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  Your Reflection
                </h2>
                <p className="text-sm text-gray-500">
                  Personalized insights from Sprixle
                </p>
              </div>
            </div>

            {/* Tier Selection Buttons */}
            <div className="flex gap-2">
              <button
                className={`px-3 py-1 text-sm rounded-md cursor-pointer border-[#7591B0] border font-medium transition-colors bg-[#7591B0] text-white `}>
                {tierLabel.charAt(0).toUpperCase() + tierLabel.slice(1)}
              </button>
            </div>
          </div>

          {/* Mood Journey */}
          <div className="flex items-center gap-4 mb-6 bg-[#FFFFFF] p-[14px] rounded-lg flex-wrap md:flex-nowrap ">
            <div className="flex items-center gap-2 flex-wrap md:flex-nowrap ">
              <span className="text-sm font-medium text-gray-600">Before:</span>
              <span
                className={`px-3 py-1 rounded-full text-[#344256] text-xs font-medium border border-[#E7E9EF] `}>
                {formatMood(reflectionData.beforeMood)}
              </span>
            </div>

            <svg
              width="9"
              height="8"
              viewBox="0 0 9 8"
              fill="none"
              xmlns="http://www.w3.org/2000/svg">
              <path
                d="M8.46626 4.30308C8.64079 4.12855 8.64079 3.84558 8.46626 3.67105L5.62213 0.826914C5.44759 0.652384 5.16463 0.652384 4.9901 0.826914C4.81557 1.00144 4.81557 1.28441 4.9901 1.45894L7.51821 3.98706L4.9901 6.51518C4.81557 6.68971 4.81557 6.97268 4.9901 7.14721C5.16463 7.32174 5.44759 7.32174 5.62213 7.14721L8.46626 4.30308ZM0.552734 3.98706V4.43397H8.15024V3.98706V3.54015H0.552734V3.98706Z"
                fill="black"
              />
            </svg>

            <div className="flex items-center gap-2 flex-wrap md:flex-nowrap ">
              <span className="text-sm font-medium text-gray-600">After:</span>
              <span
                className={`px-3 py-1 rounded-full text-xs bg-[#7D818B] text-[#FFFFFF] font-medium `}>
                {formatMood(reflectionData.afterMood)}
              </span>
            </div>
          </div>

          {/* Reflection Content */}
          <div className="prose prose-gray max-w-none mb-6">
            <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
              {parsedInsights?.reflection?.[tierLabel] || ""}
            </p>
          </div>

          {/* See More Details Button */}
          <button
            onClick={() => setShowMoreDetails(!showMoreDetails)}
            className="text-[#7591B0] cursor-pointer text-sm font-medium hover:text-[#6581A0] transition-colors mb-4">
            See More Details
          </button>

          {/* Additional Details Section */}
          {showMoreDetails && (
            <div className="bg-[#FFFFFF] border-[#D1DFD6] border  rounded-lg p-4 mb-6">
              <div className="text-gray-700  leading-relaxed">
                {parsedInsights?.reflection?.depth_detailed || ""}
              </div>
            </div>
          )}

          {/* Companion Chat CTA */}
          <div className=" rounded-lg p-4 text-center">
            <button
              onClick={onStartCompanionChat}
              className="w-full flex cursor-pointer items-center justify-center gap-2 text-white font-medium hover:bg-[#6581A0] transition-colors p-4 bg-[#7591B0] rounded-lg">
              <svg
                width="17"
                height="14"
                viewBox="0 0 17 14"
                fill="none"
                xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M13.8088 0.322998H3.24734C2.58358 0.322998 1.947 0.586676 1.47766 1.05602C1.00831 1.52537 0.744629 2.16195 0.744629 2.82571V13.2745C0.745441 13.386 0.776031 13.4953 0.833232 13.591C0.890434 13.6867 0.972169 13.7653 1.06998 13.8189C1.16097 13.8724 1.26471 13.9005 1.37031 13.9002C1.49232 13.9011 1.61194 13.8663 1.71443 13.8001L3.4413 12.6864H13.8088C14.4725 12.6864 15.1091 12.4227 15.5784 11.9534C16.0478 11.484 16.3115 10.8474 16.3115 10.1837V2.82571C16.3115 2.16195 16.0478 1.52537 15.5784 1.05602C15.1091 0.586676 14.4725 0.322998 13.8088 0.322998ZM15.0601 10.1837C15.0601 10.5156 14.9283 10.8338 14.6936 11.0685C14.4589 11.3032 14.1406 11.435 13.8088 11.435H3.24734C3.12745 11.4353 3.01018 11.4701 2.90947 11.5351L1.99598 12.117V2.82571C1.99598 2.49383 2.12782 2.17554 2.3625 1.94087C2.59717 1.70619 2.91546 1.57435 3.24734 1.57435H13.8088C14.1406 1.57435 14.4589 1.70619 14.6936 1.94087C14.9283 2.17554 15.0601 2.49383 15.0601 2.82571V10.1837Z"
                  fill="white"
                />
                <path
                  d="M10.9559 4.2522H5.98798C5.82204 4.2522 5.6629 4.31812 5.54556 4.43545C5.42822 4.55279 5.3623 4.71193 5.3623 4.87787C5.3623 5.04381 5.42822 5.20296 5.54556 5.32029C5.6629 5.43763 5.82204 5.50355 5.98798 5.50355H10.9559C11.1218 5.50355 11.2809 5.43763 11.3983 5.32029C11.5156 5.20296 11.5815 5.04381 11.5815 4.87787C11.5815 4.71193 11.5156 4.55279 11.3983 4.43545C11.2809 4.31812 11.1218 4.2522 10.9559 4.2522ZM9.22273 7.28047H7.5772C7.41126 7.28047 7.25212 7.34639 7.13478 7.46373C7.01744 7.58107 6.95153 7.74021 6.95153 7.90615C6.95153 8.07209 7.01744 8.23123 7.13478 8.34857C7.25212 8.46591 7.41126 8.53183 7.5772 8.53183H9.22273C9.38867 8.53183 9.54782 8.46591 9.66515 8.34857C9.78249 8.23123 9.84841 8.07209 9.84841 7.90615C9.84841 7.74021 9.78249 7.58107 9.66515 7.46373C9.54782 7.34639 9.38867 7.28047 9.22273 7.28047Z"
                  fill="white"
                />
              </svg>
              Would you like to explore deeper with your Sprixle Companion?
            </button>
          </div>
          <p className="text-[#273445] text-xs mt-2 font-[400] opacity-90 text-center">
            This chat is private and saved only for you.
          </p>
        </div>

        <div className="flex justify-center gap-4"></div>
      </div>
      <div className="pt-6">
        {clientIntakeData?.reflection_frequency === "as_needed" && (
          <div className="flex justify-center items-center mb-4">
            <button
              className="text-[17.24px] text-white p-2 font-[400] rounded-lg mb-2 cursor-pointer bg-[#7591B0] w-[269px] h-[53px] flex justify-center items-center gap-2"
              onClick={handleGeneratePromptAsNeeded}>
              <svg
                width="20"
                height="18"
                viewBox="0 0 20 18"
                fill="none"
                xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M18.1765 3.74233C13.7388 -2.332 4.18679 -0.34242 2.40837 6.83394L1.34264 4.79155C1.26082 4.63669 1.12082 4.52064 0.953441 4.46894C0.786064 4.4173 0.605016 4.43423 0.45013 4.51606C0.295238 4.59789 0.1792 4.73789 0.127531 4.90528C0.0758612 5.07266 0.0928012 5.25367 0.174623 5.40859L2.2269 9.29868C2.2955 9.42597 2.40402 9.52717 2.53576 9.58682C2.6675 9.6464 2.81518 9.66107 2.95608 9.62862C3.01226 9.6123 3.06736 9.59244 3.12105 9.56922L7.02762 7.52352C7.18296 7.43949 7.29858 7.29723 7.349 7.12801C7.39942 6.95879 7.38053 6.77644 7.29657 6.62115C7.21254 6.46581 7.07027 6.35019 6.90106 6.29977C6.73178 6.24935 6.54948 6.26824 6.39414 6.3522L3.55659 7.85016C4.54643 1.27432 13.125 -0.906628 17.1108 4.52101C20.7766 9.41082 17.1405 16.5938 11.0233 16.541C9.4156 16.5441 7.84944 16.0306 6.55584 15.0761C6.48629 15.0215 6.40654 14.9815 6.32123 14.9584C6.23598 14.9354 6.14694 14.9296 6.05943 14.9416C5.97186 14.9535 5.88765 14.9829 5.81169 15.028C5.73573 15.0732 5.66961 15.1331 5.61723 15.2042C5.56486 15.2753 5.52734 15.3563 5.50681 15.4422C5.48633 15.5282 5.48328 15.6173 5.49788 15.7045C5.51249 15.7916 5.54445 15.8749 5.59187 15.9495C5.63923 16.024 5.70114 16.0883 5.77386 16.1385C7.29284 17.2623 9.13375 17.8663 11.0233 17.8608C18.2095 17.9235 22.4824 9.48672 18.1765 3.74233Z"
                  fill="white"
                />
              </svg>
              Generate Prompt Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReflectionScreen;
