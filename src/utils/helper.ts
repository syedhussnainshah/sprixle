import moment from "moment-timezone";
import { createClient } from "@/utils/supabase/client";
import { generatePseudonym } from "@/utils/pseudonym";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezonePlugin from "dayjs/plugin/timezone";
import { ToneDataPoint } from "@/types/dashboard";
dayjs.extend(utc);
dayjs.extend(timezonePlugin);

export interface WeeklyEntriesStats {
  value: number;
  change: number;
  trend: "up" | "down";
}

export interface ReflectionQualityStats {
  value: number;
  trend: "up" | "down";
  change: number; // Add this line
}

/**
 * Get current time in given timezone and convert to UTC
 * @param timezone - IANA timezone string (e.g. "Americ    return {
      currentTone,
      quality,
      lastEntry
    };
  } catch (error) {
    console.error("Error fetching client dynamic data:", error);
    return {
      currentTone: "neutral",
      quality: 7.0,
      lastEntry: "Unknown"
    };
  }
}

/**
 * Get client's journal activity data for the last N days
 */
export async function getClientActivityData(
  clientId: string,
  timezone?: string,
  days: number = 30
): Promise<{ [key: string]: number }> {
  // Validate UUID format
  if (!isValidUUID(clientId)) {
    console.error("Invalid client ID format:", clientId);
    return {};
  }

  const supabase = createClient();

  try {
    const now = timezone ? dayjs().tz(timezone) : dayjs();
    const startDate = now.subtract(days, "day").startOf("day");

    const { data: entries, error } = await supabase
      .from("daily_journaling")
      .select("created_at")
      .eq("user_id", clientId)
      .eq("type", "USER")
      .eq("entry_tag", "DAILY_PROMPT")
      .gte("created_at", startDate.toISOString())
      .order("created_at", { ascending: false });

    if (error) throw error;

    // Count entries per day
    const activityMap: { [key: string]: number } = {};

    // Initialize all days with 0
    for (let i = days - 1; i >= 0; i--) {
      const date = now.subtract(i, "day");
      const dateKey = date.format("YYYY-MM-DD");
      activityMap[dateKey] = 0;
    }

    // Count actual entries
    entries?.forEach((entry) => {
      const entryDate = timezone
        ? dayjs(entry.created_at).tz(timezone)
        : dayjs(entry.created_at);

      const dateKey = entryDate.format("YYYY-MM-DD");
      if (activityMap.hasOwnProperty(dateKey)) {
        activityMap[dateKey] = Math.min(activityMap[dateKey] + 1, 4); // Cap at 4
      }
    });

    return activityMap;
  } catch (error) {
    console.error("Error fetching activity data:", error);

    // Return fallback data
    const fallbackActivity: { [key: string]: number } = {};
    const now = dayjs();
    for (let i = days - 1; i >= 0; i--) {
      const date = now.subtract(i, "day");
      const dateKey = date.format("YYYY-MM-DD");
      fallbackActivity[dateKey] =
        Math.random() < 0.3 ? Math.floor(Math.random() * 3) + 1 : 0;
    }
    return fallbackActivity;
  }
}

export function getUTCTimeZone(
  timezone: string,
  format: string = "YYYY-MM-DD HH:mm:ss"
): string {
  try {
    // Current time in given timezone
    const nowInTz = moment.tz(timezone);

    // Convert to UTC
    const utcTime = nowInTz.clone().utc();

    // Format for DB (customizable)
    return utcTime.format(format);
  } catch (error) {
    console.error(`Invalid timezone provided: ${timezone}`, error);
    // Fallback: return current UTC in requested format
    return moment.utc().format(format);
  }
}

export function beforeFirstColon(str: string) {
  // returns "" if the string starts with ":"; returns the whole string if no colon
  return str.split(":", 1)[0].trim();
}

export type RecentEntry = {
  created_at: string;
  summary?: string;
};

export function formatRecentEntries(entries: RecentEntry[]): string {
  if (!entries?.length) return "(no prior entries available)";
  return entries
    .slice(-4) // only last 3–4 for context
    .map((e) => {
      const s = e.summary ? ` | summary: ${e.summary}` : "";
      return `${s}`;
    })
    .join("\n");
}

export async function fetchUserJournalingLast4Entries(userId: string) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("daily_journaling")
    .select("*")
    .eq("user_id", userId)
    .eq("type", "USER")
    .order("created_at", { ascending: false })
    .limit(4);

  if (error) {
    console.error("Error fetching journaling entries:", error);
    return [];
  }

  return data || [];
}

export async function fetchTherapistIntakeDataByTherapistEmail(
  therapistEmail: string
) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("therapist_intake")
    .select("*")
    .eq("email", therapistEmail)
    .single();

  if (error) {
    console.error("Error fetching therapist intake data:", error);
    return null;
  }

  return data;
}

export type ClientIntakeData = {
  therapist_email?: string;
  communication_tone?: string;
  reflection_style?: string;
  support_style?: string;
  response_depth?: string;
  humor_preference?: string;
  reflection_approach?: string;
  preference_priority?: string;
  [key: string]: unknown;
};

export async function getChatCompanionPromptDataBasedOnPreferencePriority(
  clientIntakeData: ClientIntakeData
) {
  let tone = "gentle";
  let reflectionStyle = "mirroring";
  let supportStyle = "guiding questions";
  let depth = "moderate";
  let humor = "serious";
  let guidanceBias = "mixed";
  let preferencePriority = "user";
  let therapistBlock = "";
  let therapistNotes = "";

  tone = clientIntakeData?.communication_tone ?? "gentle";
  reflectionStyle = clientIntakeData?.reflection_style ?? "mirroring";
  supportStyle = clientIntakeData?.support_style ?? "guiding questions";
  depth = clientIntakeData?.response_depth ?? "moderate";
  humor = clientIntakeData?.humor_preference ?? "serious";
  guidanceBias = clientIntakeData?.reflection_approach ?? "mixed";
  if (clientIntakeData?.therapist_email) {
    const therapistIntakeData = await fetchTherapistIntakeDataByTherapistEmail(
      clientIntakeData.therapist_email
    );
    tone = therapistIntakeData?.preferred_tone ?? tone;
    reflectionStyle = therapistIntakeData?.reflection_style ?? reflectionStyle;
    therapistNotes = therapistIntakeData?.additional_notes ?? "";
    preferencePriority = "blend";
  }
  therapistBlock =
    preferencePriority && preferencePriority !== "user" && therapistNotes
      ? `Therapist-aligned notes (apply only if priority is "therapist" or "blend"):\n${therapistNotes}\n`
      : "";
  const chatCompanionPromptValues = {
    tone,
    reflectionStyle,
    supportStyle,
    depth,
    humor,
    guidanceBias,
    preferencePriority,
    therapistBlock,
  };

  return chatCompanionPromptValues;
}

