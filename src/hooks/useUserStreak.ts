import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { calculateStreak } from "@/utils/streakCalculation";

export interface UseUserStreakOptions {
	entryTag?: string; // default: "DAILY_PROMPT"
}

export interface UseUserStreakResult {
	loading: boolean;
	error?: string;
	currentStreak: number;
	longestStreak: number;
	refresh: () => Promise<void>;
}

/**
 * useUserStreak - fetches the current user's journaling streak and returns current and longest streaks.
 * Usage: const { loading, currentStreak, longestStreak, refresh } = useUserStreak();
 */
export function useUserStreak(options?: UseUserStreakOptions): UseUserStreakResult {
	const entryTag = options?.entryTag ?? "DAILY_PROMPT";
	const supabase = useMemo(() => createClient(), []);

	const [loading, setLoading] = useState<boolean>(true);
	const [error, setError] = useState<string | undefined>(undefined);
	const [currentStreak, setCurrentStreak] = useState<number>(0);
	const [longestStreak, setLongestStreak] = useState<number>(0);

	const fetchStreak = useCallback(async () => {
		setLoading(true);
		setError(undefined);
		try {
			const {
				data: { user },
			} = await supabase.auth.getUser();
			if (!user) {
				setCurrentStreak(0);
				setLongestStreak(0);
				setLoading(false);
				return;
			}

			const { data, error: qErr } = await supabase
				.from("daily_journaling")
				.select("created_at")
				.eq("user_id", user.id)
				.eq("type", "USER")
				.eq("entry_tag", entryTag)
				.order("created_at", { ascending: true });

			if (qErr) throw qErr;

			const responseDates = (data ?? []).map((r) => r.created_at);
			const streak = calculateStreak(responseDates);
			setCurrentStreak(streak.currentStreak);
			setLongestStreak(streak.longestStreak);
		} catch (e) {
			setError(e instanceof Error ? e.message : String(e));
			setCurrentStreak(0);
			setLongestStreak(0);
		} finally {
			setLoading(false);
		}
	}, [entryTag, supabase]);

	useEffect(() => {
		fetchStreak();
	}, [fetchStreak]);

	return {
		loading,
		error,
		currentStreak,
		longestStreak,
		refresh: fetchStreak,
	};
} 