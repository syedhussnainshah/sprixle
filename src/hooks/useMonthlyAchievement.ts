import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export function useMonthlyAchievement(): {
  loading: boolean;
  achievement: number | null;
  error?: string;
} {
  const { user } = useAuth();
  const supabase = createClient();
  const [achievement, setAchievement] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | undefined>(undefined);

  useEffect(() => {
    async function fetchMonthlyAchievement() {
      setLoading(true);
      setError(undefined);
      if (!user) {
        setAchievement(null);
        setLoading(false);
        return;
      }
      const now = new Date();
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
      const { data: myRows, error: myError } = await supabase
        .from("daily_journaling")
        .select("writing_duration")
        .eq("user_id", user.id)
        .gte("created_at", monthStart);
      if (myError) {
        setError("Error fetching user writing_duration");
        setAchievement(null);
        setLoading(false);
        return;
      }
      const myTotal = (myRows ?? [])
        .map((row) => row.writing_duration ?? 0)
        .reduce((a, b) => a + b, 0);
      const { data: allRows, error: allError } = await supabase
        .from("daily_journaling")
        .select("user_id, writing_duration")
        .gte("created_at", monthStart);
      if (allError) {
        setError("Error fetching all writing_duration");
        setAchievement(null);
        setLoading(false);
        return;
      }
      const userTotals: Record<string, number> = {};
      (allRows ?? []).forEach((row) => {
        if (!row.user_id) return;
        userTotals[row.user_id] =
          (userTotals[row.user_id] ?? 0) + (row.writing_duration ?? 0);
      });
      const allTotals = Object.values(userTotals);
      const belowCount = allTotals.filter((total) => total <= myTotal).length;
      const percentile =
        allTotals.length > 0
          ? Math.round((belowCount / allTotals.length) * 100)
          : 0;
      setAchievement(percentile);
      setLoading(false);
    }
    fetchMonthlyAchievement();
  }, [user, supabase]);

  return { loading, achievement, error };
}