export const formatDisplayDate = (timezone?: string): string => {
  const date = timezone ? dayjs().tz(timezone) : dayjs();
  return date.format("dddd, MMMM D, YYYY");
};

export const countWords = (text: string): number => {
  if (!text.trim()) return 0;
  return text
    .trim()
    .split(/\s+/)
    .filter((word) => word.length > 0).length;
};

// Helper function to validate UUID
const isValidUUID = (str: string): boolean => {
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(str);
};

/**
 * Get client's latest mood/tone from their most recent journal entry
 */
export async function getClientCurrentTone(clientId: string): Promise<string> {
  const supabase = createClient();

  try {
    const { data, error } = await supabase
      .from("daily_journaling")
      .select("ai_insights, selected_tone")
      .eq("user_id", clientId)
      .eq("type", "USER")
      .eq("entry_tag", "DAILY_PROMPT")
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    if (error || !data) {
      return "neutral"; // Default fallback
    }

    // Try to get tone from AI insights first
    if (data.ai_insights) {
      try {
        const insights = JSON.parse(data.ai_insights);
        if (insights?.tone) {
          return insights.tone.toLowerCase();
        }
      } catch (parseError) {
        console.warn("Error parsing AI insights:", parseError);
      }
    }

    // Fallback to selected_tone
    return data.selected_tone?.toLowerCase() || "neutral";
  } catch (error) {
    console.error("Error fetching client current tone:", error);
    return "neutral";
  }
}

/**
 * Get client's average quality score from recent entries
 */
export async function getClientQualityScore(clientId: string): Promise<number> {
  const supabase = createClient();

  try {
    // Get last 5 entries to calculate average quality
    const { data, error } = await supabase
      .from("daily_journaling")
      .select("ai_insights")
      .eq("user_id", clientId)
      .eq("type", "USER")
      .eq("entry_tag", "DAILY_PROMPT")
      .order("created_at", { ascending: false })
      .limit(5);

    if (error || !data || data.length === 0) {
      return 7.0; // Default fallback
    }

    const qualityScores: number[] = [];

    data.forEach((entry) => {
      if (entry.ai_insights) {
        try {
          const insights = JSON.parse(entry.ai_insights);
          if (insights?.tone_score && typeof insights.tone_score === "number") {
            // Convert tone_score (0-1) to quality score (0-10)
            qualityScores.push(insights.tone_score * 10);
          }
        } catch (parseError) {
          console.warn("Error parsing AI insights for quality:", parseError);
        }
      }
    });

    if (qualityScores.length === 0) {
      return 7.0; // Default if no valid scores
    }

    // Calculate average and round to 1 decimal place
    const average =
      qualityScores.reduce((sum, score) => sum + score, 0) /
      qualityScores.length;
    return Number(average.toFixed(1));
  } catch (error) {
    console.error("Error fetching client quality score:", error);
    return 7.0;
  }
}

/**
 * Get client's last entry timestamp and format it as relative time
 */
export async function getClientLastEntry(
  clientId: string,
  timezone?: string
): Promise<string> {
  const supabase = createClient();

  try {
    const { data, error } = await supabase
      .from("daily_journaling")
      .select("created_at")
      .eq("user_id", clientId)
      .eq("type", "USER")
      .eq("entry_tag", "DAILY_PROMPT")
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    if (error || !data) {
      return "No entries"; // Default fallback
    }

    // Convert to user's timezone if provided
    const entryTime = timezone
      ? moment.tz(data.created_at, timezone)
      : moment(data.created_at);

    const now = timezone ? moment.tz(timezone) : moment();

    // Calculate relative time
    return entryTime.from(now);
  } catch (error) {
    console.error("Error fetching client last entry:", error);
    return "Unknown";
  }
}

/**
 * Get all client dynamic data in one function call (optimized)
 */
export async function getClientDynamicData(
  clientId: string,
  timezone?: string
): Promise<{
  currentTone: string;
  quality: number;
  lastEntry: string;
}> {
  // Validate UUID format
  if (!isValidUUID(clientId)) {
    console.error("Invalid client ID format:", clientId);
    return {
      currentTone: "neutral",
      quality: 7.0,
      lastEntry: "Invalid client ID",
    };
  }

  const supabase = createClient();
  try {
    // Fetch recent entries in one query
    const { data, error } = await supabase
      .from("daily_journaling")
      .select("created_at, ai_insights, selected_tone")
      .eq("user_id", clientId)
      .eq("type", "USER")
      .eq("entry_tag", "DAILY_PROMPT")
      .order("created_at", { ascending: false })
      .limit(5);

    if (error || !data || data.length === 0) {
      return {
        currentTone: "neutral",
        quality: 7.0,
        lastEntry: "No entries",
      };
    }

    // Get current tone from most recent entry
    let currentTone = "neutral";
    const latestEntry = data[0];

    if (latestEntry.ai_insights) {
      try {
        const insights = JSON.parse(latestEntry.ai_insights);
        currentTone =
          insights?.tone?.toLowerCase() ||
          latestEntry.selected_tone?.toLowerCase() ||
          "neutral";
      } catch {
        currentTone = latestEntry.selected_tone?.toLowerCase() || "neutral";
      }
    }

    // Calculate average quality from all entries
    const qualityScores: number[] = [];
    data.forEach((entry) => {
      if (entry.ai_insights) {
        try {
          const insights = JSON.parse(entry.ai_insights);
          if (insights?.tone_score && typeof insights.tone_score === "number") {
            qualityScores.push(insights.tone_score);
          }
        } catch {
          // Ignore parsing errors
        }
      }
    });

    const quality =
      qualityScores.length > 0
        ? Number(
            (
              qualityScores.reduce((sum, score) => sum + score, 0) /
              qualityScores.length
            ).toFixed(1)
          )
        : 7.0;

    // Calculate last entry relative time
    const entryTime = timezone
      ? moment.tz(latestEntry.created_at, timezone)
      : moment(latestEntry.created_at);

    const now = timezone ? moment.tz(timezone) : moment();
    const lastEntry = entryTime.from(now);

    return {
      currentTone,
      quality,
      lastEntry,
    };
  } catch (error) {
    console.error("Error fetching client dynamic data:", error);
    return {
      currentTone: "neutral",
      quality: 7.0,
      lastEntry: "Unknown",
    };
  }
}

