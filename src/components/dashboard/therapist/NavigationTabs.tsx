import React from "react";
import { NavigationTab, TabType } from "@/types/dashboard";
import blackProfile from "../../../../public/images/svg/black-profile.svg";
import geryArrowTrendingUp from "../../../../public/images/svg/grey-arrow-trending-up.svg";
import geryChat from "../../../../public/images/svg/grey-chat.svg";
import geryPerformance from "../../../../public/images/svg/grey-performance.svg";
import Image from "next/image";

interface NavigationTabsProps {
  activeTab: string;
  onTabChange: (tabId: TabType) => void;
  clientsCount?: number;
  messagesCount?: number;
}

export default function NavigationTabs({
  activeTab,
  onTabChange,
  clientsCount,
  messagesCount,
}: NavigationTabsProps) {
  const tabs: NavigationTab[] = [
    {
      id: "clients",
      label: "Clients",
      icon: blackProfile,
      count: clientsCount,
    },
    {
      id: "insights",
      label: "Insights",
      icon: geryArrowTrendingUp,
    },
    {
      id: "messages",
      label: "Messages",
      icon: geryChat,
      count: messagesCount,
    },
    {
      id: "group-sessions",
      label: "Group Sessions",
      icon: geryPerformance,
    },
  ];

  return (
    <div className="my-4">
      <div className="">
        <nav
          className="flex flex-wrap justify-between py-2  px-2 bg-[#EDEFF2] border-none rounded-lg "
          aria-label="Tabs">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`${
                  isActive
                    ? "border border-[#D9D9D9] text-black bg-white rounded-lg "
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                } whitespace-nowrap py-4 px-1  font-medium text-sm flex items-center justify-start  transition-colors  w-full md:max-w-[48%]  lg:max-w-[24%] lg:justify-center h-8 cursor-pointer`}>
                <span>
                  <Image src={tab.icon} alt="icon" />
                </span>
                <span
                  className={`
                 ${isActive ? "font-bold text-black" : "text-[#7591B0]"}
                text-sm ml-2`}>
                  {tab.label}
                </span>
                {/* {tab.count !== undefined && (
                  <span
                    className={`${
                      isActive
                        ? "bg-blue-100 text-blue-600"
                        : "bg-gray-100 text-gray-600"
                    } ml-2 py-0.5 px-2.5 rounded-full text-xs font-medium`}
                  >
                    {tab.count}
                  </span>
                )} */}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
