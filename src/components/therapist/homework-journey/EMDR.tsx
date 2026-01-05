"use client";

import Image from "next/image";
import React, { useState } from "react";

interface EMDRFormData {
  fear: string;
  truth: string;
}

const EMDRDashboard = () => {
  const [formData, setFormData] = useState<EMDRFormData>({
    fear: "",
    truth: "",
  });

  const handleInputChange = (field: keyof EMDRFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleCompareReflection = () => {
    // TODO: Implement compare reflection functionality
    console.log("Comparing reflection:", formData);
  };

  return (
    <div className="w-full flex flex-col items-center">
      <div className="w-full min-h-[816px] bg-white border border-[#F5F5F5] rounded-[22px] shadow-sm p-8">
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-4">
          <div className="w-[58px] h-[58px] rounded-[13px] bg-[#EDECF1] flex items-center justify-center">
            <Image
              src="/images/eye.svg"
              alt="EMDR Reflection"
              width={44}
              height={44}
              />
          </div>
            <div>
              <h1 className="font-['Inter'] font-bold text-[22px] text-[#273445] tracking-[-0.002em]">
                EMDR-Style Bilateral Reflection
              </h1>
              <p className="font-['Inter'] font-medium text-[16px] tracking-[-0.005em] text-[#7D818B]">
                Balance your fears with grounding truths through bilateral processing
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="flex items-center gap-2 px-4 py-2 bg-[#EDEFF2] rounded-[10px_6px_10px_10px] hover:bg-[#E3E5E8] transition-colors"
              aria-label="Comment"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M8 2C4.68629 2 2 4.46243 2 7.42857C2 9.17714 2.91429 10.7429 4.28571 11.7143L3.42857 14.2857L6.28571 13.4286C6.85714 13.5429 7.42857 13.6 8 13.6C11.3137 13.6 14 11.1376 14 8.17143C14 5.20529 11.3137 2.74286 8 2.74286V2Z"
                  stroke="#626784"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="font-['Inter'] font-medium text-[14px] text-[#626784]">
                Comment
              </span>
            </button>
            <button
              type="button"
              className="flex items-center gap-2 px-4 py-2 bg-[#EDECF1] rounded-[10px_6px_10px_10px] hover:bg-[#E3E5E8] transition-colors"
              aria-label="Flag"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M3.33333 2V14M3.33333 2H12.6667C13.403 2 14 2.59695 14 3.33333V9.33333C14 10.0697 13.403 10.6667 12.6667 10.6667H3.33333V2Z"
                  stroke="#626784"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="font-['Inter'] font-medium text-[14px] text-[#626784]">
                Flag
              </span>
            </button>
          </div>
        </div>

        <hr className="border-[2px] border-t border-[#F5F5F5] mb-6" />

        {/* Main Content - Two Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Left Section - What I Fear */}
          <div className="bg-[#7591B0] rounded-[22px] p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-[36px] h-[36px] rounded-[13.92px] bg-[#F7F9FC] flex items-center justify-center">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 16 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path
                    d="M8 2C8.55228 2 9 2.44772 9 3V7C9 7.55228 8.55228 8 8 8C7.44772 8 7 7.55228 7 7V3C7 2.44772 7.44772 2 8 2Z"
                    fill="black"
                  />
                  <path
                    d="M8 10C8.55228 10 9 10.4477 9 11C9 11.5523 8.55228 12 8 12C7.44772 12 7 11.5523 7 11C7 10.4477 7.44772 10 8 10Z"
                    fill="black"
                  />
                </svg>
              </div>
              <h2 className="font-['Inter'] font-semibold text-[18px] text-white tracking-[-0.003em]">
                What I Fear
              </h2>
            </div>
            <textarea
              id="fear"
              placeholder="Express your fears and worries..."
              value={formData.fear}
              onChange={(e) => handleInputChange("fear", e.target.value)}
              className="w-full min-h-[300px] bg-[#FFFFFF] rounded-[10px] placeholder-[#626784] px-4 py-3 text-[#1D2026] focus:outline-none focus:ring-2 focus:ring-[#7591B0] transition-colors resize-y"
            />
          </div>

          {/* Right Section - What I Know is True */}
          <div className="bg-[#F5F5F5] border borer-[3px] border-[#F5F5F5] rounded-[22px] p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-[32px] h-[32px] rounded-[13.92px] bg-[#E3E5E8] flex items-center justify-center">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path
                    d="M8 2.66667C7.26362 2.66667 6.66667 3.26362 6.66667 4C6.66667 4.73638 7.26362 5.33333 8 5.33333C8.73638 5.33333 9.33333 4.73638 9.33333 4C9.33333 3.26362 8.73638 2.66667 8 2.66667ZM11.3333 6.66667C10.5969 6.66667 10 7.26362 10 8C10 8.73638 10.5969 9.33333 11.3333 9.33333C12.0697 9.33333 12.6667 8.73638 12.6667 8C12.6667 7.26362 12.0697 6.66667 11.3333 6.66667ZM4.66667 6.66667C3.93029 6.66667 3.33333 7.26362 3.33333 8C3.33333 8.73638 3.93029 9.33333 4.66667 9.33333C5.40305 9.33333 6 8.73638 6 8C6 7.26362 5.40305 6.66667 4.66667 6.66667ZM8 10.6667C7.26362 10.6667 6.66667 11.2636 6.66667 12C6.66667 12.7364 7.26362 13.3333 8 13.3333C8.73638 13.3333 9.33333 12.7364 9.33333 12C9.33333 11.2636 8.73638 10.6667 8 10.6667Z"
                    fill="black"
                  />
                  <path
                    d="M8 4.66667C7.26362 4.66667 6.66667 5.26362 6.66667 6C6.66667 6.73638 7.26362 7.33333 8 7.33333C8.73638 7.33333 9.33333 6.73638 9.33333 6C9.33333 5.26362 8.73638 4.66667 8 4.66667Z"
                    fill="black"
                  />
                  <path
                    d="M11.3333 8.66667C10.5969 8.66667 10 9.26362 10 10C10 10.7364 10.5969 11.3333 11.3333 11.3333C12.0697 11.3333 12.6667 10.7364 12.6667 10C12.6667 9.26362 12.0697 8.66667 11.3333 8.66667Z"
                    fill="black"
                  />
                  <path
                    d="M4.66667 8.66667C3.93029 8.66667 3.33333 9.26362 3.33333 10C3.33333 10.7364 3.93029 11.3333 4.66667 11.3333C5.40305 11.3333 6 10.7364 6 10C6 9.26362 5.40305 8.66667 4.66667 8.66667Z"
                    fill="#7591B0"
                  />
                </svg>
              </div>
              <h2 className="font-['Inter'] font-semibold text-[18px] text-[#273445] tracking-[-0.003em]">
                What I Know is True
              </h2>
            </div>
            <textarea
              id="truth"
              placeholder="Write what you want to be true, your strengths, evidence of resilience"
              value={formData.truth}
              onChange={(e) => handleInputChange("truth", e.target.value)}
              className="w-full min-h-[300px] bg-white border border-[#F5F5F5] rounded-[10px] placeholder-[#626784] px-4 py-3 text-[#1D2026] focus:outline-none focus:ring-2 focus:ring-[#7591B0] transition-colors resize-y"
            />
          </div>
        </div>

        {/* Tip Section */}
        <div className="bg-[#EDECF1] rounded-[10px] p-4 mb-6">
          <p className="font-['Inter'] font-medium text-[14px] text-[#626784] text-center">
            Tip: Alternate between columns as you type to create bilateral processing
          </p>
        </div>

        {/* Compare Reflection Button */}
        <button
          type="button"
          onClick={handleCompareReflection}
          className="w-full flex items-center justify-center gap-2 bg-[#7591B0] text-white text-[14px] font-medium tracking-[-0.004em] py-3 rounded-[10px] hover:bg-[#3A4458] transition-colors"
        >
          <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M9.36138 10.8144L9.05025 11.8854C8.73605 12.967 8.57898 13.5078 8.33705 13.6448C8.12812 13.7631 7.87252 13.7631 7.66358 13.6448C7.42165 13.5078 7.26458 12.967 6.95038 11.8854L6.63927 10.8144C6.51979 10.4031 6.46006 10.1975 6.34828 10.0285C6.24936 9.8789 6.12126 9.75076 5.97168 9.65183C5.80268 9.5401 5.59703 9.48036 5.18573 9.3609L4.11472 9.04976C3.03312 8.73556 2.49232 8.5785 2.35532 8.33656C2.23703 8.12763 2.23703 7.87203 2.35532 7.66309C2.49232 7.42116 3.03312 7.2641 4.11472 6.9499L5.18572 6.63878C5.59702 6.51931 5.80268 6.45957 5.97168 6.34779C6.12126 6.24887 6.24936 6.12078 6.34828 5.9712C6.46006 5.8022 6.51979 5.59654 6.63927 5.18524L6.95038 4.11423C7.26458 3.03263 7.42165 2.49183 7.66358 2.35483C7.87252 2.23654 8.12812 2.23654 8.33705 2.35483C8.57898 2.49183 8.73605 3.03263 9.05025 4.11423L9.36138 5.18524C9.48085 5.59654 9.54058 5.8022 9.65232 5.9712C9.75125 6.12078 9.87938 6.24887 10.029 6.34779C10.198 6.45957 10.4036 6.5193 10.8149 6.63878L11.8859 6.9499C12.9675 7.2641 13.5083 7.42116 13.6453 7.66309C13.7636 7.87203 13.7636 8.12763 13.6453 8.33656C13.5083 8.5785 12.9675 8.73556 11.8859 9.04976L10.8149 9.3609C10.4036 9.48036 10.198 9.5401 10.029 9.65183C9.87938 9.75076 9.75125 9.8789 9.65232 10.0285C9.54058 10.1975 9.48085 10.4031 9.36138 10.8144Z"
                stroke="white"
                strokeWidth="1.5"
              />
              <path
                d="M3.6148 3.96641L3.34045 4.80253C3.28525 4.97077 3.04727 4.97077 2.99207 4.80253L2.71771 3.96641C2.66317 3.80019 2.53281 3.66983 2.3666 3.61529L1.53047 3.34094C1.36224 3.28574 1.36224 3.04775 1.53047 2.99255L2.3666 2.7182C2.53281 2.66366 2.66317 2.5333 2.71771 2.36709L2.99207 1.53096C3.04727 1.36273 3.28525 1.36273 3.34045 1.53096L3.6148 2.36709C3.66935 2.5333 3.79971 2.66366 3.96592 2.7182L4.80204 2.99255C4.97028 3.04775 4.97028 3.28574 4.80204 3.34094L3.96592 3.61529C3.79971 3.66983 3.66935 3.80019 3.6148 3.96641Z"
                fill="white"
              />
              <path
                d="M13.2818 13.6329L13.0074 14.469C12.9522 14.6372 12.7142 14.6372 12.659 14.469L12.3847 13.6329C12.3302 13.4667 12.1998 13.3363 12.0336 13.2818L11.1974 13.0074C11.0292 12.9522 11.0292 12.7142 11.1974 12.659L12.0336 12.3847C12.1998 12.3302 12.3302 12.1998 12.3847 12.0336L12.659 11.1974C12.7142 11.0292 12.9522 11.0292 13.0074 11.1974L13.2818 12.0336C13.3363 12.1998 13.4667 12.3302 13.6329 12.3847L14.469 12.659C14.6372 12.7142 14.6372 12.9522 14.469 13.0074L13.6329 13.2818C13.4667 13.3363 13.3363 13.4667 13.2818 13.6329Z"
                fill="white"
              />
            </svg>
          Compare Reflection
        </button>
      </div>
    </div>
  );
};

export default EMDRDashboard;