export const fetchClientsWithParallelData = async (therapistId: string) => {
  const supabase = createClient();

  const { data: connections, error } = await supabase
    .from("therapist_client_connection")
    .select("client_id")
    .eq("therapist_id", therapistId);

  if (error || !connections?.length) return [];

  const clientPromises = connections.map(async (connection) => {
    const { data: intakeData, error: intakeError } = await supabase
      .from("client_intake")
      .select("*")
      .eq("user_id", connection.client_id)
      .single();

    if (intakeError || !intakeData) return null;

    const [weeklyStats, dynamicData] = await Promise.all([
      fetchWeeklyStatsOfClients(connection.client_id, intakeData.timezone),
      getClientDynamicData(connection.client_id, intakeData.timezone),
    ]);

    const pseudonym = generatePseudonym(intakeData.user_id);

    return {
      id: intakeData.user_id,
      // For privacy, surface only pseudonyms in therapist-facing dashboards
      // and never the real full name.
      name: pseudonym,
      username: pseudonym,
      email: intakeData.email,
      initials: generateInitials(pseudonym),
      specialization: intakeData?.primary_goals || "Self-Compassion",
      weeklyEntries: {
        current: weeklyStats?.completed || 0,
        total: weeklyStats?.target || 5,
      },
      currentTone: dynamicData.currentTone,
      quality: dynamicData.quality,
      lastEntry: dynamicData.lastEntry,
      trend: "up" as const,
      status: "active" as const,
    };
  });

  const clients = await Promise.all(clientPromises);
  return clients.filter(Boolean);
};

export const batchProcessClientData = async (
  clientIds: string[],
  batchSize = 5
) => {
  const batches = [];
  for (let i = 0; i < clientIds.length; i += batchSize) {
    batches.push(clientIds.slice(i, i + batchSize));
  }

  const results = [];
  for (const batch of batches) {
    const batchResults = await Promise.all(
      batch.map((clientId) => getClientDynamicData(clientId))
    );
    results.push(...batchResults);
  }

  return results;
};

export async function fetchWeeklyStatsOfClients(
  clientId: string,
  timezone: string | null | undefined
) {
  if (!clientId) return;
  const weeklyGoalTarget = 7; // Default target if not provided
  const supabase = createClient();
  const now = timezone ? moment.tz(timezone) : moment();
  const startOfWeek = now.clone().startOf("isoWeek"); // Monday
  const endOfWeek = now.clone().endOf("isoWeek"); // Sunday
  try {
    const { count, error } = await supabase
      .from("daily_journaling")
      .select("id", { count: "exact", head: true })
      .eq("user_id", clientId)
      .eq("type", "USER")
      .eq("entry_tag", "DAILY_PROMPT")
      .gte("created_at", startOfWeek.toISOString())
      .lte("created_at", endOfWeek.toISOString());

    if (error) throw error;

    const completed = count || 0;
    const percentage = Math.round((completed / weeklyGoalTarget) * 100);

    return {
      completed,
      target: weeklyGoalTarget,
      percentage: Math.min(percentage, 100),
    };
  } catch (err) {
    console.error("Error fetching weekly stats:", err);
  }
}

/**
 * Therapist dashboard starter function.
 * Returns dashboard stats for a given therapist.
 * @param therapistId - Therapist's user ID
 */

/**
 * Calculates date ranges for current and previous periods based on the specified number of days back.
 *
 * @param daysBack - The number of days to look back for each period.
 * @returns An object containing:
 * - `currentPeriodStart`: The start date of the current period.
 * - `previousPeriodStart`: The start date of the previous period.
 * - `previousPeriodEnd`: The end date of the previous period (one millisecond before the current period starts).
 */
export const getDateRanges = (daysBack: number) => {
  const now = new Date();
  const currentPeriodStart = new Date(now);
  currentPeriodStart.setDate(now.getDate() - daysBack);

  const previousPeriodStart = new Date(currentPeriodStart);
  previousPeriodStart.setDate(currentPeriodStart.getDate() - daysBack);
  const previousPeriodEnd = new Date(currentPeriodStart);
  previousPeriodEnd.setTime(currentPeriodStart.getTime() - 1);

  return { currentPeriodStart, previousPeriodStart, previousPeriodEnd };
};

/**
 * Retrieves the list of client IDs associated with a given therapist.
 *
 * @param therapistId - The unique identifier of the therapist.
 * @returns A promise that resolves to an array of client IDs. Returns an empty array if no connections are found or if an error occurs.
 */
export const getClientIds = async (therapistId: string): Promise<string[]> => {
  const supabase = createClient();
  const { data: connections, error } = await supabase
    .from("therapist_client_connection")
    .select("client_id")
    .eq("therapist_id", therapistId);

  // Only log error if there's an actual database error, not when there are simply no connections
  if (error) {
    console.error("Error fetching connections:", error);
    return [];
  }

  // Return empty array if no connections (valid state, not an error)
  if (!connections?.length) {
    return [];
  }

  return connections.map((conn) => conn.client_id);
};

