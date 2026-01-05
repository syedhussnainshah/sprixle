"use client";
import React, { useState } from "react";

const TRACKS = [
  {
    label: "Anxiety",
    title: "Anxiety Management",
    description:
      "A 4-week program to help identify and manage anxiety triggers",
    prompts: 28,
    completed: 12,
    color: "bg-[#5B6BFF]",
    tagColor: "bg-[#6D7AFF]",
    progressColor: "bg-[#5B6BFF]",
    button: "Continue Track",
    buttonColor: "bg-[#5B6BFF] text-white",
    favorite: false,
  },
  {
    label: "Growth",
    title: "Building Self-Compassion",
    description: "Learn to treat yourself with the kindness you deserve",
    prompts: 12,
    completed: 12,
    color: "bg-[#22C55E]",
    tagColor: "bg-[#34D399]",
    progressColor: "bg-[#22C55E]",
    button: "Completed",
    buttonColor: "bg-[#22C55E] text-white",
    favorite: false,
  },
  {
    label: "Relationships",
    title: "Relationship Reflection",
    description:
      "Explore patterns and growth opportunities in your relationships",
    prompts: 14,
    completed: 0,
    color: "bg-[#A259FF]",
    tagColor: "bg-[#B983FF]",
    progressColor: "bg-[#A259FF]",
    button: "Start Track",
    buttonColor: "border border-[#A259FF] text-[#A259FF] bg-white",
    favorite: false,
  },
  {
    label: "Mindfulness",
    title: "Mindful Moments",
    description: "Daily practices to increase present-moment awareness",
    prompts: 30,
    completed: 8,
    color: "bg-[#FFB443]",
    tagColor: "bg-[#FFD59E]",
    progressColor: "bg-[#FFB443]",
    button: "Continue Track",
    buttonColor: "bg-[#FFB443] text-white",
    favorite: false,
  },
  {
    label: "Relationships",
    title: "Relationship Reflection",
    description:
      "Explore patterns and growth opportunities in your relationships",
    prompts: 14,
    completed: 0,
    color: "bg-[#F48FB1]",
    tagColor: "bg-[#F8BBD0]",
    progressColor: "bg-[#F48FB1]",
    button: "Start Track",
    buttonColor: "border border-[#F48FB1] text-[#F48FB1] bg-white",
    favorite: false,
  },
];

const FILTERS = ["All Tracks", "Favorites"];

const JournalingTracks: React.FC = () => {
  const [filter, setFilter] = useState("All Tracks");

  const filteredTracks =
    filter === "Favorites" ? TRACKS.filter((track) => track.favorite) : TRACKS;

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-inter font-semibold text-[20px] text-[#273445]">
          Journaling Tracks
        </h2>
        <div className="flex gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded-lg text-sm font-medium ${
                filter === f
                  ? "bg-[#F7F9FC] text-[#273445] border border-[#E7E9EF]"
                  : "bg-white text-[#626784] border border-transparent"
              }`}>
              {f}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filteredTracks.map((track, idx) => {
          const percent = Math.round((track.completed / track.prompts) * 100);
          return (
            <div
              key={track.title + idx}
              className="rounded-xl border border-[#E7E9EF] bg-white p-5 flex flex-col relative">
              {/* Tag and Favorite */}
              <div className="flex items-center justify-between mb-2">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${track.tagColor} text-white`}>
                  {track.label}
                </span>
                <button>
                  <svg width="20" height="20" fill="none" viewBox="0 0 20 20">
                    <path
                      d="M10 15.273l-6.18 3.247 1.18-6.885L.36 7.763l6.91-1.004L10 0.5l2.73 6.259 6.91 1.004-5.04 4.872 1.18 6.885z"
                      fill={track.favorite ? "#FFD700" : "none"}
                      stroke="#FFD700"
                      strokeWidth="1"
                    />
                  </svg>
                </button>
              </div>
              <h3 className="font-inter font-semibold text-lg text-[#273445] mb-1">
                {track.title}
              </h3>
              <p className="text-sm text-[#626784] mb-4">{track.description}</p>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-[#626784]">
                  {track.completed} of {track.prompts} prompts
                </span>
                <span className="text-xs text-[#626784]">{percent}%</span>
              </div>
              <div className="w-full bg-[#F6F7F9] rounded-full h-2 mb-3">
                <div
                  className={`${track.progressColor} h-2 rounded-full`}
                  style={{ width: `${percent}%` }}></div>
              </div>
              <button
                className={`mt-auto px-4 py-2 rounded-lg font-medium text-sm ${track.buttonColor}`}>
                {track.button}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default JournalingTracks;
