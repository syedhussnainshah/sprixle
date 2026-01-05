import moment from "moment";
import type { SupabaseClient } from "@supabase/supabase-js";

export interface TimeBasedPromptData {
  previousDuration: number | null; // minutes
  suggestedDuration: number | null; // minutes
  timeIncrement: number; // minutes to add (default: 2)
  hasTimeSuggestion: boolean;
}

/**
 * Get the previous day's writing duration for a user
 * @param userId User ID
 * @param supabase Supabase client
 * @returns Previous day's duration in minutes, or null if no response
 */
export async function getPreviousDayDuration(
  userId: string,
  supabase: SupabaseClient
): Promise<number | null> {
  try {
    const yesterday = moment().utc().subtract(1, "day").startOf("day");
    const yesterdayISO = yesterday.toISOString();
    const todayISO = moment().utc().startOf("day").toISOString();

    // Get yesterday's user response
    const { data: yesterdayResponse, error } = await supabase
      .from("daily_journaling")
      .select("created_at, writing_duration")
      .eq("user_id", userId)
      .eq("type", "USER")
      .eq("entry_tag", "DAILY_PROMPT")
      .gte("created_at", yesterdayISO)
      .lt("created_at", todayISO)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error || !yesterdayResponse) {
      return null;
    }

    return yesterdayResponse.writing_duration || null;
  } catch (error) {
    console.error("Error fetching previous day duration:", error);
    return null;
  }
}

/**
 * Calculate time-based prompt suggestion
 * @param previousDuration Previous day's writing duration in minutes
 * @param timeIncrement Minutes to add (default: 2)
 * @returns Time-based prompt data
 */
export function calculateTimeSuggestion(
  previousDuration: number | null,
  timeIncrement: number = 2
): TimeBasedPromptData {
  if (!previousDuration || previousDuration === 0) {
    return {
      previousDuration: null,
      suggestedDuration: null,
      timeIncrement,
      hasTimeSuggestion: false,
    };
  }

  const suggestedDuration = previousDuration + timeIncrement;

  return {
    previousDuration,
    suggestedDuration,
    timeIncrement,
    hasTimeSuggestion: true,
  };
}

/**
 * Generate time-based prompt text
 * @param timeData Time-based prompt data
 * @returns Formatted prompt text
 */
export function generateTimeBasedPromptText(
  timeData: TimeBasedPromptData
): string {
  if (
    !timeData.hasTimeSuggestion ||
    !timeData.previousDuration ||
    !timeData.suggestedDuration
  ) {
    return "";
  }

  const { previousDuration, suggestedDuration } = timeData;

  return `Yesterday you wrote for ${previousDuration} minute${
    previousDuration !== 1 ? "s" : ""
  }. Want to try going for ${suggestedDuration} minutes today?`;
}

/**
 * Track writing duration for a response
 * @param startTime When the user started writing (timestamp)
 * @param endTime When the user submitted (timestamp)
 * @returns Duration in minutes
 */
export function calculateWritingDuration(
  startTime: number,
  endTime: number
): number {
  const durationMs = endTime - startTime;
  const durationMinutes = Math.round(durationMs / (1000 * 60)); // Convert to minutes
  return Math.max(0, durationMinutes); // Ensure non-negative
}