/**
 * Calculates the weekly journaling entry statistics for a given therapist's clients.
 *
 * This function fetches the number of "DAILY_PROMPT" entries made by all clients of the specified therapist
 * during the current and previous week, then computes the percentage change and trend direction.
 *
 * - The current week is defined as Monday to Sunday of the present week.
 * - The previous week is the Monday to Sunday immediately before the current week.
 *
 * @param therapistId - The unique identifier of the therapist whose clients' entries are to be analyzed.
 * @returns A promise that resolves to a `WeeklyEntriesStats` object containing:
 *   - `value`: The count of entries for the current week.
 *   - `change`: The absolute percentage change compared to the previous week.
 *   - `trend`: The direction of the change ("up" or "down").
 *
 * @throws Will return default stats if there is an error fetching data from the database.
 */
export const calculateWeeklyEntriesStats = async (
  therapistId: string
): Promise<WeeklyEntriesStats> => {
  try {
    const supabase = createClient();
    const clientIds = await getClientIds(therapistId);
    if (!clientIds.length) return { value: 0, change: 0, trend: "up" };

    // Current week (Monday to Sunday)
    const now = new Date();
    const currentWeekStart = new Date(now);
    currentWeekStart.setDate(now.getDate() - now.getDay() + 1);
    currentWeekStart.setHours(0, 0, 0, 0);

    const currentWeekEnd = new Date(currentWeekStart);
    currentWeekEnd.setDate(currentWeekStart.getDate() + 6);
    currentWeekEnd.setHours(23, 59, 59, 999);

    // Previous week
    const previousWeekStart = new Date(currentWeekStart);
    previousWeekStart.setDate(currentWeekStart.getDate() - 7);

    const previousWeekEnd = new Date(currentWeekStart);
    previousWeekEnd.setTime(currentWeekStart.getTime() - 1);

    // Get counts for both periods
    const [currentWeekResult, previousWeekResult] = await Promise.all([
      supabase
        .from("daily_journaling")
        .select("id", { count: "exact", head: true })
        .in("user_id", clientIds)
        .eq("type", "USER")
        .eq("entry_tag", "DAILY_PROMPT")
        .gte("created_at", currentWeekStart.toISOString())
        .lte("created_at", currentWeekEnd.toISOString()),
      supabase
        .from("daily_journaling")
        .select("id", { count: "exact", head: true })
        .in("user_id", clientIds)
        .eq("type", "USER")
        .eq("entry_tag", "DAILY_PROMPT")
        .gte("created_at", previousWeekStart.toISOString())
        .lte("created_at", previousWeekEnd.toISOString()),
    ]);

    if (currentWeekResult.error || previousWeekResult.error) {
      throw new Error("Error fetching entry counts");
    }

    const currentCount = currentWeekResult.count || 0;
    const previousCount = previousWeekResult.count || 0;

    let change = 0;
    let trend: "up" | "down" = "up";

    if (previousCount > 0) {
      change = Math.round(
        ((currentCount - previousCount) / previousCount) * 100
      );
      trend = change >= 0 ? "up" : "down";
    } else if (currentCount > 0) {
      change = 100;
      trend = "up";
    }

    return { value: currentCount, change: Math.abs(change), trend };
  } catch (error) {
    console.error("Error calculating weekly entries stats:", error);
    return { value: 0, change: 0, trend: "up" };
  }
};

/**
 * Calculates the average reflection quality for a therapist's clients over the current and previous 30-day periods.
 *
 * This function fetches journaling entries for all clients of the specified therapist, extracts the `tone_score` from
 * the `ai_insights` field, and computes the average score for the current and previous periods. The score is scaled
 * from a 0-1 range to a 0-10 range. It also determines the trend ("up" or "down") by comparing the averages.
 *
 * @param therapistId - The unique identifier of the therapist whose clients' reflection quality is to be calculated.
 * @returns A promise that resolves to an object containing:
 *   - `value`: The average reflection quality score (0-10, rounded to one decimal place).
 *   - `trend`: The trend of the score compared to the previous period ("up" or "down").
 *
 * @throws Will return a default value and log an error if fetching entries or parsing insights fails.
 */
export const calculateAvgReflectionQuality = async (
  therapistId: string
): Promise<ReflectionQualityStats> => {
  try {
    const supabase = createClient();
    const clientIds = await getClientIds(therapistId);
    if (!clientIds.length) return { value: 0, trend: "up", change: 0 };

    const { currentPeriodStart, previousPeriodStart, previousPeriodEnd } =
      getDateRanges(30);

    // Get entries for both periods
    const [currentEntries, previousEntries] = await Promise.all([
      supabase
        .from("daily_journaling")
        .select("ai_insights")
        .in("user_id", clientIds)
        .eq("type", "USER")
        .eq("entry_tag", "DAILY_PROMPT")
        .gte("created_at", currentPeriodStart.toISOString())
        .not("ai_insights", "is", null),
      supabase
        .from("daily_journaling")
        .select("ai_insights")
        .in("user_id", clientIds)
        .eq("type", "USER")
        .eq("entry_tag", "DAILY_PROMPT")
        .gte("created_at", previousPeriodStart.toISOString())
        .lte("created_at", previousPeriodEnd.toISOString())
        .not("ai_insights", "is", null),
    ]);

    if (currentEntries.error || previousEntries.error) {
      throw new Error("Error fetching entries");
    }

    // Extract tone scores (scale from 0-1 to 0-10)
    const extractToneScores = (entries: { ai_insights: string }[]) => {
      const scores: number[] = [];
      entries?.forEach((entry) => {
        try {
          const insights = JSON.parse(entry.ai_insights);
          if (insights?.tone_score && typeof insights.tone_score === "number") {
            scores.push(insights.tone_score); // Scale 0-1 to 0-10
          }
        } catch (error) {
          console.warn("Error parsing ai_insights:", error);
        }
      });
      return scores;
    };

    const currentToneScores = extractToneScores(currentEntries.data || []);
    const previousToneScores = extractToneScores(previousEntries.data || []);

    const currentAvg =
      currentToneScores.length > 0
        ? currentToneScores.reduce((sum, score) => sum + score, 0) /
          currentToneScores.length
        : 0;

    const previousAvg =
      previousToneScores.length > 0
        ? previousToneScores.reduce((sum, score) => sum + score, 0) /
          previousToneScores.length
        : 0;

    // Calculate percentage change and trend (similar to weeklyEntries)
    let change = 0;
    let trend: "up" | "down" = "up";

    if (previousAvg > 0) {
      change = Math.round(((currentAvg - previousAvg) / previousAvg) * 100);
      trend = change >= 0 ? "up" : "down";
    } else if (currentAvg > 0) {
      change = 100;
      trend = "up";
    }

    return {
      value: Number(currentAvg.toFixed(1)),
      trend,
      change: Math.abs(change), // Return absolute value like weeklyEntries
    };
  } catch (error) {
    console.error("Error calculating average reflection quality:", error);
    return { value: 0, trend: "up", change: 0 };
  }
};

