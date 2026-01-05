import dayjs from "dayjs";
import { createClient } from "@/utils/supabase/client";

export interface ChatSessionInfo {
  hasAlreadyChatted: boolean;
  previousChatDuration?: number;
  timeRemaining: number;
}

export const CHAT_CONSTANTS = {
  SESSION_DURATION: 15 * 60, // 15 minutes in seconds
  WARNING_TIMES: {
    FIVE_MINUTES: 5 * 60,
    TWO_MINUTES: 2 * 60,
    ONE_MINUTE: 60,
    THIRTY_SECONDS: 30,
  },
  TEST_DURATION: 1 * 10, // For testing (10 seconds)
} as const;

export const formatTimeRemaining = (seconds: number): string => {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
};

export const formatDuration = (seconds: number): string => {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  if (minutes > 0) {
    return `${minutes} minute${minutes !== 1 ? "s" : ""} and ${remainingSeconds} second${remainingSeconds !== 1 ? "s" : ""}`;
  }
  return `${remainingSeconds} second${remainingSeconds !== 1 ? "s" : ""}`;
};

export const formatCurrentTime = (): string => {
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  return dayjs().tz(timezone).format("HH:mm");
};

export const getTimerColor = (timeRemaining: number): string => {
  const { WARNING_TIMES } = CHAT_CONSTANTS;
  if (timeRemaining <= WARNING_TIMES.THIRTY_SECONDS) return "text-red-600";
  if (timeRemaining <= WARNING_TIMES.TWO_MINUTES) return "text-orange-600";
  if (timeRemaining <= WARNING_TIMES.FIVE_MINUTES) return "text-yellow-600";
  return "text-gray-600";
};

export const getDotColor = (timeRemaining: number): string => {
  const { WARNING_TIMES } = CHAT_CONSTANTS;
  if (timeRemaining > WARNING_TIMES.FIVE_MINUTES) return "bg-green-500";
  if (timeRemaining > WARNING_TIMES.TWO_MINUTES) return "bg-yellow-500";
  if (timeRemaining > WARNING_TIMES.THIRTY_SECONDS) return "bg-orange-500";
  return "bg-red-500";
};

export const updateChatTimestamps = async (
  dailyJournalingId: string,
  userId: string,
  action: "start" | "end"
) => {
  const supabase = createClient();
  
  if (action === "start") {
    return await supabase
      .from("daily_journaling")
      .update({ chat_started_at: new Date().toISOString() })
      .eq("id", dailyJournalingId)
      .eq("user_id", userId)
      .select()
      .single();
  }

  // For end action, calculate duration
  const { data: existingRow, error: fetchError } = await supabase
    .from("daily_journaling")
    .select("chat_started_at")
    .eq("id", dailyJournalingId)
    .single();

  if (fetchError) {
    console.error("Error fetching daily journaling row:", fetchError);
    return { error: fetchError };
  }

  const chatEndedAt = new Date();
  let chatDuration: number | null = null;

  if (existingRow?.chat_started_at) {
    const chatStartedAt = new Date(existingRow.chat_started_at);
    chatDuration = Math.floor((chatEndedAt.getTime() - chatStartedAt.getTime()) / 1000);
  }

  return await supabase
    .from("daily_journaling")
    .update({
      chat_ended_at: chatEndedAt.toISOString(),
      chat_duration: chatDuration,
    })
    .eq("id", dailyJournalingId)
    .select()
    .single();
};