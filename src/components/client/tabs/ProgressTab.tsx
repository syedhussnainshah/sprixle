"use client";

import React, { useState, useEffect } from "react";
import { useUserStreak } from "@/hooks/useUserStreak";
import { useMonthlyReflections } from "@/hooks/useMonthlyReflections";
import { ToneChart } from "@/components/dashboard/therapist";
import { createClient } from "@/utils/supabase/client";
import type { ToneDataPoint } from "@/types/dashboard"; // use the shared type
import { useMonthlyAchievement } from "@/hooks/useMonthlyAchievement";
import { useAuth } from "@/contexts/AuthContext";

// ---- Types ----
interface Emotion {
  name: string;
  percentage: number;
}

interface AiInsights {
  summary?: string;
  tone_score?: number;
  tone_label?: string;
  emotions?: Emotion[];
  mood_tags?: string[];
  reflection?: string;
  journaling_prompt?: string;
}

interface SupabaseJournalingRow {
  created_at: string;
  ai_insights: string | AiInsights | null;
}

// ---- Component ----
const ProgressTab: React.FC = () => {
  const {
    loading: streakLoading,
    currentStreak,
    longestStreak,
  } = useUserStreak();
  const { loading: monthlyLoading, count: monthlyReflections } =
    useMonthlyReflections();
  const { user } = useAuth();
  const supabase = createClient();

  const [chartData, setChartData] = useState<ToneDataPoint[]>([]);
  const { loading: achievementLoading, achievement: monthlyAchievement } =
    useMonthlyAchievement();

  // Normalize chart data so all emotions exist for every date
  function normalizeChartData(data: ToneDataPoint[]): ToneDataPoint[] {
    const allEmotions = Array.from(
      new Set(
        data.flatMap((entry) => Object.keys(entry).filter((k) => k !== "date"))
      )
    );

    return data.map((entry) => {
      const normalized: ToneDataPoint = { date: entry.date };

      allEmotions.forEach((emotion) => {
        normalized[emotion] = (entry[emotion] as number) ?? 0;
      });

      return normalized;
    });
  }

  useEffect(() => {
    async function fetchToneData() {
      if (!user) return;

      const { data, error } = await supabase
        .from("daily_journaling")
        .select("created_at, ai_insights")
        .eq("user_id", user.id)
        .eq("type", "USER")
        .eq("entry_tag", "DAILY_PROMPT")
        .order("created_at", { ascending: false })
        .limit(7);

      if (error) {
        console.error("Error fetching journaling data:", error);
        return;
      }

      const formatted: ToneDataPoint[] = (
        (data as SupabaseJournalingRow[]) ?? []
      )
        .map((entry) => {
          let insights: AiInsights | null = null;

          try {
            if (typeof entry.ai_insights === "string") {
              insights = JSON.parse(entry.ai_insights);
            } else {
              insights = entry.ai_insights;
            }
          } catch (err) {
            console.warn("Failed to parse ai_insights:", err);
          }

          if (!insights?.emotions) return null;

          // Start with the date
          const chartEntry: ToneDataPoint = {
            date: new Date(entry.created_at).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            }),
          };

          // Add each emotion dynamically
          insights.emotions.forEach((e) => {
            chartEntry[e.name] = e.percentage;
          });

          return chartEntry;
        })
        .filter((d): d is ToneDataPoint => d !== null) // remove nulls safely
        .reverse();

      const normalized = normalizeChartData(formatted);
      setChartData(normalized);
      console.log("chartData======>", normalized);
    }

    fetchToneData();
  }, [user, supabase]);

  return (
    <div className="space-y-8  grid grid-cols-1 lg:grid-cols-3 gap-8 ">
      {/* Weekly Progress Chart */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 lg:col-span-2">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          Weekly Progress
        </h2>

        <ToneChart data={chartData} />
      </div>

      {/* Achievement Cards */}
      <div className=" space-y-6">
        {/* Monthly Achievement */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-[#273445]">
              Monthly Achievement
            </h3>
            <span className="px-2 py-1 bg-[#7591B0] text-[#FFFFFF] text-xs font-medium rounded-full">
              Top Performer
            </span>
          </div>
          <div className="text-center">
            <div className="text-[50px] font-bold text-[#7591B0] mb-2">
              {achievementLoading
                ? "…"
                : monthlyAchievement !== null
                ? `${monthlyAchievement}%`
                : "0%"}
            </div>
            <p className="text-[#6B7280] text-[16px] font-medium">
              {achievementLoading
                ? "Calculating achievement…"
                : `You've written more than ${
                    monthlyAchievement ?? 0
                  }% of users this month`}
            </p>
          </div>
        </div>

        {/* Streak Health */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-[#273445]">
              Streak Health
            </h3>
            <span className="px-2 py-1 bg-[#1093D5] text-[#FFFFFF] text-xs font-medium rounded-full flex justify-center items-center gap-2">
              <svg
                width="12"
                height="14"
                viewBox="0 0 12 14"
                fill="none"
                xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M11.6218 10.6673L9.7203 7.37752C10.1063 6.72986 10.3324 5.97587 10.3333 5.16732C10.3333 2.77409 8.39324 0.833984 6.00001 0.833984C3.60678 0.833984 1.66667 2.77409 1.66667 5.16732C1.66667 5.9764 1.8925 6.73096 2.27853 7.37903L0.377935 10.6673C0.319952 10.7703 0.320684 10.8964 0.379889 10.9987C0.439784 11.1016 0.549241 11.1656 0.6683 11.1673L2.76889 11.1979L3.84018 12.998C3.85804 13.0264 3.87936 13.0524 3.90365 13.0755C3.9657 13.1344 4.04794 13.1673 4.13347 13.1673C4.14938 13.1672 4.16525 13.1661 4.181 13.1641C4.28215 13.1493 4.37098 13.0891 4.42221 13.0007L6.0009 10.2692L7.57813 13.0007C7.63131 13.0899 7.72299 13.1493 7.82618 13.1615C7.83985 13.1627 7.85352 13.1641 7.86784 13.1641C7.9583 13.1635 8.04489 13.1272 8.10873 13.0632C8.12818 13.0435 8.14523 13.0217 8.15951 12.998L9.23113 11.1979L11.3333 11.1673C11.3918 11.1673 11.4491 11.1519 11.4998 11.1226C11.6592 11.0306 11.7138 10.8267 11.6218 10.6673ZM4.12761 12.1771L3.24643 10.6966C3.18718 10.5972 3.08061 10.5356 2.96485 10.5339L1.23959 10.5091L2.70366 7.97591C3.43429 8.83252 4.49183 9.39844 5.68393 9.4847L4.12761 12.1771ZM6.00001 8.83398C4.71668 8.83398 3.58904 8.1735 2.93388 7.17513C2.93311 7.17415 2.93274 7.17297 2.93197 7.17196C2.55461 6.59558 2.33334 5.90767 2.33334 5.16732C2.33334 3.14229 3.97498 1.50065 6.00001 1.50065C8.02405 1.50305 9.66427 3.14327 9.66667 5.16732C9.66667 5.90804 9.44524 6.59623 9.06755 7.17277C9.06751 7.17281 9.06759 7.17273 9.06755 7.17277C8.41264 8.17236 7.28427 8.83398 6.00001 8.83398ZM9.03516 10.5339C8.91932 10.5356 8.81263 10.5971 8.75326 10.6966L7.8724 12.1771L6.38607 9.60278L6.45976 9.47522C7.5931 9.35441 8.59424 8.79622 9.29546 7.97392L10.7604 10.5091L9.03516 10.5339Z"
                  fill="white"
                />
              </svg>
              {streakLoading ? "Loading…" : `${currentStreak} days amazing!`}
            </span>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-[#252525] font-medium text-[14px]">
                Current Streak:
              </span>
              <span className="font-[600] text-[18px] text-[#273445]">
                {streakLoading ? "…" : `${currentStreak} Days`}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#252525] font-medium text-[14px]">
                Longest Streak:
              </span>
              <span className="font-[600] text-[18px] text-[#273445]">
                {streakLoading ? "…" : `${longestStreak} Days`}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#252525] font-medium text-[14px]">
                This month:
              </span>
              <span className="font-[600] text-[18px] text-[#273445]">
                {monthlyLoading ? "…" : `${monthlyReflections} reflections`}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProgressTab;