/**
 * Checks if the user is authenticated and has completed the therapist intake process.
 *
 * - If the user is not authenticated, returns an object with `shouldRedirect` to the login page.
 * - If the user is authenticated but has not completed the intake, returns an object with `shouldRedirect` to the intake page.
 * - If an error occurs while fetching intake data, returns an object with the error message.
 * - If the user is authenticated and has completed the intake, returns an object with the user data.
 *
 * @returns {Promise<{ shouldRedirect?: string; error?: string; user?: any }>}
 *   An object indicating whether to redirect, an error message, or the authenticated user.
 */
export const checkAuthAndIntake = async () => {
  const supabase = createClient();
  const { data: userData, error } = await supabase.auth.getUser();

  if (error || !userData?.user) {
    return { shouldRedirect: "/login" };
  }

  const { data: intakeData, error: fetchError } = await supabase
    .from("therapist_intake")
    .select("id")
    .eq("user_id", userData.user.id)
    .maybeSingle();

  if (fetchError) {
    console.error("Error checking intake:", fetchError.message);
    return { error: fetchError.message };
  }

  if (!intakeData) {
    return { shouldRedirect: "/therapist/intake" };
  }

  return { user: userData.user };
};

/**
 * Calculates dashboard statistics for a given therapist.
 *
 * This function concurrently retrieves weekly entry statistics, average reflection quality,
 * and flagged entries count, then returns an object containing these stats along with
 * hardcoded session planning data.
 *
 * @param therapistId - The unique identifier of the therapist.
 * @returns An object containing:
 *   - `weeklyEntries`: Statistics about weekly entries.
 *   - `avgReflectionQuality`: Average quality of reflections.
 *   - `flaggedEntries`: Dynamic flagged entries data from database.
 *   - `sessionPlanning`: Hardcoded session planning data.
 */
export const calculateDashboardStats = async (therapistId: string) => {
  const [
    weeklyEntriesStats,
    avgQualityStats,
    flaggedEntriesStats,
    engagementStats,
    toneData,
  ] = await Promise.all([
    calculateWeeklyEntriesStats(therapistId),
    calculateAvgReflectionQuality(therapistId),
    calculateFlaggedEntriesStats(therapistId),
    calculateEngagementMetrics(therapistId),
    calculateToneData(therapistId, 7),
  ]);

  return {
    weeklyEntries: weeklyEntriesStats,
    avgReflectionQuality: avgQualityStats,
    flaggedEntries: flaggedEntriesStats,
    sessionPlanning: { value: 5, upcomingSessions: 5 },
    engagement: engagementStats,
    toneData,
  };
};

/**
 * Calculates the flagged entries statistics for a given therapist.
 *
 * This function counts the number of flagged journal entries for all clients
 * associated with the specified therapist.
 *
 * @param therapistId - The unique identifier of the therapist.
 * @returns A promise that resolves to an object containing:
 *   - `value`: The count of flagged entries.
 *   - `requiresAttention`: Boolean indicating if there are flagged entries that need attention.
 */
export const calculateFlaggedEntriesStats = async (
  therapistId: string
): Promise<{ value: number; requiresAttention: boolean }> => {
  try {
    const supabase = createClient();

    // Get the count of flagged entries for this therapist
    const { count, error } = await supabase
      .from("therapist_client_journaling_action")
      .select("id", { count: "exact", head: true })
      .eq("therapist_id", therapistId)
      .eq("flagged", true);

    if (error) {
      console.error("Error fetching flagged entries count:", error);
      return { value: 0, requiresAttention: false };
    }

    const flaggedCount = count || 0;

    return {
      value: flaggedCount,
      requiresAttention: flaggedCount > 0,
    };
  } catch (error) {
    console.error("Error calculating flagged entries stats:", error);
    return { value: 0, requiresAttention: false };
  }
};

// Message helper functions
export {
  getConversationMessages,
  getUnreadMessageCount,
  markMessagesAsRead,
  getRecentConversations,
  sendMessage,
} from "./messageHelpers";

/**
 * Get recent conversations for therapist dashboard with real data
 */
