import React from "react";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import { EngagementMetricsProps } from "@/types/dashboard";
import growth from "../../../../public/images/svg/growth.svg";
import Image from "next/image";

export default function EngagementMetrics({
  completionRate,
  trend,
}: EngagementMetricsProps) {
  // const getTrendIcon = () => {
  //   if (trend === "neutral") return null;

  //   const iconClass = trend === "up" ? "text-green-500" : "text-red-500";
  //   const Icon = trend === "up" ? ArrowTrendingUpIcon : ArrowTrendingDownIcon;

  //   return <Icon className={`h-4 w-4 ${iconClass}`} />;
  // };

  const getTrendColor = () => {
    if (trend === "up") return "#7591B0";
    if (trend === "down") return "#ef4444";
    return "#6b7280";
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <div className="p-2">
            <Image src={growth} alt="icons" width={20} height={20} />
          </div>
          <h2 className="text-[22px] font-bold text-[#273445]">
            Engagement Metrics
          </h2>
        </div>
        {/* {getTrendIcon()} */}
      </div>

      <div className="flex flex-col items-center">
        {/* Circular Progress */}
        <div className="w-32 h-32 mb-4">
          <CircularProgressbar
            value={completionRate}
            text={`${completionRate}%`}
            styles={buildStyles({
              textSize: "20px",
              pathColor: getTrendColor(),
              textColor: "#7591B0",
              trailColor: "#f3f4f6",
              backgroundColor: "#ffffff",
              pathTransitionDuration: 1.5,
            })}
          />
        </div>

        {/* Metric Details */}
        <div className="text-center">
          <p className="text-sm font-medium text-[#7591B0] mb-1">
            Weekly Completion Rate
          </p>
          {/* <p className="text-xs text-gray-500">
            Based on assigned journal prompts
          </p> */}
        </div>

        {/* Additional Stats */}
        {/* <div className="w-full mt-6 pt-6 border-t border-gray-200">
          <div className="grid grid-cols-2 gap-4 text-center">
            <div>
              <p className="text-lg font-semibold text-gray-900">142</p>
              <p className="text-xs text-gray-500">Total Entries</p>
            </div>
            <div>
              <p className="text-lg font-semibold text-gray-900">28</p>
              <p className="text-xs text-gray-500">Active Clients</p>
            </div>
          </div>
        </div> */}

        {/* Progress Bar for Weekly Goal */}
        <div className="w-full mt-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-[#7591B0] mb-1">
              Weekly Completion Rate
            </p>
            <span className="text-base font-medium text-[#6FB98A]">
              {completionRate}%
            </span>
          </div>
          <div className="w-full bg-[#F0F9F4] rounded-full h-2">
            <div
              className="bg-[#7591B0] h-2 rounded-full transition-all duration-1000"
              style={{ width: `${Math.min(completionRate, 100)}%` }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
}
