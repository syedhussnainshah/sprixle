"use client";

import React from "react";
import { useUserStreak } from "@/hooks/useUserStreak";
import { useReflectionStats } from "@/hooks/useReflectionStats";
import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import moment from "moment";
import { useAuth } from "@/contexts/AuthContext";

// Types
interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  type: "gold" | "blue" | "gray" | "lightgray";
  isNew?: boolean;
}

interface WeeklyProgressProps {
  className?: string;
}

const WeeklyProgressAndAchievements: React.FC<WeeklyProgressProps> = ({
  className = "",
}) => {
  const { currentStreak, loading: streakLoading } = useUserStreak();
  const { user } = useAuth();
  const supabase = createClient();

  // Use the reflection stats hook for weekly data
  const { weeklyStats, loading: weeklyLoading } = useReflectionStats({
    userId: user?.id,
    weeklyGoalTarget: 5,
    enabled: !!user?.id,
  });

  // State for weekly calendar data
  const [weeklyCalendarData, setWeeklyCalendarData] = useState<{
    days: Array<{ day: string; completed: boolean; date: moment.Moment }>;
    weeklyEntries: number;
    weeklyGoal: number;
    weeklyProgress: number;
  }>({
    days: [],
    weeklyEntries: 0,
    weeklyGoal: 5,
    weeklyProgress: 0,
  });

  // Fetch detailed weekly data for calendar view
  useEffect(() => {
    const fetchWeeklyCalendarData = async () => {
      if (!user?.id) return;

      try {
        // Get current week range (Monday to Sunday)
        const now = moment().utc();
        const startOfWeek = now.clone().startOf("isoWeek"); // Monday
        const endOfWeek = now.clone().endOf("isoWeek"); // Sunday

        // Fetch user responses for the current week
        const { data: weeklyResponses, error } = await supabase
          .from("daily_journaling")
          .select("created_at")
          .eq("user_id", user.id)
          .eq("type", "USER")
          .eq("entry_tag", "DAILY_PROMPT")
          .gte("created_at", startOfWeek.toISOString())
          .lte("created_at", endOfWeek.toISOString())
          .order("created_at", { ascending: true });

        if (error) {
          console.error("Error fetching weekly responses:", error);
          return;
        }

        // Create set of days with responses
        const responseDates = new Set(
          (weeklyResponses || []).map((response) =>
            moment(response.created_at).utc().format("YYYY-MM-DD")
          )
        );

        // Generate calendar data for the week (Monday to Sunday)
        const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
        const calendarDays = weekDays.map((dayName, index) => {
          const dayDate = startOfWeek.clone().add(index, "days");
          const dateKey = dayDate.format("YYYY-MM-DD");

          return {
            day: dayName,
            completed: responseDates.has(dateKey),
            date: dayDate,
          };
        });

        // Calculate weekly progress based on days completed (not entries)
        const completedDays = calendarDays.filter(
          (day) => day.completed
        ).length;
        const totalDaysInWeek = 7;
        const dayBasedProgress = Math.round(
          (completedDays / totalDaysInWeek) * 100
        );

        setWeeklyCalendarData({
          days: calendarDays,
          weeklyEntries: completedDays, // Number of days with entries
          weeklyGoal: totalDaysInWeek, // Goal is 7 days per week
          weeklyProgress: dayBasedProgress, // Percentage based on days, not entries
        });
      } catch (error) {
        console.error("Error fetching weekly calendar data:", error);
      }
    };

    fetchWeeklyCalendarData();
  }, [user?.id, supabase]);

  // Mock achievements data - you can make this dynamic too
  const achievements: Achievement[] = [
    {
      id: "consistency",
      title: "Consistency Champion",
      description: `${currentStreak} days in a row`,
      type: currentStreak >= 5 ? "gold" : "gold",
      icon: (
        <svg
          width="19"
          height="19"
          viewBox="0 0 19 19"
          fill="none"
          xmlns="http://www.w3.org/2000/svg">
          <path
            d="M10.1649 4.25723C9.56143 4.85041 9.15966 5.42381 9.04814 5.88411C9.02949 5.95838 9.0194 6.03454 9.01809 6.1111C9.01725 6.21496 8.99597 6.31765 8.95546 6.41328C8.91495 6.50892 8.85599 6.59564 8.78196 6.6685C8.70793 6.74135 8.62028 6.79891 8.524 6.83789C8.42773 6.87687 8.32472 6.89651 8.22086 6.89567C8.11699 6.89484 8.01431 6.87356 7.91867 6.83305C7.82304 6.79254 7.73631 6.73358 7.66346 6.65955C7.59061 6.58552 7.53305 6.49787 7.49407 6.40159C7.45509 6.30532 7.43545 6.20231 7.43629 6.09845C7.43859 5.90116 7.46354 5.70478 7.51063 5.51318C7.70677 4.70093 8.2604 3.91161 9.05684 3.12862C9.52039 2.67527 10.0206 2.26101 10.5524 1.89007C10.6763 1.80641 10.8213 1.75954 10.9706 1.7549C11.12 1.75026 11.2676 1.78803 11.3964 1.86385C11.5252 1.93966 11.6299 2.05042 11.6983 2.18327C11.7667 2.31613 11.7961 2.46566 11.7831 2.61453C11.6629 3.9994 12.3288 5.36528 13.8869 6.7715C14.7718 7.65635 15.3745 8.78374 15.6187 10.0111C15.8629 11.2385 15.7377 12.5107 15.2588 13.6669C14.7799 14.8231 13.9689 15.8113 12.9284 16.5066C11.8879 17.2019 10.6646 17.573 9.41314 17.573C8.1617 17.573 6.93837 17.2019 5.89785 16.5066C4.85733 15.8113 4.04636 14.8231 3.56749 13.6669C3.08863 12.5107 2.96337 11.2385 3.20757 10.0111C3.45177 8.78374 4.05446 7.65635 4.93941 6.7715C5.03059 6.6804 5.14266 6.61297 5.26585 6.57507C5.38904 6.53717 5.51963 6.52995 5.64625 6.55404C5.77287 6.57813 5.89168 6.6328 5.99235 6.7133C6.09302 6.79379 6.17248 6.89767 6.22384 7.01589C7.06298 8.94727 8.19555 10.079 9.62866 10.4848C9.73079 10.511 9.82664 10.5575 9.91057 10.6213C9.99451 10.6851 10.0648 10.7651 10.1174 10.8565C10.1699 10.948 10.2037 11.049 10.2166 11.1536C10.2296 11.2583 10.2215 11.3645 10.1928 11.466C10.1641 11.5674 10.1154 11.6621 10.0496 11.7445C9.98374 11.8269 9.9021 11.8953 9.80945 11.9456C9.7168 11.996 9.61501 12.0273 9.51007 12.0378C9.40514 12.0482 9.29917 12.0376 9.19841 12.0065C7.60475 11.5557 6.31953 10.4721 5.3491 8.79383C4.74901 9.7865 4.53328 10.9646 4.74268 12.1055C4.95208 13.2464 5.5721 14.2711 6.48559 14.9859C7.39908 15.7008 8.54277 16.0563 9.70055 15.9853C10.8583 15.9143 11.95 15.4217 12.7693 14.6006C14.6224 12.7475 14.6224 9.7437 12.7986 7.91831C11.4635 6.71535 10.6284 5.44121 10.3207 4.10775L10.1657 4.25723H10.1649Z"
            fill={currentStreak >= 5 ? "#FBC33C" : "#FBC33C"}
          />
        </svg>
      ),
    },
    {
      id: "reflection",
      title: "Reflection Master",
      description: `${weeklyStats.completed} total entries this week`,
      type: "blue",
      icon: (
        <svg
          width="14"
          height="16"
          viewBox="0 0 14 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg">
          <path
            d="M13.3245 12.1257L11.1853 8.42471C11.6196 7.69609 11.874 6.84785 11.875 5.93823C11.875 3.24585 9.69239 1.06323 7.00001 1.06323C4.30762 1.06323 2.12501 3.24585 2.12501 5.93823C2.12501 6.84845 2.37907 7.69733 2.81335 8.42641L0.675177 12.1257C0.609946 12.2416 0.61077 12.3834 0.677375 12.4985C0.744758 12.6143 0.867896 12.6863 1.00184 12.6882L3.365 12.7227L4.5702 14.7478C4.59029 14.7797 4.61428 14.809 4.64161 14.835C4.71142 14.9012 4.80393 14.9382 4.90015 14.9382C4.91805 14.9381 4.9359 14.9369 4.95362 14.9346C5.06742 14.918 5.16735 14.8503 5.22498 14.7507L7.00101 11.6778L8.7754 14.7507C8.83523 14.8511 8.93836 14.918 9.05445 14.9316C9.06983 14.9331 9.08521 14.9346 9.10133 14.9346C9.20309 14.934 9.3005 14.8931 9.37232 14.821C9.3942 14.799 9.41338 14.7744 9.42945 14.7478L10.635 12.7227L13 12.6882C13.0657 12.6882 13.1303 12.6708 13.1872 12.638C13.3666 12.5344 13.428 12.3051 13.3245 12.1257ZM4.89356 13.8242L3.90223 12.1587C3.83558 12.0468 3.71569 11.9775 3.58546 11.9756L1.64454 11.9478L3.29162 9.0979C4.11358 10.0616 5.30331 10.6982 6.64442 10.7953L4.89356 13.8242ZM7.00001 10.0632C5.55627 10.0632 4.28767 9.32019 3.55062 8.19702C3.54975 8.19592 3.54934 8.1946 3.54847 8.19345C3.12394 7.54503 2.87501 6.77113 2.87501 5.93823C2.87501 3.66008 4.72185 1.81323 7.00001 1.81323C9.27706 1.81593 11.1223 3.66118 11.125 5.93823C11.125 6.77155 10.8759 7.54576 10.451 8.19437C10.4509 8.19441 10.451 8.19432 10.451 8.19437C9.71422 9.31891 8.4448 10.0632 7.00001 10.0632ZM10.4146 11.9756C10.2842 11.9775 10.1642 12.0468 10.0974 12.1587L9.10645 13.8242L7.43433 10.9281L7.51723 10.7846C8.79224 10.6487 9.91852 10.0208 10.7074 9.09566L12.3555 11.9478L10.4146 11.9756Z"
            fill="#369EF3"
          />
        </svg>
      ),
    },
    {
      id: "weekly_progress",
      title:
        weeklyStats.percentage >= 100 ? "Week Champion" : "Making Progress",
      description: `${weeklyStats.percentage}% weekly goal`,
      type:
        weeklyStats.percentage >= 100
          ? "gold"
          : weeklyStats.percentage >= 60
          ? "blue"
          : "gray",
      icon: (
        <svg
          width="17"
          height="9"
          viewBox="0 0 17 9"
          fill="none"
          xmlns="http://www.w3.org/2000/svg">
          <path
            d="M6 3.5L6.35355 3.14645L6.01644 2.80933L5.66366 3.13003L6 3.5ZM9.5 7L9.14645 7.35355L9.5 7.70711L9.85355 7.35355L9.5 7ZM16.5 0.5C16.5 0.223858 16.2761 0 16 0H11.5C11.2239 0 11 0.223858 11 0.5C11 0.776142 11.2239 1 11.5 1H15.5V5C15.5 5.27614 15.7239 5.5 16 5.5C16.2761 5.5 16.5 5.27614 16.5 5V0.5ZM0.5 8.5L0.836336 8.86997L6.33634 3.86997L6 3.5L5.66366 3.13003L0.163664 8.13003L0.5 8.5ZM6 3.5L5.64645 3.85355L9.14645 7.35355L9.5 7L9.85355 6.64645L6.35355 3.14645L6 3.5ZM9.5 7L9.85355 7.35355L16.3536 0.853553L16 0.5L15.6464 0.146447L9.14645 6.64645L9.5 7Z"
            fill="black"
          />
        </svg>
      ),
    },
    {
      id: "streak_milestone",
      title:
        currentStreak >= 21
          ? "3-Week Streak"
          : currentStreak >= 7
          ? "Week Streak"
          : "Building Habits",
      description:
        currentStreak > 0
          ? `${currentStreak} day streak`
          : "Start your streak today",
      type: "lightgray",
      icon: (
        <svg
          width="12"
          height="14"
          viewBox="0 0 12 14"
          fill="none"
          xmlns="http://www.w3.org/2000/svg">
          <g clipPath="url(#clip0_1388_183)">
            <path
              d="M10.2 1.90906H1.79998C1.13723 1.90906 0.599976 2.47888 0.599976 3.18178V12.0909C0.599976 12.7938 1.13723 13.3636 1.79998 13.3636H10.2C10.8627 13.3636 11.4 12.7938 11.4 12.0909V3.18178C11.4 2.47888 10.8627 1.90906 10.2 1.90906Z"
              stroke="#626784"
              strokeWidth="0.82"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M8.39998 0.636353V3.18181M3.59998 0.636353V3.18181M0.599976 5.72726H11.4"
              stroke="#626784"
              strokeWidth="0.82"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
          <defs>
            <clipPath id="clip0_1388_183">
              <rect width="12" height="14" fill="white" />
            </clipPath>
          </defs>
        </svg>
      ),
    },
  ];

  const getAchievementStyles = (type: Achievement["type"]) => {
    switch (type) {
      case "gold":
        return "border-[#FBC33C] bg-[#FDFAEF]";
      case "blue":
        return "border-[#369EF3] bg-[#F0F8FF]";
      case "gray":
        return "bg-[#F0F0F0] border-[#FBFAFD]";
      default:
        return "bg-[#FBFAFD] border-[#FBFAFD]";
    }
  };

  const getIconStyles = (type: Achievement["type"]) => {
    switch (type) {
      case "gold":
        return "";
      case "blue":
        return "flex justify-center items-center";
      case "gray":
        return "";
      default:
        return "";
    }
  };

  // Show loading state
  if (streakLoading || weeklyLoading || !user) {
    return (
      <div className={`grid grid-cols-1 lg:grid-cols-2 gap-6 ${className}`}>
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="animate-pulse">
            <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-2/3 mb-6"></div>
            <div className="grid grid-cols-7 gap-2 mb-4">
              {Array.from({ length: 7 }).map((_, i) => (
                <div key={i} className="h-12 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="animate-pulse">
            <div className="h-6 bg-gray-200 rounded w-1/2 mb-4"></div>
            <div className="space-y-3 grid grid-cols-2 gap-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-16 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`grid grid-cols-1 lg:grid-cols-2 gap-6 ${className}`}>
      {/* Weekly Progress Card */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-[16px] font-[600] text-[#273445]">
              This Week’s Progress
            </h3>
            <p className="text-[12px] font-[500] text-[#626784]">
              Your journaling cadence and mood patterns
            </p>
          </div>
          <button className="p-2 hover:bg-gray-50 rounded-lg transition-colors">
            <svg
              width="14"
              height="16"
              viewBox="0 0 14 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg">
              <g clip-path="url(#clip0_1388_177)">
                <path
                  d="M11.9 2.18182H2.10001C1.32681 2.18182 0.700012 2.83305 0.700012 3.63637V13.8182C0.700012 14.6215 1.32681 15.2727 2.10001 15.2727H11.9C12.6732 15.2727 13.3 14.6215 13.3 13.8182V3.63637C13.3 2.83305 12.6732 2.18182 11.9 2.18182Z"
                  stroke="#626784"
                  stroke-width="0.82"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
                <path
                  d="M9.80001 0.727264V3.63636M4.20001 0.727264V3.63636M0.700012 6.54545H13.3"
                  stroke="#626784"
                  stroke-width="0.82"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </g>
              <defs>
                <clipPath id="clip0_1388_177">
                  <rect width="14" height="16" fill="white" />
                </clipPath>
              </defs>
            </svg>
          </button>
        </div>

        {/* Weekly Calendar */}
        <div className="overflow-auto">
          <div className="grid grid-cols-7 gap-2 mb-6 min-w-[600px]">
            {weeklyCalendarData.days.map(({ day, completed, date }) => {
              const isToday = date.isSame(moment().utc(), "day");
              const isFuture = date.isAfter(moment().utc(), "day");

              return (
                <div
                  key={day}
                  className="flex flex-col justify-center items-center">
                  <div className="text-xs font-medium text-[#7D818B] mb-2">
                    {day}
                  </div>
                  <div
                    className={`w-12 h-12 rounded-lg flex items-center justify-center transition-colors border border-[#D9D9D9] ${
                      isToday ? "border-[#7591B0] bg-[#F8F9FA]" : ""
                    } ${isFuture ? "opacity-50" : ""}`}
                    title={`${date.format("MMM D")} ${
                      completed ? "- Completed" : "- Not completed"
                    }`}>
                    {completed && (
                      <svg
                        width="10"
                        height="10"
                        viewBox="0 0 10 10"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg">
                        <circle cx="5" cy="5" r="5" fill="#273445" />
                      </svg>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Progress Stats */}
        <div className="flex items-center justify-between flex-wrap md:flex-nowrap gap-2">
          <div className="flex items-center space-x-4 flex-wrap md:flex-nowrap gap-2">
            <div className="flex items-center space-x-2">
              <div className="">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 14 14"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M13.3245 11.1257L11.1853 7.42471C11.6196 6.69609 11.874 5.84785 11.875 4.93823C11.875 2.24585 9.69239 0.0632324 7.00001 0.0632324C4.30762 0.0632324 2.12501 2.24585 2.12501 4.93823C2.12501 5.84845 2.37907 6.69733 2.81335 7.42641L0.675177 11.1257C0.609946 11.2416 0.61077 11.3834 0.677375 11.4985C0.744758 11.6143 0.867896 11.6863 1.00184 11.6882L3.365 11.7227L4.5702 13.7478C4.59029 13.7797 4.61428 13.809 4.64161 13.835C4.71142 13.9012 4.80393 13.9382 4.90015 13.9382C4.91805 13.9381 4.9359 13.9369 4.95362 13.9346C5.06742 13.918 5.16735 13.8503 5.22498 13.7507L7.00101 10.6778L8.7754 13.7507C8.83523 13.8511 8.93836 13.918 9.05445 13.9316C9.06983 13.9331 9.08521 13.9346 9.10133 13.9346C9.20309 13.934 9.3005 13.8931 9.37232 13.821C9.3942 13.799 9.41338 13.7744 9.42945 13.7478L10.635 11.7227L13 11.6882C13.0657 11.6882 13.1303 11.6708 13.1872 11.638C13.3666 11.5344 13.428 11.3051 13.3245 11.1257ZM4.89356 12.8242L3.90223 11.1587C3.83558 11.0468 3.71569 10.9775 3.58546 10.9756L1.64454 10.9478L3.29162 8.0979C4.11358 9.06158 5.30331 9.69824 6.64442 9.79529L4.89356 12.8242ZM7.00001 9.06323C5.55627 9.06323 4.28767 8.32019 3.55062 7.19702C3.54975 7.19592 3.54934 7.1946 3.54847 7.19345C3.12394 6.54503 2.87501 5.77113 2.87501 4.93823C2.87501 2.66008 4.72185 0.813232 7.00001 0.813232C9.27706 0.815933 11.1223 2.66118 11.125 4.93823C11.125 5.77155 10.8759 6.54576 10.451 7.19437C10.4509 7.19441 10.451 7.19432 10.451 7.19437C9.71422 8.31891 8.4448 9.06323 7.00001 9.06323ZM10.4146 10.9756C10.2842 10.9775 10.1642 11.0468 10.0974 11.1587L9.10645 12.8242L7.43433 9.92813L7.51723 9.78462C8.79224 9.64871 9.91852 9.02075 10.7074 8.09566L12.3555 10.9478L10.4146 10.9756Z"
                    fill="#FBC339"
                  />
                </svg>
              </div>
              <span className="text-sm font-medium text-[#273445]">
                {weeklyCalendarData.weeklyEntries} entries this week
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="">
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 13 13"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg">
                  <g clip-path="url(#clip0_1388_191)">
                    <path
                      d="M6.21291 12.8646C9.56312 12.8646 12.2904 10.1373 12.2904 6.78709C12.2904 5.85814 12.0792 4.95897 11.6648 4.11397C11.5998 3.98126 11.4373 3.92439 11.3019 3.98939C11.2698 4.00499 11.2412 4.02676 11.2175 4.05346C11.1939 4.08016 11.1758 4.11126 11.1642 4.14498C11.1526 4.17869 11.1478 4.21436 11.1501 4.24994C11.1523 4.28552 11.1616 4.32031 11.1773 4.3523C11.5564 5.12147 11.7487 5.94209 11.7487 6.78709C11.7487 9.83939 9.2652 12.3229 6.21291 12.3229C3.16061 12.3229 0.677073 9.83939 0.677073 6.78709C0.677073 3.7348 3.16061 1.25126 6.21291 1.25126C7.05791 1.25126 7.87853 1.44355 8.6477 1.82272C8.78312 1.88772 8.94561 1.83355 9.01062 1.69814C9.07561 1.56272 9.02145 1.40293 8.88603 1.33522C8.04103 0.920845 7.14187 0.709595 6.21291 0.709595C2.8627 0.709595 0.135406 3.43689 0.135406 6.78709C0.135406 10.1373 2.8627 12.8646 6.21291 12.8646Z"
                      fill="#35C96D"
                    />
                    <path
                      d="M10.9904 3.77271C11.0608 3.77271 11.1313 3.74292 11.1827 3.69417L12.786 2.09084C12.8646 2.01229 12.8863 1.89584 12.8456 1.79563C12.825 1.74566 12.7901 1.70285 12.7453 1.67252C12.7005 1.64219 12.6478 1.62567 12.5938 1.625H11.375V0.406253C11.375 0.29792 11.31 0.197712 11.2071 0.157087C11.1069 0.116462 10.9904 0.138128 10.9119 0.21667L9.30854 1.82C9.25708 1.87146 9.22729 1.94188 9.23 2.015L9.24625 3.37459L6.02333 6.5975C5.98554 6.63533 5.95984 6.68353 5.94949 6.73598C5.93915 6.78844 5.94463 6.84279 5.96523 6.89213C5.98584 6.94147 6.02064 6.98357 6.06523 7.01309C6.10981 7.04261 6.16216 7.05821 6.21563 7.05792C6.28604 7.05792 6.35375 7.03084 6.40792 6.97938L9.63083 3.75646L10.9904 3.77271C10.9877 3.77271 10.9877 3.77271 10.9904 3.77271ZM9.7825 3.2175L9.77167 2.12334L10.8333 1.05896V1.89584C10.8333 2.04479 10.9552 2.16667 11.1042 2.16667H11.941L10.8794 3.22834L9.7825 3.2175Z"
                      fill="#35C96D"
                    />
                    <path
                      d="M6.58937 5.43562C6.62352 5.44523 6.65922 5.44801 6.69444 5.44382C6.72966 5.43962 6.76371 5.42853 6.79464 5.41118C6.82557 5.39383 6.85279 5.37055 6.87472 5.34268C6.89666 5.31481 6.9129 5.28289 6.9225 5.24875C6.9321 5.21461 6.93489 5.1789 6.93069 5.14368C6.9265 5.10847 6.91541 5.07442 6.89805 5.04348C6.8807 5.01255 6.85743 4.98534 6.82956 4.9634C6.80169 4.94146 6.76977 4.92523 6.73563 4.91562C6.56229 4.86687 6.38625 4.8425 6.21292 4.8425C5.13771 4.8425 4.26562 5.71729 4.26562 6.78979C4.26562 7.86229 5.14042 8.73708 6.21292 8.73708C7.28813 8.73708 8.16021 7.86229 8.16021 6.78979C8.16021 6.61646 8.13583 6.44042 8.08708 6.26708C8.07748 6.23294 8.06125 6.20102 8.03931 6.17315C8.01737 6.14528 7.99016 6.12201 7.95922 6.10465C7.92829 6.0873 7.89424 6.07621 7.85902 6.07201C7.8238 6.06782 7.7881 6.0706 7.75396 6.08021C7.71981 6.08981 7.6879 6.10604 7.66003 6.12798C7.63216 6.14992 7.60888 6.17713 7.59153 6.20807C7.57418 6.239 7.56309 6.27305 7.55889 6.30827C7.5547 6.34349 7.55748 6.37919 7.56708 6.41333C7.60229 6.54062 7.62125 6.66792 7.62125 6.7925C7.62125 7.56708 6.99021 8.19812 6.21563 8.19812C5.44104 8.19812 4.81 7.56708 4.81 6.7925C4.80458 5.88792 5.67125 5.17833 6.58937 5.43562Z"
                      fill="#35C96D"
                    />
                    <path
                      d="M8.43645 3.77272C8.5177 3.64543 8.47978 3.48022 8.35249 3.39897C7.71241 2.99096 6.96926 2.77393 6.2102 2.77335C3.99749 2.77335 2.19916 4.57439 2.19916 6.78439C2.19916 8.9971 4.0002 10.7981 6.2102 10.7981C8.4202 10.7981 10.2239 8.9971 10.2239 6.78439C10.2239 6.02876 10.0073 5.28668 9.59832 4.6421C9.51707 4.5148 9.34916 4.4796 9.22457 4.55814C9.09728 4.63939 9.05937 4.8046 9.14062 4.93189C9.49541 5.4898 9.68228 6.12897 9.68228 6.78168C9.68228 8.69647 8.12499 10.2538 6.2102 10.2538C4.29541 10.2538 2.74082 8.69647 2.74082 6.78168C2.74082 4.86689 4.29812 3.3123 6.2102 3.3123C6.86291 3.3123 7.50478 3.49918 8.05999 3.85397C8.08987 3.87392 8.12345 3.88765 8.15874 3.89437C8.19403 3.90108 8.23031 3.90064 8.26542 3.89306C8.30054 3.88548 8.33377 3.87092 8.36315 3.85025C8.39253 3.82958 8.41746 3.80321 8.43645 3.77272Z"
                      fill="#35C96D"
                    />
                  </g>
                  <defs>
                    <clipPath id="clip0_1388_191">
                      <rect width="13" height="13" fill="white" />
                    </clipPath>
                  </defs>
                </svg>
              </div>
              <span className="text-sm font-medium text-[#273445]">
                {weeklyCalendarData.weeklyProgress}% of weekly goal
              </span>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-xs font-medium text-green-600 bg-green-100 px-2 py-1 rounded-full">
              On Track
            </span>
          </div>
        </div>
      </div>

      {/* Recent Achievements Card */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-[#273445] mb-1">
              Recent Achievements
            </h3>
            <p className="text-sm text-[#7D818B]">
              Badges earned in your wellness journey
            </p>
          </div>
          {/* <div className="bg-[#7591B0] text-white text-xs font-medium px-2 py-1 rounded">
            {achievements.length}
          </div> */}
        </div>

        {/* Achievements List */}
        <div className="md:gap-3 md:grid md:grid-cols-2 gap-2 flex flex-wrap md:flex-nowrap">
          {achievements.map((achievement) => (
            <div
              key={achievement.id}
              className={`flex items-center space-x-3 p-3 rounded-lg border transition-colors hover:shadow-sm w-full ${getAchievementStyles(
                achievement.type
              )}`}>
              <div
                className={` h-10 rounded-full flex items-center justify-center flex-shrink-0 ${getIconStyles(
                  achievement.type
                )}`}>
                {achievement.icon}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-sm truncate">
                  {achievement.title}
                </h4>
                <p className="text-xs opacity-75 truncate">
                  {achievement.description}
                </p>
              </div>
              {achievement.isNew && (
                <div className="w-2 h-2 bg-orange-400 rounded-full flex-shrink-0"></div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default WeeklyProgressAndAchievements;
