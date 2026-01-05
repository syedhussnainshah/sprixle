import { useState, useCallback, useMemo } from "react";
import { createClient } from "@/utils/supabase/client";
import { calculateStreak } from "@/utils/streakCalculation";
import { calculateEffectiveJournalDate } from "@/utils/reflectionUtils";
import dayjs from "dayjs";

interface DailyJournalRow {
  id: string;
  user_id: string;
  parent_id: string | null;
  selected_tone: string | null;
  selected_reflection: string | null;
  selected_track: string | null;
  selected_intent?: string | null;
  avoid?: string | null;
  prompt: string | null;
  type: "AI" | "USER";
  ai_insights: string | null;
  entry_tag: string | null;
  summary: string | null;
  tokens_used: number | null;
  writing_duration: number | null;
  created_at: string;
}

interface MoodCheckin {
  id: string;
  user_id: string;
  journal_id: string;
  pre_energy: string;
  pre_somatic: string[];
  post_energy?: string;
  post_somatic?: string[];
  created_at: string;
}

export const useReflectionData = (userId?: string, timezone?: string, currentLocalTime?: string) => {
  const supabase = useMemo(() => createClient(), []);
  const [loading, setLoading] = useState(true);
  const [todayPromptRow, setTodayPromptRow] = useState<DailyJournalRow | null>(null);
  const [existingResponse, setExistingResponse] = useState<DailyJournalRow | null>(null);
  const [existingMoodCheckin, setExistingMoodCheckin] = useState<MoodCheckin | null>(null);

  const effectiveJournalDate = useMemo(() => 
    calculateEffectiveJournalDate(timezone, currentLocalTime),
    [timezone, currentLocalTime]
  );

  const fetchPromptAndResponse = useCallback(async () => {
    if (!userId || !timezone) return;

    try {
      const localStart = dayjs.tz(`${effectiveJournalDate} 07:00:00`, timezone).utc();
      const localEnd = localStart.add(1, "day");

      // Fetch AI prompt
      const { data: aiPrompt, error: aiErr } = await supabase
        .from("daily_journaling")
        .select("*")
        .eq("user_id", userId)
        .eq("type", "AI")
        .is("parent_id", null)
        .gte("created_at", localStart.toISOString())
        .lt("created_at", localEnd.toISOString())
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (aiErr || !aiPrompt) {
        setTodayPromptRow(null);
        setExistingResponse(null);
        return;
      }

      setTodayPromptRow(aiPrompt);

      // Fetch USER response
      const { data: userReply, error: userErr } = await supabase
        .from("daily_journaling")
        .select("*")
        .eq("user_id", userId)
        .eq("type", "USER")
        .eq("parent_id", aiPrompt.id)
        .gte("created_at", localStart.toISOString())
        .lt("created_at", localEnd.toISOString())
        .order("created_at", { ascending: false })
        .limit(1);

      if (!userErr && userReply?.[0]) {
        setExistingResponse(userReply[0]);
      } else {
        setExistingResponse(null);
      }
    } catch (error) {
      console.error("Error fetching prompt/response:", error);
      setTodayPromptRow(null);
      setExistingResponse(null);
    }
  }, [supabase, userId, timezone, effectiveJournalDate]);

  const fetchTodayMoodCheckin = useCallback(async () => {
    if (!userId || !timezone) return;

    try {
      const localStart = dayjs.tz(`${effectiveJournalDate} 07:00:00`, timezone).utc();
      const localEnd = localStart.add(1, "day");

      const { data, error } = await supabase
        .from("mood_checkins")
        .select("*")
        .eq("user_id", userId)
        .gte("created_at", localStart.toISOString())
        .lt("created_at", localEnd.toISOString())
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!error) {
        setExistingMoodCheckin(data);
      }
    } catch (error) {
      console.error("Error in fetchTodayMoodCheckin:", error);
    }
  }, [supabase, userId, timezone, effectiveJournalDate]);

  const fetchStreakData = useCallback(async () => {
    if (!userId) return;

    try {
      const { data: userResponses, error } = await supabase
        .from("daily_journaling")
        .select("created_at")
        .eq("user_id", userId)
        .eq("type", "USER")
        .eq("entry_tag", "DAILY_PROMPT")
        .order("created_at", { ascending: true });

      if (!error) {
        const responseDates = userResponses?.map((r) => r.created_at) || [];
        return calculateStreak(responseDates);
      }
    } catch (error) {
      console.error("Error calculating streak:", error);
    }
  }, [supabase, userId]);

  const fetchAllData = useCallback(async () => {
    if (!userId || !timezone) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      await Promise.all([
        fetchPromptAndResponse(),
        fetchTodayMoodCheckin(),
        fetchStreakData(),
      ]);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  }, [fetchPromptAndResponse, fetchTodayMoodCheckin, fetchStreakData, userId, timezone]);

  // Computed values
  const hasRespondedToday = useMemo(() => !!existingResponse, [existingResponse]);
  const hasPreMoodCheckin = useMemo(() => !!existingMoodCheckin?.pre_energy, [existingMoodCheckin]);
  const hasCompletedMoodCheckin = useMemo(() => !!existingMoodCheckin?.post_energy, [existingMoodCheckin]);
  const isReflectionComplete = useMemo(
    () => hasRespondedToday && hasCompletedMoodCheckin,
    [hasRespondedToday, hasCompletedMoodCheckin]
  );

  return {
    loading,
    todayPromptRow,
    existingResponse,
    existingMoodCheckin,
    hasRespondedToday,
    hasPreMoodCheckin,
    hasCompletedMoodCheckin,
    isReflectionComplete,
    fetchAllData,
    fetchPromptAndResponse,
    setExistingResponse,
    setExistingMoodCheckin,
  };
};