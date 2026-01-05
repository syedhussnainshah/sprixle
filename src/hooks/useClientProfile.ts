import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/utils/supabase/client";
import { getClientDynamicData } from "@/utils/helper";
import { generatePseudonym } from "@/utils/pseudonym";
import { useAuth } from "@/contexts/AuthContext";

import dayjs from "dayjs";

export interface ClientProfileData {
  id: string;
  name: string;
  username: string;
  email: string;
  initials: string;
  image?: string;
  reflectionFrequency: string;
  specialization: string;
  joinedDate: string;
  weeklyEntries: {
    current: number;
    total: number;
  };
  reflectionQuality: {
    current: number;
    total: number;
  };
  currentTone: string;
  unreadMessages: number;
  goalsProgress: {
    completed: number;
    total: number;
  };
  timezone: string;
}

export interface UseClientProfileResult {
  clientData: ClientProfileData | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export const useClientProfile = (clientId?: string): UseClientProfileResult => {
  const [clientData, setClientData] = useState<ClientProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  const supabase = createClient();

  /**
   * Fetches and formats the client profile data for a given client ID.
   *
   * This function retrieves basic client information from the "client_intake" and "user_profiles" tables,
   * then fetches additional dynamic data in parallel, including weekly entries, dynamic client data,
   * goals progress, and unread messages. The results are combined and formatted into a `ClientProfileData` object.
   * Handles loading and error states appropriately.
   *
   * @async
   * @function
   * @returns {Promise<void>} Resolves when the client profile data has been fetched and set.
   *
   * @throws {Error} If any of the data fetching operations fail.
   *
   * @remarks
   * - Requires `clientId`, `supabase` client, and `user` context.
   * - Sets loading and error states using `setLoading` and `setError`.
   * - Updates client data using `setClientData`.
   */
  const fetchClientProfile = useCallback(async () => {
    if (!clientId) {
      setLoading(false);
      return;
    }

    if (!user?.id) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Fetch basic client data
      const [
        { data: intakeData, error: intakeError },
        { data: profileData, error: profileError },
      ] = await Promise.all([
        supabase
          .from("client_intake")
          .select("*")
          .eq("user_id", clientId)
          .single(),
        supabase
          .from("user_profiles")
          .select("*")
          .eq("user_id", clientId)
          .single(),
      ]);

      if (intakeError || profileError) {
        throw new Error(
          `Failed to fetch client data: ${
            intakeError?.message || profileError?.message
          }`
        );
      }

      // Fetch dynamic data in parallel
      const [weeklyStats, dynamicData, goalsProgress, unreadMessages] =
        await Promise.all([
          fetchWeeklyEntries(clientId, intakeData?.timezone),
          getClientDynamicData(clientId, intakeData?.timezone),
          fetchGoalsProgress(clientId),
          fetchUnreadMessages(clientId, user?.id ?? ""),
        ]);

      const pseudonym = generatePseudonym(clientId);

      // Format client data – surface only pseudonyms in UIs
      const formattedClient: ClientProfileData = {
        id: clientId,
        name: pseudonym,
        username: pseudonym,
        email: intakeData?.email || profileData?.email || "No email provided",
        initials: generateInitials(pseudonym),
        image: profileData?.avatar_url,
        reflectionFrequency: intakeData?.reflection_frequency || "Weekly",
        specialization: intakeData?.primary_goals || "Personal Growth",
        joinedDate: formatJoinedDate(
          intakeData?.created_at || profileData?.created_at
        ),
        weeklyEntries: weeklyStats,
        reflectionQuality: {
          current: Math.round(dynamicData.quality),
          total: 10,
        },
        currentTone: dynamicData.currentTone || "Neutral",
        unreadMessages: unreadMessages,
        goalsProgress: goalsProgress,
        timezone: intakeData?.timezone || "UTC",
      };

      setClientData(formattedClient);
    } catch (err) {
      console.error("Error fetching client profile:", err);
      setError(
        err instanceof Error ? err.message : "Failed to fetch client profile"
      );
      setClientData(null);
    } finally {
      setLoading(false);
    }
  }, [clientId, supabase, user?.id]);

  useEffect(() => {
    fetchClientProfile();
  }, [fetchClientProfile]);

  return {
    clientData,
    loading,
    error,
    refetch: fetchClientProfile,
  };
};

/**
 * Fetches the number of daily journaling entries for a given client within the current week.
 *
 * Queries the "daily_journaling" table for entries matching the specified client ID,
 * entry type "USER", and entry tag "DAILY_PROMPT", and counts those created within the
 * current week (based on the provided timezone or local time).
 *
 * @param clientId - The unique identifier of the client whose entries are to be fetched.
 * @param timezone - (Optional) The timezone string to calculate the week's start and end.
 * @returns An object containing:
 *   - `current`: The number of entries found for the current week.
 *   - `total`: The weekly goal (fixed at 7).
 *
 * @throws Will log and return `{ current: 0, total: 7 }` if an error occurs during fetching.
 */