export const getRecentConversationsForDashboard = async (
  therapistId: string
) => {
  const supabase = createClient();

  try {
    // First, get all messages for this therapist
    const { data: messages, error } = await supabase
      .from("therapist_client_messages")
      .select(
        `
        id,
        client_id,
        sender_id,
        receiver_id,
        message,
        is_read,
        created_at
      `
      )
      .eq("is_read", false)
      .eq("receiver_id", therapistId)
      .order("created_at", { ascending: false });
    console.log("Messages =============>", messages);
    if (error) {
      console.error("Error fetching recent conversations:", error);
      return [];
    }

    if (!messages || messages.length === 0) {
      return [];
    }

    // Get unique client IDs from messages
    const uniqueClientIds = [...new Set(messages.map((msg) => msg.client_id))];

    // Fetch client profile data separately
    const { data: clientProfiles, error: profileError } = await supabase
      .from("user_profiles")
      .select("user_id, full_name")
      .in("user_id", uniqueClientIds);
    if (profileError) {
      console.warn("Error fetching client profiles:", profileError);
    }

    // Create a map for quick profile lookup
    const profileMap = new Map();
    clientProfiles?.forEach((profile) => {
      profileMap.set(profile.user_id, profile);
    });

    // Group messages by client and get the latest message for each client
    const conversationsMap = new Map();

    messages.forEach((message) => {
      const clientId = message.client_id;

      // Only keep the most recent message per client
      if (
        !conversationsMap.has(clientId) ||
        new Date(message.created_at) >
          new Date(conversationsMap.get(clientId).created_at)
      ) {
        conversationsMap.set(clientId, message);
      }
    });

    // Convert to dashboard format
    const recentMessages = Array.from(conversationsMap.values()).map(
      (message) => {
        const clientProfile = profileMap.get(message.client_id);
        const pseudonym = generatePseudonym(clientProfile?.user_id);
        const initials = generateInitials(pseudonym);

        // Check if there are unread messages from this client to the therapist
        const hasUnread = messages.some(
          (msg) =>
            msg.client_id === message.client_id &&
            msg.receiver_id === therapistId &&
            !msg.is_read
        );

        return {
          id: message.id,
          clientId: message.client_id,
          clientName: pseudonym,
          clientInitials: initials,
          avatar: clientProfile?.avatar_url,
          lastEntry: formatRelativeTime(message.created_at),
          hasUnread: hasUnread,
          lastMessage:
            message.message.substring(0, 50) +
            (message.message.length > 50 ? "..." : ""),
          messageTime: message.created_at,
        };
      }
    );

    // Sort by most recent message first
    recentMessages.sort(
      (a, b) =>
        new Date(b.messageTime).getTime() - new Date(a.messageTime).getTime()
    );

    return recentMessages.slice(0, 10); // Limit to 10 most recent
  } catch (error) {
    console.error("Error fetching recent conversations for dashboard:", error);
    return [];
  }
};

/**
 * Helper function to generate initials from full name
 */
export const generateInitials = (fullName: string): string => {
  if (!fullName || fullName.trim() === "") return "UC";

  const names = fullName.trim().split(" ");
  if (names.length === 1) {
    return names[0].substring(0, 2).toUpperCase();
  }

  return (names[0][0] + names[names.length - 1][0]).toUpperCase();
};

/**
 * Formats a date string into a human-readable format with date and time.
 * 
 * @param dateString - The date string to format (ISO string or any valid date format)
 * @returns A formatted string in the format "MMM dd, yyyy · h:mm AM/PM" (e.g., "Nov 13, 2025 · 2:30 PM")
 *          Returns an empty string if the input is falsy
 * 
 * @example
 * ```typescript
 * formatFullDate("2025-11-13T14:30:00Z")
 * // Returns: "Nov 13, 2025 · 2:30 PM"
 * 
 * formatFullDate("")
 * // Returns: ""
 * ```
 */
export const formatFullDate = (dateString: string): string => {
  if (!dateString) return "";

  const date = new Date(dateString);

  const options: Intl.DateTimeFormatOptions = {
    month: "short", // e.g. Nov
    day: "numeric", // e.g. 13
    year: "numeric", // e.g. 2025
  };

  const datePart = date.toLocaleDateString("en-US", options);
  const timePart = date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });

  return `${datePart} · ${timePart}`;
};

/**
 * Helper function to format relative time
 */
export const formatRelativeTime = (dateString: string): string => {
  const now = new Date();
  const date = new Date(dateString);
  const diffInMs = now.getTime() - date.getTime();
  const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
  const diffInDays = Math.floor(diffInHours / 24);

  if (diffInHours < 1) {
    const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
    return diffInMinutes <= 1 ? "Just now" : `${diffInMinutes} minutes ago`;
  } else if (diffInHours < 24) {
    return `${diffInHours} hour${diffInHours === 1 ? "" : "s"} ago`;
  } else if (diffInDays < 7) {
    return `${diffInDays} day${diffInDays === 1 ? "" : "s"} ago`;
  } else {
    return date.toLocaleDateString();
  }
};

/**
 * Calculate engagement metrics for a therapist's clients
 * @param therapistId - The therapist's user ID
 * @returns Promise containing completion rate and trend
 */
/**
 * Calculates weekly engagement metrics for a therapist's clients.
 *
 * This function:
 * - Retrieves the list of client IDs for the given therapist (via getClientIds).
 * - Builds a current week range (Monday 00:00:00.000 through Sunday 23:59:59.999) based on the current local date/time.
 * - Builds the previous week range by subtracting 7 days from the current week range.
 * - Queries the "daily_journaling" table (via a Supabase client created with createClient()) to find unique clients
 *   who created entries with type "USER" and entry_tag "DAILY_PROMPT" within each week range.
 * - Computes the completion rate as the percentage of the therapist's total clients who were active in the current week.
 *   The rate is rounded to the nearest integer.
 * - Compares the current week's completion rate to the previous week's to produce a trend: "up", "down", or "neutral".
 *
 * Notes:
 * - If the therapist has no clients (empty clientIds), the function returns a completionRate of 0 and trend "neutral".
 * - Date comparisons are performed using ISO strings and inclusive bounds (gte for start, lte for end).
 * - Errors during execution are caught, logged to console.error, and the function returns { completionRate: 0, trend: "neutral" }.
 *
 * @param therapistId - The unique identifier of the therapist whose clients' engagement is being measured.
 * @returns A Promise that resolves to an object containing:
 *   - completionRate: number — the percentage (0–100) of the therapist's clients who made at least one qualifying entry
 *     during the current week (rounded).
 *   - trend: "up" | "down" | "neutral" — indicates whether the current week's completion rate rose, fell, or stayed the same
 *     compared to the previous week.
 *
 * @example
 * // const metrics = await calculateEngagementMetrics("therapist_abc123");
 * // console.log(metrics); // { completionRate: 42, trend: "up" }
 */
