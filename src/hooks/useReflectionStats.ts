"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { createClient } from "@/utils/supabase/client";
import { useUserTimeZone } from "@/hooks/useUserTimeZone";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import isoWeek from "dayjs/plugin/isoWeek";
import { useAuth } from "@/contexts/AuthContext";

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(isoWeek);

interface WeeklyStats {
  completed: number;
  target: number;
  percentage: number;
}

interface MoodTrend {
  pattern: "improving" | "declining" | "stable";
  description: string;
}

interface TotalStats {
  count: number;
}

interface LastEntry {
  date: string;
  prompt?: string;
  response?: string;
  created_at: string;
  tone?: string;
  tone_score?: number;
}

export interface UseReflectionStatsProps {
  userId?: string;
  weeklyGoalTarget?: number;
  enabled?: boolean;
}

export const useReflectionStats = ({
  userId: propUserId,
  weeklyGoalTarget = 5,
  enabled = true,
}: UseReflectionStatsProps = {}) => {
  const { user } = useAuth();
  const { timezone } = useUserTimeZone();
  const supabase = createClient();

  const [weeklyStats, setWeeklyStats] = useState<WeeklyStats>({
    completed: 0,
    target: weeklyGoalTarget,
    percentage: 0,
  });
  const [moodTrend, setMoodTrend] = useState<MoodTrend>({
    pattern: "improving",
    description: "Most common this week",
  });
  const [totalStats, setTotalStats] = useState<TotalStats>({ count: 0 });
  const [lastEntry, setLastEntry] = useState<LastEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const effectiveUserId = propUserId || user?.id;

  // Calculate current week range
  const currentWeekRange = useMemo(() => {
    const now = timezone ? dayjs().tz(timezone) : dayjs();
    const startOfWeek = now.startOf("isoWeek"); // Monday
    const endOfWeek = now.endOf("isoWeek"); // Sunday

    return {
      start: startOfWeek.toISOString(),
      end: endOfWeek.toISOString(),
    };
  }, [timezone]);

  // Format relative date
  const formatRelativeDate = useCallback(
    (dateString: string): string => {
      const date = timezone
        ? dayjs(dateString).tz(timezone)
        : dayjs(dateString);
      const now = timezone ? dayjs().tz(timezone) : dayjs();
      const diffDays = now.diff(date, "day");

      if (diffDays === 0) return "Today";
      if (diffDays === 1) return "Yesterday";
      if (diffDays <= 7) return `${diffDays} days ago`;
      if (diffDays <= 30) return date.format("MMM D");
      return date.format("MMM D, YYYY");
    },
    [timezone]
  );

  // Fetch weekly goal progress
  const fetchWeeklyStats = useCallback(async () => {
    if (!effectiveUserId) return;

    try {
      const { count, error } = await supabase
        .from("daily_journaling")
        .select("id", { count: "exact", head: true })
        .eq("user_id", effectiveUserId)
        .eq("type", "USER")
        .eq("entry_tag", "DAILY_PROMPT")
        .gte("created_at", currentWeekRange.start)
        .lte("created_at", currentWeekRange.end);

      if (error) throw error;

      const completed = count || 0;
      const percentage = Math.round((completed / weeklyGoalTarget) * 100);

      setWeeklyStats({
        completed,
        target: weeklyGoalTarget,
        percentage: Math.min(percentage, 100),
      });
    } catch (err) {
      console.error("Error fetching weekly stats:", err);
    }
  }, [
    effectiveUserId,
    supabase,
    currentWeekRange.start,
    currentWeekRange.end,
    weeklyGoalTarget,
  ]);

  // Fetch mood pattern analysis
  const fetchMoodPattern = useCallback(async () => {
    if (!effectiveUserId) return;

    try {
      // Get last 7 mood check-ins
      const { data: moodData, error } = await supabase
        .from("mood_checkins")
        .select("pre_energy, post_energy, created_at")
        .eq("user_id", effectiveUserId)
        .order("created_at", { ascending: false })
        .limit(7);

      if (error) throw error;

      if (!moodData || moodData.length < 2) {
        setMoodTrend({
          pattern: "improving",
          description: "Most common this week",
        });
        return;
      }

      // Simple mood trend analysis
      const moodScores = moodData.map((entry) => {
        const postMood = entry.post_energy?.toLowerCase() || "";
        // Simple scoring: positive moods = higher score
        if (
          [
            "grateful",
            "hopeful",
            "calm",
            "peaceful",
            "joyful",
            "content",
            "happy",
          ].includes(postMood)
        ) {
          return 3;
        } else if (["neutral"].includes(postMood)) {
          return 2;
        } else {
          return 1;
        }
      });

      const recentAvg =
        moodScores.slice(0, 3).reduce((a, b) => a + b, 0) /
        Math.min(3, moodScores.length);
      const olderAvg =
        moodScores.slice(3).reduce((a, b) => a + b, 0) /
        Math.max(1, moodScores.length - 3);

      let pattern: "stable" | "declining" | "improving" = "improving";
      let description = "Most common this week";

      if (recentAvg > olderAvg + 0.3) {
        pattern = "improving";
        description = "Trending positively";
      } else if (recentAvg < olderAvg - 0.3) {
        pattern = "declining";
        description = "May need attention";
      }

      setMoodTrend({ pattern, description });
    } catch (err) {
      console.error("Error fetching mood pattern:", err);
    }
  }, [effectiveUserId, supabase]);

  // Fetch total entries count
  const fetchTotalStats = useCallback(async () => {
    if (!effectiveUserId) return;

    try {
      const { count, error } = await supabase
        .from("daily_journaling")
        .select("id", { count: "exact", head: true })
        .eq("user_id", effectiveUserId)
        .eq("type", "USER")
        .eq("entry_tag", "DAILY_PROMPT");

      if (error) throw error;

      setTotalStats({ count: count || 0 });
    } catch (err) {
      console.error("Error fetching total stats:", err);
    }
  }, [effectiveUserId, supabase]);

  // Fetch last entry data
  const fetchLastEntry = useCallback(async () => {
    if (!effectiveUserId) return;

    try {
      const { data, error } = await supabase
        .from("daily_journaling")
        .select("created_at, prompt, ai_insights")
        .eq("user_id", effectiveUserId)
        .eq("type", "USER")
        .eq("entry_tag", "DAILY_PROMPT")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      console.log("ai_insights", data?.ai_insights);
      const insights =
        typeof data?.ai_insights === "string"
          ? JSON.parse(data.ai_insights)
          : data?.ai_insights;
      if (error) throw error;

      if (data) {
        setLastEntry({
          date: formatRelativeDate(data.created_at),
          prompt: data.prompt,
          response: data.prompt,
          created_at: data.created_at,
          tone: insights?.tone_label || "neutral",
          tone_score: insights?.tone_score || 0,
        });
      } else {
        setLastEntry(null);
      }
    } catch (err) {
      console.error("Error fetching last entry:", err);
      setLastEntry(null);
    }
  }, [effectiveUserId, supabase, formatRelativeDate]);

  // Fetch all stats
  const fetchStats = useCallback(async () => {
    if (!effectiveUserId || !enabled) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await Promise.all([
        fetchWeeklyStats(),
        fetchMoodPattern(),
        fetchTotalStats(),
        fetchLastEntry(),
      ]);
    } catch (err) {
      console.error("Error fetching stats:", err);
      setError(err instanceof Error ? err.message : "Failed to load stats");
    } finally {
      setLoading(false);
    }
  }, [
    effectiveUserId,
    enabled,
    fetchWeeklyStats,
    fetchMoodPattern,
    fetchTotalStats,
    fetchLastEntry,
  ]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return {
    weeklyStats,
    moodTrend,
    totalStats,
    lastEntry,
    loading,
    error,
    refetch: fetchStats,
  };
};