const fetchWeeklyEntries = async (clientId: string, timezone?: string) => {
  const supabase = createClient();

  try {
    const now = timezone ? dayjs().tz(timezone) : dayjs();
    const weekStart = now.startOf("week");
    const weekEnd = now.endOf("week");

    const { data, error } = await supabase
      .from("daily_journaling")
      .select("id", { count: "exact" })
      .eq("user_id", clientId)
      .eq("type", "USER")
      .eq("entry_tag", "DAILY_PROMPT")
      .gte("created_at", weekStart.toISOString())
      .lte("created_at", weekEnd.toISOString());

    if (error) throw error;

    return {
      current: data?.length || 0,
      total: 7, // Weekly goal
    };
  } catch (error) {
    console.error("Error fetching weekly entries:", error);
    return { current: 0, total: 7 };
  }
};

/**
 * Fetches the journaling goals progress for a given client based on their monthly activity.
 *
 * This function queries the `daily_journaling` table to count the number of entries
 * for the specified client in the current month. It then calculates progress towards
 * three journaling goals:
 * - Goal 1: At least 4 entries (weekly activity)
 * - Goal 2: At least 8 entries (consistent journaling)
 * - Goal 3: At least 12 entries (active engagement)
 *
 * @param clientId - The unique identifier of the client whose journaling progress is being fetched.
 * @returns An object containing the number of completed goals and the total number of goals.
 *          Example: `{ completed: number, total: 3 }`
 */
const fetchGoalsProgress = async (clientId: string) => {
  const supabase = createClient();

  try {
    // Try to fetch from client_goals table first

    // Calculate progress based on journaling consistency
    const now = dayjs();
    const monthStart = now.startOf("month");

    const { count: monthlyEntries } = await supabase
      .from("daily_journaling")
      .select("id", { count: "exact", head: true })
      .eq("user_id", clientId)
      .eq("type", "USER")
      .eq("entry_tag", "DAILY_PROMPT")
      .gte("created_at", monthStart.toISOString());

    // Simple goal calculation based on activity
    const goal1Complete = (monthlyEntries || 0) >= 4 ? 1 : 0; // At least weekly entries
    const goal2Complete = (monthlyEntries || 0) >= 8 ? 1 : 0; // Consistent journaling
    const goal3Complete = (monthlyEntries || 0) >= 12 ? 1 : 0; // Active engagement

    return {
      completed: goal1Complete + goal2Complete + goal3Complete,
      total: 3,
    };
  } catch (error) {
    console.error("Error fetching goals progress:", error);
    return { completed: 0, total: 3 };
  }
};

/**
 * Fetches the count of unread messages sent to a specific client from a specific therapist.
 *
 * @param clientId - The unique identifier of the client.
 * @param therapistID - The unique identifier of the therapist (receiver).
 * @returns The number of unread messages as a Promise<number>. Returns 0 if an error occurs.
 */
const fetchUnreadMessages = async (clientId: string, therapistID: string) => {
  const supabase = createClient();
  try {
    // Get unread messages sent TO this client from any therapist
    const { count, error } = await supabase
      .from("therapist_client_messages")
      .select("id", { count: "exact", head: true })
      .eq("client_id", clientId)
      .eq("receiver_id", therapistID) // Messages sent TO the client
      .eq("is_read", false);

    if (error) {
      console.error("Error fetching unread messages:", error);
      return 0;
    }

    return count || 0;
  } catch (error) {
    console.error("Error fetching unread messages:", error);
    return 0;
  }
};

/**
 * Generates initials from a full name string.
 * If the name contains at least two words, returns the first character of the first two words.
 * Otherwise, returns the first two characters of the name.
 *
 * @param fullName - The full name to generate initials from.
 * @returns The generated initials in uppercase.
 */
const generateInitials = (fullName: string): string => {
  const names = fullName.trim().split(" ");
  if (names.length >= 2) {
    return `${names[0][0]}${names[1][0]}`.toUpperCase();
  }
  return fullName.substring(0, 2).toUpperCase();
};

/**
 * Formats a given date string into "MMMM YYYY" format (e.g., "January 2024").
 * If no date string is provided, returns the current month and year.
 *
 * @param dateString - An optional date string to format.
 * @returns The formatted date as a string in "MMMM YYYY" format.
 */
const formatJoinedDate = (dateString?: string): string => {
  if (!dateString) return dayjs().format("MMMM YYYY");
  return dayjs(dateString).format("MMMM YYYY");
};
