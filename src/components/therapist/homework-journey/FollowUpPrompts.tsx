"use client";

import Image from "next/image";
import React, { useState } from "react";

interface FollowUpEntry {
  id: string;
  status: "pending" | "completed";
  date: string;
  prompt: string;
  relatedTo: string;
}

const FollowUpPrompts = () => {
  const [sendAfter, setSendAfter] = useState("2 Days");
  const [entries] = useState<FollowUpEntry[]>([
    {
      id: "1",
      status: "pending",
      date: "Today",
      prompt: "Reflect on your CBT thought log from 2 days ago.",
      relatedTo: "CBT Thought Log",
    },
    {
      id: "2",
      status: "completed",
      date: "Yesterday",
      prompt: "Continue your undoing prompt journey.",
      relatedTo: "Undoing Prompt",
    },
  ]);

  const getStatusColor = (status: "pending" | "completed") => {
    return status === "pending"
      ? "bg-[#EDECF1] text-[#626784]"
      : "bg-[#E4E7EC] text-[#273445]";
  };

  const getCardColor = (status: "pending" | "completed") => {
    return status === "pending"
      ? "bg-[#FEFBF3]"
      : "bg-[#F5F0FF]";
  };

  return (
    <div className="w-full flex flex-col items-center gap-6">
      {/* Follow-Up Prompts Card */}
      <div className="w-full bg-white border border-[#D9D9D9] rounded-[22px] shadow-sm p-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
          <div className="w-[58px] h-[58px] rounded-[13px] bg-[#EAE8D4] flex items-center justify-center">
              <Image
                src="/images/creative.svg"
                alt="Creative Expression"
                width={44}
                height={44}
              />
            </div>
            <div>
              <h1 className="font-['Inter'] font-bold text-[22px] text-[#273445] tracking-[-0.002em]">
                Follow-Up Prompts
              </h1>
              <p className="font-['Inter'] font-medium text-[16px] tracking-[-0.005em] text-[#7D818B]">
                Continue your growth journey over time
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="font-['Inter'] font-medium text-[14px] text-[#626784]">
                Send after
              </span>
              <select
                value={sendAfter}
                onChange={(e) => setSendAfter(e.target.value)}
                className="px-3 py-1.5 bg-white border border-[#E4E7EC] rounded-[8px] text-[14px] text-[#273445] focus:outline-none focus:border-[#7591B0]"
              >
                <option value="1 Day">1 Day</option>
                <option value="2 Days">2 Days</option>
                <option value="3 Days">3 Days</option>
                <option value="1 Week">1 Week</option>
                <option value="2 Weeks">2 Weeks</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Your Follow-Up Timeline */}
      <div className="w-full">
        <h2 className="font-['Inter'] font-bold text-[18px] text-[#273445] mb-4">
          Your Follow-Up Timeline
        </h2>
        <div className="flex flex-col gap-4">
          {entries.map((entry) => (
            <div
              key={entry.id}
              className={`${getCardColor(entry.status)} border border-[#E4E7EC] rounded-tl-[12px] rounded-tr-[12px] rounded-br-[12px] rounded-bl-[12px] p-4`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3 flex-1">
                  <span
                    className={`px-2.5 py-1 rounded-full text-[12px] font-medium ${getStatusColor(entry.status)}`}
                  >
                    {entry.status}
                  </span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-['Inter'] font-semibold text-[14px] text-[#273445]">
                        {entry.date}
                      </span>
                    </div>
                    <p className="font-['Inter'] font-medium text-[14px] text-[#273445] mb-1">
                      {entry.prompt}
                    </p>
                    <p className="font-['Inter'] font-normal text-[12px] text-[#7D818B]">
                      Related to: {entry.relatedTo}
                    </p>
                  </div>
                </div>
                {entry.status === "completed" && (
                  <button
                    type="button"
                    className="px-4 py-2 bg-[#7591B0] text-white text-[12px] font-medium rounded-[8px] hover:bg-[#6581A0] transition-colors"
                  >
                    Complete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Therapist Note */}
      <div className="w-full bg-white border border-[#D9D9D9] rounded-[22px] shadow-sm p-6">
        <div className="flex items-start gap-4">
          <div className="w-[40px] h-[40px] rounded-full bg-[#E8F0FE] flex items-center justify-center flex-shrink-0">
            <span className="text-[#7591B0] font-bold text-[18px]">i</span>
          </div>
          <div>
            <h3 className="font-['Inter'] font-bold text-[16px] text-[#273445] mb-2">
              Therapist Note
            </h3>
            <p className="font-['Inter'] font-normal text-[14px] text-[#7D818B]">
              Your therapist can adjust timing and customize prompts based on your progress.
            </p>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="w-full flex flex-col gap-4">
        <button
          type="button"
          className="flex-1 flex items-center justify-center gap-2 bg-[#7591B0] text-white text-[14px] font-medium py-3 rounded-[10px] hover:bg-[#6581A0] transition-colors"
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
          Schedule New Follow-Up
        </button>
        <button
          type="button"
          className="flex-1 flex items-center justify-center gap-2 bg-white border border-[#7591B0] text-black text-[14px] font-medium py-3 rounded-[10px] hover:bg-[#F7F9FC] transition-colors"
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
              d="M8 2V10M8 10L5.5 7.5M8 10L10.5 7.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect
              x="2"
              y="12"
              width="12"
              height="2"
              rx="0.5"
              stroke="currentColor"
              strokeWidth="1.5"
              fill="none"
            />
          </svg>
          Export Entry as PDF for Session Review
        </button>
      </div>
    </div>
  );
};

export default FollowUpPrompts;

