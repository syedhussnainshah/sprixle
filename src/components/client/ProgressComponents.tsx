import React from "react";
import { useWeeklyMoodData } from "@/hooks/useWeeklyMoodData";
import { useHeatmapData } from "@/hooks/useHeatmapData";
import dayjs from "dayjs";

// Reusable Progress Components

export const StatCard: React.FC<{
  id: string;
  icon: React.ReactNode;
  title: string;
  value: string;
  subtitle: string;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  className?: string;
}> = ({ id, icon, title, value, subtitle, className = "" }) => {
  return (
    <div
      className={`bg-white rounded-lg p-6 shadow-sm border border-gray-200 ${className}`}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="text-[#273445] text-[16px] font-[500]">{icon}</div>
          <h3 className="text-sm font-medium text-gray-900">{title}</h3>
        </div>
        {/* {trend && (
          <span
            className={`flex items-center gap-1 text-sm font-medium ${
              trend.isPositive ? "text-green-600" : "text-red-600"
            }`}>
            {trend.isPositive ? "↗" : "↘"}
            {trend.value}
          </span>
        )} */}
      </div>
      <div className="space-y-1">
        {id === "mood-trend" && (
          <div className="text-[24px] font-[700] text-[#4CD07E]">
            {value}{" "}
            <span className="text-[12px] font-[400] text-[#7D818B]">
              this month
            </span>
          </div>
        )}
        {id === "consistency" && (
          <div className="text-[24px] font-[700] text-[#273445]">
            {value}{" "}
            <span className="text-[12px] font-[400] text-[#7D818B]">
              average mood
            </span>
          </div>
        )}
        {id === "quality-score" && (
          <div className="text-[24px] font-[700] text-[#273445]">
            {value}{" "}
            <span className="text-[12px] font-[400] text-[#4CD07E]">+0.5</span>
          </div>
        )}
        {id === "consistency" ? (
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full bg-[#7591B0]`}
              style={{ width: `${Math.min(60, 100)}%` }}
            />
          </div>
        ) : (
          <></>
        )}
        <div className="text-[12px] font-[400] text-[#7D818B]">{subtitle}</div>
      </div>
    </div>
  );
};

export const ProgressBar: React.FC<{
  label: string;
  value: number;
  total: number;
  percentage?: number;
  color?: string;
  showValues?: boolean;
  className?: string;
}> = ({
  label,
  value,
  total,
  percentage = Math.round((value / total) * 100),
  color = "bg-[#7591B0]",
  showValues = true,
  className = "",
}) => {
  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-700">{label}</span>
        {showValues && (
          <span className="text-sm text-gray-500">
            {value}/{total}
          </span>
        )}
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div
          className={`h-2 rounded-full ${color}`}
          style={{ width: `${Math.min(percentage, 100)}%` }}
        />
      </div>
      <div className="text-right text-xs text-gray-500">{percentage}%</div>
    </div>
  );
};

export const BadgeCard: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  earnedDate: string;
  color?: string;
  className?: string;
}> = ({ icon, title, description, earnedDate, className = "" }) => {
  return (
    <div
      className={`bg-white rounded-xl p-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow ${className}`}>
      <div className="flex items-start flex-col gap-3">
        <div className="flex items-center gap-3 w-full">
          <div className={` rounded-full`}>{icon}</div>
          <div className="flex-1 min-w-0">
            <h4 className="text-[12px] font-[600] text-[#273445] truncate">
              {title}
            </h4>
            <p className="text-[12px] font-[400] text-[#626784] mt-1">
              {description}
            </p>
          </div>
        </div>

        <p className="text-[12px] font-[600] text-[#273445] border border-[#CFE5FC] rounded-full mt-2 px-3 py-1">
          {earnedDate}
        </p>
      </div>
    </div>
  );
};