export const calculateEngagementMetrics = async (
  therapistId: string
): Promise<{
  completionRate: number;
  trend: "up" | "down" | "neutral";
}> => {
  try {
    const supabase = createClient();
    const clientIds = await getClientIds(therapistId);

    if (!clientIds.length) {
      return { completionRate: 0, trend: "neutral" };
    }

    // Get current week range
    const now = new Date();
    const currentWeekStart = new Date(now);
    currentWeekStart.setDate(now.getDate() - now.getDay() + 1); // Monday
    currentWeekStart.setHours(0, 0, 0, 0);

    const currentWeekEnd = new Date(currentWeekStart);
    currentWeekEnd.setDate(currentWeekStart.getDate() + 6); // Sunday
    currentWeekEnd.setHours(23, 59, 59, 999);

    // Get previous week range
    const previousWeekStart = new Date(currentWeekStart);
    previousWeekStart.setDate(currentWeekStart.getDate() - 7);

    const previousWeekEnd = new Date(currentWeekEnd);
    previousWeekEnd.setDate(currentWeekEnd.getDate() - 7);

    // Get unique clients who made entries this week
    const currentWeekActiveClients = await supabase
      .from("daily_journaling")
      .select("user_id")
      .in("user_id", clientIds)
      .eq("type", "USER")
      .eq("entry_tag", "DAILY_PROMPT")
      .gte("created_at", currentWeekStart.toISOString())
      .lte("created_at", currentWeekEnd.toISOString());

    const uniqueActiveClients = new Set(
      currentWeekActiveClients.data?.map((entry) => entry.user_id) || []
    ).size;

    // Calculate completion rate as percentage of active clients
    const completionRate =
      clientIds.length > 0
        ? Math.round((uniqueActiveClients / clientIds.length) * 100)
        : 0;

    // Previous week unique clients
    const previousWeekActiveClients = await supabase
      .from("daily_journaling")
      .select("user_id")
      .in("user_id", clientIds)
      .eq("type", "USER")
      .eq("entry_tag", "DAILY_PROMPT")
      .gte("created_at", previousWeekStart.toISOString())
      .lte("created_at", previousWeekEnd.toISOString());

    const previousUniqueActiveClients = new Set(
      previousWeekActiveClients.data?.map((entry) => entry.user_id) || []
    ).size;
    const previousCompletionRate =
      clientIds.length > 0
        ? Math.round((previousUniqueActiveClients / clientIds.length) * 100)
        : 0;

    // Determine trend
    let trend: "up" | "down" | "neutral" = "neutral";
    if (completionRate > previousCompletionRate) {
      trend = "up";
    } else if (completionRate < previousCompletionRate) {
      trend = "down";
    }

    return { completionRate, trend };
  } catch (error) {
    console.error("Error calculating engagement metrics:", error);
    return { completionRate: 0, trend: "neutral" };
  }
};

/**
 * Calculate tone data for a therapist's clients over time
 * @param therapistId - The therapist's user ID
 * @param days - Number of days to look back (default: 7)
 * @returns Promise containing tone data for the chart
 */
export const calculateToneData = async (
  therapistId: string,
  days: number = 7
): Promise<ToneDataPoint[]> => {
  try {
    const supabase = createClient();
    const clientIds = await getClientIds(therapistId);
    console.log("Client IDS", clientIds);

    if (!clientIds.length) {
      // Return empty data with dates if no clients
      return generateEmptyToneData(days);
    }

    // Generate date range for the last N days
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - (days - 1));

    // Fetch all journal entries with ai_insights for the date range
    const { data: journalEntries, error } = await supabase
      .from("daily_journaling")
      .select("user_id, ai_insights, created_at")
      .in("user_id", clientIds)
      .eq("type", "USER")
      .eq("entry_tag", "DAILY_PROMPT")
      .not("ai_insights", "is", null)
      .gte("created_at", startDate.toISOString())
      .lte("created_at", endDate.toISOString())
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Error fetching tone data:", error);
      return generateEmptyToneData(days);
    }

    // Group entries by date and calculate emotion percentages
    const emotionDataMap = new Map<
      string,
      Map<string, { totalPercentage: number; clientCount: number }>
    >();
    const dateUniqueClientsMap = new Map<string, Set<string>>();

    // Initialize all dates
    for (let i = 0; i < days; i++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + i);
      const dateKey = formatDateForChart(date);
      emotionDataMap.set(dateKey, new Map());
      dateUniqueClientsMap.set(dateKey, new Set());
    }

    // Process journal entries - extract emotions from ai_insights
    journalEntries?.forEach((entry) => {
      const entryDate = new Date(entry.created_at);
      const dateKey = formatDateForChart(entryDate);

      if (emotionDataMap.has(dateKey) && entry.ai_insights && entry.user_id) {
        try {
          const aiInsights = JSON.parse(entry.ai_insights);
          const emotions = aiInsights?.emotions;

          if (Array.isArray(emotions) && emotions.length > 0) {
            const emotionMap = emotionDataMap.get(dateKey)!;
            const uniqueClientsForDate = dateUniqueClientsMap.get(dateKey)!;

            // Add client to unique clients set for this date
            uniqueClientsForDate.add(entry.user_id);

            // Process each emotion from the AI insights
            emotions.forEach(
              (emotion: { name: string; percentage: number }) => {
                if (emotion.name && typeof emotion.percentage === "number") {
                  const emotionName = emotion.name.toLowerCase();

                  if (!emotionMap.has(emotionName)) {
                    emotionMap.set(emotionName, {
                      totalPercentage: 0,
                      clientCount: 0,
                    });
                  }

                  const current = emotionMap.get(emotionName)!;
                  current.totalPercentage += emotion.percentage;
                  current.clientCount += 1;
                }
              }
            );
          }
        } catch (parseError) {
          console.warn("Error parsing ai_insights:", parseError);
        }
      }
    });

    // Convert to percentage data
    const toneData: ToneDataPoint[] = Array.from(emotionDataMap.entries()).map(
      ([date, emotionMap]) => {
        const totalUniqueClients = dateUniqueClientsMap.get(date)?.size || 0;
        const result: ToneDataPoint = { date };

        if (totalUniqueClients === 0) {
          // No entries for this date, set common tones to 0
          const commonTones = [
            "hopeful",
            "anxious",
            "reflective",
            "frustrated",
            "calm",
            "motivated",
          ];
          commonTones.forEach((tone) => {
            result[tone] = 0;
          });
        } else {
          // Calculate average percentages for each emotion
          emotionMap.forEach((data, emotionName) => {
            const averagePercentage = Math.round(
              data.totalPercentage / data.clientCount
            );
            result[emotionName] = averagePercentage;
          });

          // Ensure we have the common tones even if they don't appear in the data
          const commonTones = [
            "hopeful",
            "anxious",
            "reflective",
            "frustrated",
            "calm",
            "motivated",
          ];
          commonTones.forEach((tone) => {
            if (!(tone in result)) {
              result[tone] = 0;
            }
          });
        }

        return result;
      }
    );

    console.log("📊 Calculated tone data from AI insights:", {
      therapistId,
      days,
      clientCount: clientIds.length,
      toneData: toneData.length,
      sample: toneData[0],
      sampleDetails: toneData[0]
        ? {
            date: toneData[0].date,
            totalUniqueClients:
              dateUniqueClientsMap.get(toneData[0].date)?.size || 0,
            emotionBreakdown: Object.entries(toneData[0])
              .filter(([key]) => key !== "date")
              .map(([emotion, percentage]) => `${emotion}: ${percentage}%`),
          }
        : null,
    });

    return toneData;
  } catch (error) {
    console.error("Error calculating tone data:", error);
    return generateEmptyToneData(days);
  }
};

