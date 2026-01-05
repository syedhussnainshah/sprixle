"use client";

import React from "react";
import type { AssignmentFilter } from "@/types/dashboard";

interface HomeworkJourneyHeaderProps {
  activeTab: AssignmentFilter;
  setActiveTab: (tab: AssignmentFilter) => void;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
}

export const HomeworkJourneyHeader: React.FC<HomeworkJourneyHeaderProps> = ({
  activeTab,
  setActiveTab,
  searchTerm,
  setSearchTerm,
}) => {
  return (
    <>
      <div className="">
        <h1 className="font-['Inter'] font-bold text-[24px] sm:text-[26px] lg:text-[30px] text-[#273445] px-2 sm:px-0">
          Your Homework Journey
        </h1>
        <p className="text-base font-medium text-[#626784] font-['Inter'] ">
          Choose a tool to continue your therapeutic growth
        </p>
      </div>

      <div className="flex flex-col gap-4 mb-6">
        <div className="flex justify-end w-full items-center gap-2">
          <button
            type="button"
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#7591B0] rounded-[4.95px] h-[25px] hover:bg-[#6a7f9d] transition-colors w-fit"
          >
            <svg
              viewBox="0 0 1024 1024"
              xmlns="http://www.w3.org/2000/svg"
              className="w-[22px] h-[22px]"
              fill="white"
            >
              <path d="M715.648 625.152 670.4 579.904l90.496-90.56c75.008-74.944 85.12-186.368 22.656-248.896-62.528-62.464-173.952-52.352-248.96 22.656L444.16 353.6l-45.248-45.248 90.496-90.496c100.032-99.968 251.968-110.08 339.456-22.656 87.488 87.488 77.312 239.424-22.656 339.456l-90.496 90.496zm-90.496 90.496-90.496 90.496C434.624 906.112 282.688 916.224 195.2 828.8c-87.488-87.488-77.312-239.424 22.656-339.456l90.496-90.496 45.248 45.248-90.496 90.56c-75.008 74.944-85.12 186.368-22.656 248.896 62.528 62.464 173.952 52.352 248.96-22.656l90.496-90.496 45.248 45.248zm0-362.048 45.248 45.248L398.848 670.4 353.6 625.152 625.152 353.6z" />
            </svg>

            <span>Linked to:</span>
          </button>

          <span className="text-base font-medium text-[#414F62] font-['Inter']">
            Therapy Goal
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          {/* Tabs */}
          <div
            role="tablist"
            aria-label="Assignment Filters"
            className="flex items-center bg-[#EDECF1] p-[4px] rounded-[9px] border border-[#E4E7EC] w-full sm:w-[380px] h-[42px]">
            {(["all", "completed", "scheduled"] as AssignmentFilter[]).map((tab) => (
              <button
                key={tab}
                role="tab"
                aria-selected={activeTab === tab}
                tabIndex={activeTab === tab ? 0 : -1}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 h-full text-[14px] font-medium rounded-[9px] transition-colors ${
                  activeTab === tab
                    ? "bg-white text-[#1D2026] shadow-sm border border-[#FFFFFF]"
                    : "text-[#8C8F94] hover:text-[#1D2026]"
                }`}>
                {tab === "all"
                  ? "All Assignments"
                  : tab === "completed"
                    ? "Completed"
                    : "Scheduled"}
              </button>
            ))}
          </div>

          {/* Search Bar */}
          <div
            role="search"
            className="flex items-center bg-white border border-[#E4E7EC] rounded-[10.69px] shadow-sm overflow-hidden w-full sm:w-[324px] h-[38px]">
            <input
              type="search"
              placeholder="Search assignments"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 px-4 py-2 text-sm text-[#1D2026] placeholder-[#626784] focus:outline-none"
              aria-label="Search assignments"
            />
            <button
              type="button"
              aria-label="Search"
              className="flex items-center justify-center w-[39px] h-[38px] bg-[#7591B0] rounded-[10.69px] hover:bg-[#6581A0] transition-colors">
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M7.33333 12.6667C10.2789 12.6667 12.6667 10.2789 12.6667 7.33333C12.6667 4.38781 10.2789 2 7.33333 2C4.38781 2 2 4.38781 2 7.33333C2 10.2789 4.38781 12.6667 7.33333 12.6667Z"
                  stroke="white"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M14 14L11.1 11.1"
                  stroke="white"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </>
  );
};