export const InsightCard: React.FC<{
  type: "success" | "info" | "warning";
  title: string;
  message: string;
  className?: string;
}> = ({ type, title, message, className = "" }) => {
  const getStyles = () => {
    switch (type) {
      case "success":
        return {
          bg: "bg-[#E9FBF0]",
          border: "border-[#CFE5FC]",
          icon: "text-green-600",
          title: "text-[#273445]",
        };
      case "info":
        return {
          bg: "bg-blue-50",
          border: "border-blue-200",
          icon: "text-blue-600",
          title: "text-blue-800",
        };
      case "warning":
        return {
          bg: "bg-gray-50",
          border: "border-gray-200",
          icon: "text-gray-600",
          title: "text-gray-800",
        };
      default:
        return {
          bg: "bg-gray-50",
          border: "border-gray-200",
          icon: "text-gray-600",
          title: "text-gray-800",
        };
    }
  };

  const styles = getStyles();
  const getIcon = () => {
    switch (type) {
      case "success":
        return (
          <svg
            width="22"
            height="22"
            viewBox="0 0 22 22"
            fill="none"
            xmlns="http://www.w3.org/2000/svg">
            <circle cx="11" cy="11" r="11" fill="#D9D9D9" />
            <path
              d="M11.5 9.6101C11.2836 9.6101 11.0798 9.50822 10.95 9.3351C10.7559 9.07633 10.3964 8.75109 9.94196 8.57594C9.51086 8.40979 8.9831 8.37158 8.36996 8.67814C7.61849 9.05388 7.34643 9.67421 7.39496 10.4022C7.44641 11.174 7.87071 12.0554 8.54864 12.7333C9.27261 13.4573 10.6485 14.7504 11.5157 15.4568C12.4385 14.7442 13.6984 13.4863 14.4514 12.7333C15.1293 12.0554 15.5536 11.174 15.605 10.4022C15.6536 9.67421 15.3815 9.05387 14.6301 8.67814C14.0169 8.37158 13.4891 8.40979 13.0581 8.57594C12.6036 8.75108 12.2441 9.07632 12.05 9.3351C11.9202 9.50822 11.7164 9.6101 11.5 9.6101ZM11.0176 8.42329C11.2173 8.58795 11.3803 8.76298 11.5 8.9226C11.6197 8.76298 11.7827 8.58795 11.9825 8.42329C12.6431 7.87871 13.7063 7.44761 14.9375 8.06322C17 9.09447 16.4844 11.6726 14.9375 13.2195C14.1827 13.9743 12.8534 15.3036 11.8812 16.0429C11.6565 16.2137 11.3493 16.2061 11.1297 16.0288C10.2384 15.3095 8.80673 13.9637 8.0625 13.2195C6.51562 11.6726 6 9.09447 8.0625 8.06322C9.29374 7.44761 10.3569 7.87871 11.0176 8.42329Z"
              fill="#212121"
            />
          </svg>
        );
      case "info":
        return (
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="2" />
            <path
              d="M8 4V8M8 12H8.01"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        );
      case "warning":
        return (
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path
              d="M8 4V8M8 12H8.01M2 14H14L8 2L2 14Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        );
    }
  };

  return (
    <div
      className={`rounded-lg p-4  ${styles.bg} ${styles.border} border ${className}`}>
      <div className="flex items-start gap-3">
        <div className={`${styles.icon} mt-0.5`}>{getIcon()}</div>
        <div className="flex-1">
          <h4
            className={`text-[#273445] font-[600] text-[12px] ${styles.title}`}>
            {title}
          </h4>
          <p className="text-sm font-[400] text-[#626784] mt-1">{message}</p>
        </div>
      </div>
    </div>
  );
};

export const CalendarHeatmap: React.FC<{
  title: string;
  subtitle: string;
  percentage?: number;
  data?: number[][];
  userId?: string;
  className?: string;
}> = ({
  title,
  subtitle,
  percentage,
  data: propData,
  userId,
  className = "",
}) => {
  const { data: fetchedData, loading, rawData } = useHeatmapData(userId);

  // Use prop data if provided, otherwise use fetched data, fallback to default
  const data = propData ||
    fetchedData || [
      [0.8, 1.0, 0.6, 0.9, 0.7, 0.0, 0.5],
      [0.9, 0.8, 1.0, 0.6, 0.8, 0.4, 0.7],
      [0.7, 0.9, 0.8, 1.0, 0.9, 0.8, 0.6],
      [0.8, 0.9, 1.0, 0.8, 0.9, 0.7, 0.9],
    ];

  // Calculate percentage from real data if not provided
  const calculatedPercentage =
    percentage ||
    (rawData.length > 0
      ? Math.round(
          (rawData.filter((day) => day.entries > 0).length / rawData.length) *
            100
        )
      : 89);

  if (loading && !propData) {
    return (
      <div
        className={`bg-white rounded-lg p-6 shadow-sm border border-gray-200 ${className}`}>
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2 mb-6"></div>
          <div className="space-y-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex gap-1">
                {[1, 2, 3, 4, 5, 6, 7].map((j) => (
                  <div key={j} className="w-4 h-4 bg-gray-200 rounded"></div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const getDayIntensity = (value: number, isFutureDate?: boolean) => {
    if (isFutureDate) return "bg-gray-50 border border-gray-200 border-dashed";
    if (value === 0) return "bg-gray-100";
    if (value <= 0.25) return "bg-[#70C7E4] bg-opacity-20";
    if (value <= 0.5) return "bg-[#70C7E4] bg-opacity-40";
    if (value <= 0.75) return "bg-[#70C7E4] bg-opacity-60";
    return "bg-[#70C7E4] bg-opacity-80";
  };

  return (
    <div
      className={`bg-white rounded-lg p-6 shadow-sm border border-gray-200 ${className}`}>
      <div className="flex items-start justify-start gap-2">
        <div className=" h-[28px] w-[24px] flex justify-center items-center">
          <svg
            width="17"
            height="19"
            viewBox="0 0 17 19"
            fill="none"
            xmlns="http://www.w3.org/2000/svg">
            <path
              d="M13.9778 2.68542H2.62222C1.72629 2.68542 1 3.44002 1 4.37085V16.1688C1 17.0997 1.72629 17.8543 2.62222 17.8543H13.9778C14.8737 17.8543 15.6 17.0997 15.6 16.1688V4.37085C15.6 3.44002 14.8737 2.68542 13.9778 2.68542Z"
              stroke="#626784"
              stroke-width="0.950159"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path
              d="M11.5444 1V4.37085M5.05556 1V4.37085M1 7.7417H15.6"
              stroke="#626784"
              stroke-width="0.950159"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </div>
        <div className="">
          <h3 className="text-[21px] font-[600] text-[#273445]">{title}</h3>
          <p className="text-[14px] font-[500] text-[#626784]">{subtitle}</p>
        </div>
      </div>
      <div className="flex justify-center items-center flex-col mt-2">
        <div className="text-[38px] font-[700] text-[#7591B0]">
          {calculatedPercentage}%
        </div>
        <div className="text-[12px] font-[400] text-[#7D818B]">
          Weekly consistency rate
        </div>
      </div>

      <div className="space-y-2 flex justify-center items-center flex-col gap-2">
        <div className="flex justify-center items-center text-xs text-gray-500 gap-1 text-center mb-2 w-full">
          {["S", "M", "T", "W", "T", "F", "S"].map((day, i) => (
            <div key={i} className="w-full   text-center">
              {day}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1 w-full ">
          {data.flat().map((value, i) => {
            const dayData = rawData[i];
            const isFutureDate = dayData
              ? dayjs(dayData.date).isAfter(dayjs(), "day")
              : false;

            return (
              <div key={i} className=" flex justify-center items-center">
                <div
                  className={`w-[17px] h-[17px] rounded-sm ${getDayIntensity(
                    value,
                    isFutureDate
                  )} cursor-help transition-colors hover:ring-2 hover:ring-blue-300`}
                  title={
                    isFutureDate
                      ? `${dayData?.date}: Future date`
                      : dayData
                      ? `${dayData.date}: ${
                          dayData.entries
                        } entries (${Math.round(value * 100)}% intensity)`
                      : `${Math.round(value * 100)}% activity`
                  }
                />
              </div>
            );
          })}
        </div>
        <div className="text-[12px] font-[400] text-[#7D818B] text-center">
          Last 4 weeks
        </div>
      </div>
    </div>
  );
};

export const MoodOverTimeChart: React.FC<{
  userId?: string;
  data?: Array<{ week: string; rating: number; entries: number }>;
  className?: string;
}> = ({ userId, data: propData, className = "" }) => {
  const { data: fetchedData, loading } = useWeeklyMoodData(userId);
  // Use prop data if provided, otherwise use fetched data, fallback to default
  const data = propData ||
    fetchedData || [
      { week: "Week 1", rating: 6.2, entries: 4 },
      { week: "Week 2", rating: 7.1, entries: 5 },
      { week: "Week 3", rating: 7.8, entries: 6 },
      { week: "Week 4", rating: 8.2, entries: 8 },
    ];

  if (loading && !propData) {
    return (
      <div
        className={`bg-white rounded-lg p-6 shadow-sm border border-gray-200 ${className}`}>
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 rounded w-3/4"></div>
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex gap-2">
              <div className="h-4 bg-gray-200 rounded w-16"></div>
              <div className="h-2 bg-gray-200 rounded flex-1 mt-1"></div>
              <div className="h-4 bg-gray-200 rounded w-12"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`bg-white rounded-lg p-6 flex flex-col justify-start gap-8 items-center shadow-sm border border-gray-200 ${className}`}>
      <div className="flex items-center gap-3 mb-6 w-full">
        <div className="text-[#7591B0]">
          <svg
            width="22"
            height="12"
            viewBox="0 0 22 12"
            fill="none"
            xmlns="http://www.w3.org/2000/svg">
            <path
              d="M7.79412 4.70588L8.25894 4.29916L7.8242 3.80231L7.35738 4.26914L7.79412 4.70588ZM12.1176 9.64706L11.6528 10.0538L12.0876 10.5506L12.5544 10.0838L12.1176 9.64706ZM21.3824 1C21.3824 0.658883 21.1058 0.382353 20.7647 0.382353H15.2059C14.8648 0.382353 14.5882 0.658883 14.5882 1C14.5882 1.34112 14.8648 1.61765 15.2059 1.61765H20.1471V6.55882C20.1471 6.89994 20.4236 7.17647 20.7647 7.17647C21.1058 7.17647 21.3824 6.89994 21.3824 6.55882V1ZM1 11.5L1.43674 11.9367L8.23086 5.14262L7.79412 4.70588L7.35738 4.26914L0.563258 11.0633L1 11.5ZM7.79412 4.70588L7.32929 5.11261L11.6528 10.0538L12.1176 9.64706L12.5825 9.24034L8.25894 4.29916L7.79412 4.70588ZM12.1176 9.64706L12.5544 10.0838L21.2014 1.43674L20.7647 1L20.328 0.563258L11.6809 9.21032L12.1176 9.64706Z"
              fill="#4CD07E"
            />
          </svg>
        </div>
        <div>
          <h3 className="text-[21px] font-[600] text-[#273445]">
            Mood Over Time
          </h3>
          <p className="text-[14px] font-[500] text-[#626784]">
            Your emotional journey this month
          </p>
        </div>
      </div>

      <div className="space-y-3 w-full overflow-auto">
        {data.map((week, index) => (
          <div key={`${week.week}-${index}`} className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[14px] font-[500] text-[#626784] min-w-[95px] ">
                {week.week}
              </span>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="h-2 rounded-full bg-gradient-to-r from-[#7591B0] to-[#6580a0]"
                  style={{
                    width: `${Math.min(
                      week.rating > 0 ? week.rating : 0,
                      100
                    )}%`,
                  }}
                />
              </div>
              <div className="flex items-center gap-4">
                <span className="text-[14px] font-[500] text-[#626784] w-[50px] text-center">
                  {week.rating > 0 ? `${week.rating}/100` : "0/100"}
                </span>
                <span className="text-[12px] font-[600] text-[#273445] border border-[#CFE5FC] rounded-full px-2 p-1 w-[78px] text-center">
                  {week.entries} entries
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