/**
 * Generate empty tone data for when there's no data available
 */
const generateEmptyToneData = (days: number): ToneDataPoint[] => {
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(endDate.getDate() - (days - 1));

  const emptyData: ToneDataPoint[] = [];

  for (let i = 0; i < days; i++) {
    const date = new Date(startDate);
    date.setDate(startDate.getDate() + i);

    emptyData.push({
      date: formatDateForChart(date),
      hopeful: 0,
      anxious: 0,
      reflective: 0,
      frustrated: 0,
      calm: 0,
      motivated: 0,
    });
  }

  return emptyData;
};

/**
 * Format date for chart display (e.g., "Aug 1", "Aug 2")
 */
const formatDateForChart = (date: Date): string => {
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
};

export async function getClientDataById(clientId: string) {
  const supabase = createClient();

  const [{ data: intakeData }, { data: profileData }] = await Promise.all([
    supabase.from("client_intake").select("*").eq("user_id", clientId).single(),
    supabase.from("user_profiles").select("*").eq("user_id", clientId).single(),
  ]);

  return { intakeData: intakeData, profileData: profileData };
}

export const saveMessageToClient = async (
  clientId: string,
  therapistId: string,
  message: string,
  isPrivate?: boolean,
  selectedOption?: string,
  intakeId?: string,
  recentJournalingId?: string
) => {
  try {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("therapist_client_messages")
      .insert([
        {
          therapist_id: therapistId,
          client_id: clientId,
          sender_id: therapistId,
          receiver_id: clientId,
          message,
          is_private: isPrivate ?? false,
          is_read: false,
          client_intake_id: intakeId ?? null,
          daily_journaling_id: recentJournalingId ?? null,
        },
      ]);

    if (error) {
      console.error("Error saving message to client:", error);
      return null;
    }

    return data;
  } catch (err) {
    console.error("Unexpected error in saveMessageToClient:", err);
    return null;
  }
};

// Add this to your utils/helper.ts
export async function getClientLatestReflectionData(clientId: string) {
  const supabase = createClient();

  try {
    // Get the most recent entry with AI insights (completed reflection)
    const { data: latestEntry, error } = await supabase
      .from("daily_journaling")
      .select(
        `
        id,
        created_at,
        prompt,
        ai_insights,
        summary,
        selected_tone,
        selected_reflection,
        selected_track,
        parent_id
      `
      )
      .eq("user_id", clientId)
      .eq("type", "USER")
      .eq("entry_tag", "DAILY_PROMPT")
      .not("ai_insights", "is", null)
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    if (error) throw error;

    // Parse AI insights
    let parsedInsights = null;
    if (latestEntry.ai_insights) {
      try {
        parsedInsights = JSON.parse(latestEntry.ai_insights);
      } catch (parseError) {
        console.warn("Error parsing AI insights:", parseError);
      }
    }

    return {
      ...latestEntry,
      parsedInsights,
    };
  } catch (error) {
    console.error("Error fetching latest reflection:", error);
    return null;
  }
}

export async function markReadAllClientMessages(
  clientId: string,
  therapistId: string
) {
  const supabase = createClient();

  try {
    const { data, error } = await supabase
      .from("therapist_client_messages")
      .update({ is_read: true })
      .eq("client_id", clientId)
      .eq("receiver_id", therapistId)
      .eq("is_read", false);

    if (error) {
      console.error("Error marking messages as read:", error);
      return null;
    }

    return data;
  } catch (err) {
    console.error("Unexpected error in markReadAllClientMessages:", err);
    return null;
  }
}

export async function isEntryFlaggedById(dailyJournalingId: string) {
  const supabase = createClient();

  try {
    // Check if entry exists in therapist_client_journaling_action
    const { data: existingEntry, error: existenceError } = await supabase
      .from("therapist_client_journaling_action")
      .select("flagged")
      .eq("daily_journaling_id", dailyJournalingId)
      .maybeSingle();

    // If there’s a Supabase error unrelated to "no row found"
    if (existenceError) {
      console.error("Unexpected error checking flagged entry:", existenceError);
      return null;
    }

    // If entry doesn’t exist, return null (not flagged yet)
    if (!existingEntry) return null;

    // Return the flagged status (default to false)
    return existingEntry.flagged || false;
  } catch (err) {
    console.error("Unexpected error in isEntryFlaggedById:", err);
    return null;
  }
}
