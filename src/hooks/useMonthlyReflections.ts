import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/utils/supabase/client";

export interface UseMonthlyReflectionsResult {
  loading: boolean;
  error?: string;
  count: number;
  refresh: () => Promise<void>;
}

/**
 * useMonthlyReflections - returns number of USER reflections with entry_tag = "DAILY_PROMPT"
 * for the current UTC month for the authenticated user.
 */
export function useMonthlyReflections(): UseMonthlyReflectionsResult {
  const supabase = useMemo(() => createClient(), []);

  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | undefined>(undefined);
  const [count, setCount] = useState<number>(0);

  const fetchCount = useCallback(async () => {
    setLoading(true);
    setError(undefined);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setCount(0);
        setLoading(false);
        return;
      }

      const now = new Date();
      const monthStart = new Date(
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1, 0, 0, 0, 0)
      );

      const { count: monthlyReplyCount, error: qErr } = await supabase
        .from("daily_journaling")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id)
        .eq("type", "USER")
        .eq("entry_tag", "DAILY_PROMPT")
        .gte("created_at", monthStart.toISOString());

      if (qErr) throw qErr;

      setCount(monthlyReplyCount ?? 0);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setCount(0);
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    fetchCount();
  }, [fetchCount]);

  return { loading, error, count, refresh: fetchCount };
}
