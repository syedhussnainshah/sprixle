"use client";
import Image from "next/image";
import React from "react";

const moodTrend = [
  {
    day: "Mon",
    emoji: "/images/emojis/smilling-face-with-halo.svg",
    height: 24,
  },
  { day: "Tue", emoji: "/images/emojis/face-with-change.svg", height: 24 },
  { day: "Wed", emoji: "/images/emojis/face-crying.svg", height: 70 },
  { day: "Thu", emoji: "/images/emojis/sad-but-relived.svg", height: 24 },
  { day: "Fri", emoji: "/images/emojis/surprise.svg", height: 50 },
  { day: "Sat", emoji: "/images/emojis/happy.svg", height: 24 },
  { day: "Sun", emoji: "/images/emojis/happy-with-smile.svg", height: 50 },
];

const recommendedPrompts = [
  "Consider exploring how your physical environment affects your mood",
  "Reflect on a relationship that brings you strength",
  "What self-care practices would you like to develop further?",
];

const WeeklySummary: React.FC = () => {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-inter font-semibold text-[20px] text-[#273445]">
          Weekly Summary
        </h2>
        <span className="text-sm text-gray-500 flex items-center gap-2">
          <svg width="18" height="18" fill="none" className="inline-block mr-1">
            <path
              d="M9 1.5A7.5 7.5 0 1 1 1.5 9 7.509 7.509 0 0 1 9 1.5zm0 13.5A6 6 0 1 0 3 9a6.006 6.006 0 0 0 6 6z"
              fill="#B0B7C3"
            />
            <path
              d="M9 4.5a.75.75 0 0 1 .75.75v3.19l2.47 1.43a.75.75 0 1 1-.74 1.3l-2.73-1.58A.75.75 0 0 1 8.25 9V5.25A.75.75 0 0 1 9 4.5z"
              fill="#B0B7C3"
            />
          </svg>
          May 15 - May 21, 2023
        </span>
      </div>
      <div className="flex flex-wrap lg:flex-nowrap gap-8 mb-6 ">
        <div className="w-full  flex flex-col items-center">
          <div className="text-[22px] font-[600] text-[#1A65FF] leading-none">
            72%
          </div>
          <div className="text-[13px] text-[#626784]">Tone Score</div>
          <div className="w-full h-2 bg-[#F6F7F9] rounded-full mt-1">
            <div
              className="h-2 bg-[#B6B0F3] rounded-full"
              style={{ width: "72%" }}
            />
          </div>
        </div>
        <div className="w-full  flex flex-col items-center">
          <div className="text-[22px] font-[600] text-[#1A65FF] leading-none">
            85%
          </div>
          <div className="text-[13px] text-[#626784]">Consistency</div>
          <div className="w-full h-2 bg-[#F6F7F9] rounded-full mt-1">
            <div
              className="h-2 bg-[#F48A3D] rounded-full"
              style={{ width: "85%" }}
            />
          </div>
        </div>
        <div className="w-full  flex flex-col items-center">
          <div className="text-[22px] font-[600] text-[#1A65FF] leading-none">
            90%
          </div>
          <div className="text-[13px] text-[#626784]">Engagement</div>
          <div className="w-full h-2 bg-[#F6F7F9] rounded-full mt-1">
            <div
              className="h-2 bg-[#F48A3D] rounded-full"
              style={{ width: "72%" }}
            />
          </div>
        </div>
      </div>
      {/* Mood Trend */}
      <div className="mb-6">
        <div className="font-inter font-medium text-[15px] text-[#273445] mb-2 flex items-center justify-between gap-2">
          <span className="flex items-center gap-1">
            {" "}
            <span className="text-lg">
              <svg
                width="14"
                height="7"
                viewBox="0 0 14 7"
                fill="none"
                xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M5.5 2L5.90687 1.70938L5.5638 1.22909L5.14645 1.64645L5.5 2ZM8 5.5L7.59313 5.79062L7.9362 6.27091L8.35355 5.85355L8 5.5ZM13.5 0.5C13.5 0.223858 13.2761 0 13 0H8.5C8.22386 0 8 0.223858 8 0.5C8 0.776142 8.22386 1 8.5 1H12.5V5C12.5 5.27614 12.7239 5.5 13 5.5C13.2761 5.5 13.5 5.27614 13.5 5V0.5ZM1 6.5L1.35355 6.85355L5.85355 2.35355L5.5 2L5.14645 1.64645L0.646447 6.14645L1 6.5ZM5.5 2L5.09313 2.29062L7.59313 5.79062L8 5.5L8.40687 5.20938L5.90687 1.70938L5.5 2ZM8 5.5L8.35355 5.85355L13.3536 0.853553L13 0.5L12.6464 0.146447L7.64645 5.14645L8 5.5Z"
                  fill="#F48A3D"
                />
              </svg>
            </span>{" "}
            Mood Trend
          </span>
          <span className="ml-2 p-2 text-xs bg-[#E5F0EB] text-[#000000] rounded-full ">
            This Week
          </span>
        </div>
        <div className="flex justify-between items-end gap-6  rounded-lg p-4 h-[157px]    relative">
          {moodTrend.map((item) => (
            <div
              key={item.day}
              className="flex flex-col items-center justify-end z-[1] h-full ">
              <span className="text-2xl">
                <Image
                  src={item.emoji}
                  alt="Mood Emoji"
                  width={24}
                  height={24}
                  className="inline-block"
                />
              </span>
              <div
                className="w-[9px] bg-[#F59233] rounded-full my-1"
                style={{ height: `${item.height}px` }}></div>
              <span className="text-xs text-gray-500">{item.day}</span>
            </div>
          ))}
          <div className="border border-[#D9D9D9] rounded-lg p-4 h-[107px]  absolute left-0 top-0 w-full mt-[40px]"></div>
        </div>
      </div>
      {/* AI Insight */}
      <div className="mb-6">
        <div className="bg-[#F4F8FB] border border-[#E7E9EF] font-[400] rounded-lg p-3 text-sm text-[#252525]">
          <span className="font-bold">AI Insight: </span>
          This week showed a positive trend in your journaling practice. You
          maintained consistent entries and explored themes of gratitude and
          personal growth. Your emotional tone was generally positive with some
          reflective moments mid-week.
        </div>
      </div>
      {/* Recommended Prompts */}
      <div>
        <div className="font-inter font-semibold text-[18px] text-[#273445] mb-2">
          Recommended Prompts
        </div>
        <div className="space-y-2">
          {recommendedPrompts.map((prompt, idx) => (
            <div
              key={idx}
              className="bg-[#F4F8FB] border border-[#E7E9EF] rounded-lg px-4 py-2 text-sm text-[#252525]">
              {prompt}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default WeeklySummary;
