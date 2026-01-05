"use client";

import React from "react";
import { useReflectionStats } from "@/hooks/useReflectionStats";
import {
  WeeklyGoalCard,
  MoodPatternCard,
  LoadingCard,
  LastEntryCard,
  EntryQualityCard,
} from "./StatsCards";

export interface StatsCardData {
  id: string;
  title: string;
  value: string | number;
  subtitle?: string;
  progress?: number; // 0-100 for progress bars
  trend?: "up" | "down" | "stable";
  trendLabel?: string;
  icon: React.ReactNode;
  bgColor: string;
  actionLabel?: string;
  onAction?: () => void;
}

export interface ReflectionStatsCardsProps {
  userId?: string;
  className?: string;
  showWeeklyGoal?: boolean;
  showMoodPattern?: boolean;
  showTotalEntries?: boolean;
  showLastEntryCard?: boolean;
  showEntryQualityCard?: boolean;
  weeklyGoalTarget?: number; // Default: 5
  customCards?: StatsCardData[];
  onExportAll?: () => void;
  onViewLastEntry?: () => void;
  loading?: boolean;
}

const ReflectionStatsCards: React.FC<ReflectionStatsCardsProps> = ({
  userId,
  className = "",
  showWeeklyGoal = true,
  showMoodPattern = true,
  showLastEntryCard = true,
  showEntryQualityCard = true,
  weeklyGoalTarget = 7,
  customCards = [],
  onViewLastEntry,
  loading: propLoading = false,
}) => {
  // Use the custom hook for data fetching
  const { weeklyStats, moodTrend, lastEntry, loading, error } =
    useReflectionStats({
      userId,
      weeklyGoalTarget,
      enabled: !propLoading,
    });
  console.log("Last Entry", lastEntry);

  // Default export function

  if (propLoading || loading) {
    return (
      <div className={`flex gap-2 ${className}`}>
        <LoadingCard />
        <LoadingCard />
        <LoadingCard />
        <LoadingCard />
      </div>
    );
  }

  if (error) {
    return (
      <div
        className={`bg-red-50 border border-red-200 rounded-lg p-6 text-center ${className}`}>
        <p className="text-red-600">Failed to load stats</p>
        <p className="text-sm text-red-500 mt-1">{error}</p>
      </div>
    );
  }

  return (
    <div className={`flex gap-2 flex-wrap md:flex-nowrap ${className}`}>
      {showWeeklyGoal && (
        <WeeklyGoalCard
          completed={weeklyStats.completed}
          target={weeklyStats.target}
          percentage={weeklyStats.percentage}
        />
      )}

      {showLastEntryCard && (
        <LastEntryCard
          date={lastEntry?.date || "No entries yet"}
          prompt={lastEntry?.prompt}
          onView={onViewLastEntry}
        />
      )}

      {showMoodPattern && (
        <MoodPatternCard
          pattern={
            lastEntry?.tone === "positive" ||
            lastEntry?.tone === "neutral" ||
            lastEntry?.tone === "negative"
              ? lastEntry.tone
              : "neutral"
          }
          description={moodTrend.description}
        />
      )}

      {/* {showTotalEntries && (
        <TotalEntriesCard count={totalStats.count} onExport={handleExportAll} />
      )} */}
      {showEntryQualityCard && (
        <EntryQualityCard entryQuality={lastEntry?.tone_score} />
      )}

      {/* Render custom cards */}
      {customCards.map((card) => (
        <div
          key={card.id}
          className={`${card.bgColor} rounded-lg border border-[#D9D9D9] p-6 transition-all hover:shadow-md`}>
          <div className="flex items-center gap-3 mb-4">
            {card.icon}
            <div>
              <h3 className="text-[16px] font-medium text-[#626784]">
                {card.title}
              </h3>
              <div className="text-[26px] font-bold text-[#273445]">
                {card.value}
              </div>
            </div>
          </div>

          {card.progress !== undefined && (
            <div className="mb-3">
              <div className="w-full bg-[#F0F9F4] rounded-full h-2">
                <div
                  className="bg-[#7591B0] h-2 rounded-full transition-all duration-300"
                  style={{ width: `${card.progress}%` }}
                />
              </div>
            </div>
          )}

          {card.subtitle && (
            <div className="text-sm font-[500] text-[#626784]">
              {card.subtitle}
            </div>
          )}

          {card.actionLabel && card.onAction && (
            <div className="mt-4">
              <button
                onClick={card.onAction}
                className="text-sm text-[#626784] font-medium hover:text-[#273445] transition-colors">
                {card.actionLabel}
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default ReflectionStatsCards;
