import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import dayjs from "dayjs";
import isoWeek from "dayjs/plugin/isoWeek";
import isBetween from "dayjs/plugin/isBetween";

dayjs.extend(isoWeek);
dayjs.extend(isBetween);

export interface HeatmapData {
  date: string;
  value: number;
  entries: number;
}

export const useHeatmapData = (userId?: string) => {
  const [data, setData] = useState<number[][]>([]);
  const [loading, setLoading] = useState(true);
  const [rawData, setRawData] = useState<HeatmapData[]>([]);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      const supabase = createClient();
      const now = dayjs();
      
      // Get the start of current week (Monday)
      const currentWeekStart = now.startOf("isoWeek");
      // Go back 3 more weeks to get a total of 4 weeks
      const threeWeeksAgo = currentWeekStart.subtract(3, "week");

      try {
        // Fetch journal entries from last 4 weeks including current week
        const { data: entries, error } = await supabase
          .from("daily_journaling")
          .select("created_at, ai_insights")
          .eq("user_id", userId)
          .eq("type", "USER")
          .eq("entry_tag", "DAILY_PROMPT")
          .gte("created_at", threeWeeksAgo.toISOString())
          .order("created_at", { ascending: true });

        if (error) throw error;

        // Create a map to count entries per day
        const dailyEntries = new Map<string, number>();
        const dailyQuality = new Map<string, number[]>();

        entries?.forEach((entry) => {
          const date = dayjs(entry.created_at).format("YYYY-MM-DD");

          // Count entries
          dailyEntries.set(date, (dailyEntries.get(date) || 0) + 1);

          // Collect quality scores
          try {
            const insights = JSON.parse(entry.ai_insights || "{}");
            if (insights?.tone_score) {
              const qualities = dailyQuality.get(date) || [];
              qualities.push(insights.tone_score);
              dailyQuality.set(date, qualities);
            }
          } catch {
            // Ignore parsing errors
          }
        });
        
        console.log("daily entries", dailyEntries);
        
        // Generate 4 weeks of data: [3 weeks ago, 2 weeks ago, 1 week ago, current week]
        const weeks: number[][] = [];
        const rawHeatmapData: HeatmapData[] = [];

        // Generate weeks from oldest to newest
        for (let weekOffset = 3; weekOffset >= 0; weekOffset--) {
          const weekStart = currentWeekStart.subtract(weekOffset, "week");
          const weekData: number[] = [];

          // Generate 7 days for this week (Monday to Sunday)
          for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
            const currentDate = weekStart.add(dayOffset, "day");
            const dateKey = currentDate.format("YYYY-MM-DD");
            
            console.log(`Week ${3-weekOffset + 1}, Day ${dayOffset + 1}:`, dateKey);
            
            // Check if this date is in the future
            const isFutureDate = currentDate.isAfter(now, "day");
            
            const entryCount = dailyEntries.get(dateKey) || 0;
            console.log("Entry Count for", dateKey, ":", entryCount);
            const qualities = dailyQuality.get(dateKey) || [];

            // Calculate intensity (0-1 scale)
            let intensity = 0;
            
            // Only calculate intensity for non-future dates
            if (!isFutureDate && entryCount > 0) {
              // Base intensity on entry count (max 3 entries = 1.0)
              const countIntensity = Math.min(entryCount / 3, 1);

              // Boost intensity if quality is high
              if (qualities.length > 0) {
                const avgQuality =
                  qualities.reduce((sum, q) => sum + q, 0) / qualities.length;
                intensity = Math.min(countIntensity + avgQuality * 0.3, 1);
              } else {
                intensity = countIntensity;
              }
            }

            weekData.push(Number(intensity.toFixed(1)));
            rawHeatmapData.push({
              date: dateKey,
              value: Number(intensity.toFixed(1)),
              entries: entryCount,
            });
          }

          weeks.push(weekData);
        }

        setData(weeks);
        setRawData(rawHeatmapData);
        
        // Debug log to verify the date range
        console.log("Heatmap covers from:", threeWeeksAgo.format("YYYY-MM-DD"), 
                    "to:", currentWeekStart.add(6, "day").format("YYYY-MM-DD"));
      } catch (error) {
        console.error("Error fetching heatmap data:", error);

        // Fallback to default data
        setData([
          [0.8, 1.0, 0.6, 0.9, 0.7, 0.0, 0.5],
          [0.9, 0.8, 1.0, 0.6, 0.8, 0.4, 0.7],
          [0.7, 0.9, 0.8, 1.0, 0.9, 0.8, 0.6],
          [0.8, 0.9, 1.0, 0.8, 0.9, 0.7, 0.9],
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [userId]);

  return { data, loading, rawData };
};
