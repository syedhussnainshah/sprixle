import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { getUTCTimeZone } from "@/utils/helper";

/**
 * useUserTimeZone - fetches the timezone of the logged-in user from client_intake table.
 * Returns: { timezone, getNowInTimeZone }
 */
export function useUserTimeZone(timeFormat: string = "YYYY-MM-DD HH:mm:ss") {
  const [timezone, setTimezone] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTimezone = async () => {
      setLoading(true);
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setTimezone(null);
        setLoading(false);
        return;
      }
      const { data, error } = await supabase
        .from("client_intake")
        .select("timezone")
        .eq("user_id", user.id)
        .maybeSingle();
      if (error || !data?.timezone) {
        setTimezone(null);
      } else {
        setTimezone(data.timezone);
      }
      setLoading(false);
    };
    fetchTimezone();
  }, []);

  // Helper to get current date/time in user's timezone
  const getUserTimeZone = getUTCTimeZone(
    timezone || "America/New_York",
    timeFormat
  );

  return { timezone, loading, getUserTimeZone };
}
