"use client";

import React, { useEffect, useMemo, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import {
  calculateWeeklyGoal,
  WeeklyGoalData,
  getWeeklyMotivation,
  getWeeklyProgressPercentage,
} from "@/utils/weeklyGoalTracking";

type Stats = {
  weeklyGoal: number;
  weeklyCompleted: number;
  monthlyReflections: number;
  streak: number; // current day streak (consecutive days incl. today)
};

const ProgressCards: React.FC = () => {
  const supabase = useMemo(() => createClient(), []);
  const [stats, setStats] = useState<Stats>({
    weeklyGoal: 5,
    weeklyCompleted: 0,
    monthlyReflections: 0,
    streak: 0,
  });
  const [weeklyGoalData, setWeeklyGoalData] = useState<WeeklyGoalData>({
    weeklyGoal: 5,
    weeklyCompleted: 0,
    isCompleted: false,
    remainingDays: 0,
    weekStart: "",
    weekEnd: "",
  });
  const [loading, setLoading] = useState(true);

  // Adaptive time suggestion config/state
  const TIME_INCREMENT_MINUTES = Number(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (process as any)?.env?.NEXT_PUBLIC_TIME_INCREMENT_MINUTES ?? 2
  );
  const [yesterdayDurationMin, setYesterdayDurationMin] = useState<
    number | null
  >(null);
  const [suggestedDurationMin, setSuggestedDurationMin] = useState<
    number | null
  >(null);

  useEffect(() => {
    const load = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) {
          setLoading(false);
          return;
        }

        // Get all user responses to daily prompts
        const { data: userResponses, error: responsesErr } = await supabase
          .from("daily_journaling")
          .select("created_at")
          .eq("user_id", user.id)
          .eq("type", "USER")
          .eq("entry_tag", "DAILY_PROMPT")
          .order("created_at", { ascending: true });

        if (responsesErr) throw responsesErr;

        const responseDates = userResponses?.map((r) => r.created_at) || [];

        // Calculate weekly goal using new system
        const weeklyData = calculateWeeklyGoal(responseDates);
        setWeeklyGoalData(weeklyData);

        // Calculate monthly reflections
        const now = new Date();
        const monthStart = new Date(
          Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1, 0, 0, 0, 0)
        );
        const monthStartISO = monthStart.toISOString();

        const { count: monthlyReplyCount, error: monthErr } = await supabase
          .from("daily_journaling")
          .select("id", { count: "exact", head: true })
          .eq("user_id", user.id)
          .eq("type", "USER")
          .eq("entry_tag", "DAILY_PROMPT")
          .gte("created_at", monthStartISO);

        if (monthErr) throw monthErr;

        // Calculate current streak (consecutive days incl. today with any USER entry)
        const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        const { data: lastUserDays, error: daysErr } = await supabase
          .from("daily_journaling")
          .select("created_at")
          .eq("user_id", user.id)
          .eq("type", "USER")
          .eq("entry_tag", "DAILY_PROMPT")
          .gte("created_at", thirtyDaysAgo.toISOString())
          .order("created_at", { ascending: false });

        if (daysErr) throw daysErr;

        const toIsoStartOfDayUtc = (d: Date) =>
          new Date(
            Date.UTC(
              d.getUTCFullYear(),
              d.getUTCMonth(),
              d.getUTCDate(),
              0,
              0,
              0,
              0
            )
          ).toISOString();

        const daysSet = new Set(
          (lastUserDays ?? []).map((r) =>
            toIsoStartOfDayUtc(new Date(r.created_at)).slice(0, 10)
          )
        );

        // count consecutive days from today backwards
        let streak = 0;
        for (let i = 0; i < 30; i++) {
          const d = new Date();
          d.setUTCDate(d.getUTCDate() - i);
          const key = toIsoStartOfDayUtc(d).slice(0, 10);
          if (daysSet.has(key)) {
            streak++;
          } else {
            // streak includes today only if today exists; break at first gap
            break;
          }
        }

        setStats({
          weeklyGoal: weeklyData.weeklyGoal,
          weeklyCompleted: weeklyData.weeklyCompleted,
          monthlyReflections: monthlyReplyCount ?? 0,
          streak,
        });

        // Adaptive time suggestion for Yesterday -> Today
        const startOfDayUtc = (d: Date) =>
          new Date(
            Date.UTC(
              d.getUTCFullYear(),
              d.getUTCMonth(),
              d.getUTCDate(),
              0,
              0,
              0,
              0
            )
          );
        const startToday = startOfDayUtc(new Date());
        const startYesterday = new Date(startToday);
        startYesterday.setUTCDate(startYesterday.getUTCDate() - 1);

        const startYesterdayISO = startYesterday.toISOString();
        const startTodayISO = startToday.toISOString();

        // Yesterday's AI prompt
        const { data: aiPromptYesterday } = await supabase
          .from("daily_journaling")
          .select("id, created_at")
          .eq("user_id", user.id)
          .eq("type", "AI")
          .is("parent_id", null)
          .gte("created_at", startYesterdayISO)
          .lt("created_at", startTodayISO)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle();

        if (aiPromptYesterday?.id) {
          // User's reply to yesterday's AI prompt
          const { data: yesterdayReply } = await supabase
            .from("daily_journaling")
            .select("created_at, writing_duration")
            .eq("user_id", user.id)
            .eq("type", "USER")
            .eq("parent_id", aiPromptYesterday.id)
            .gte("created_at", startYesterdayISO)
            .lt("created_at", startTodayISO)
            .order("created_at", { ascending: true })
            .limit(1)
            .maybeSingle();
          console.log("yesterdayReply ===>", yesterdayReply);
          let durationMin: number | null = null;
          if (
            typeof +yesterdayReply?.writing_duration === "number" &&
            +yesterdayReply?.writing_duration > 0
          ) {
            durationMin = +yesterdayReply?.writing_duration;
          } else if (
            yesterdayReply?.created_at &&
            aiPromptYesterday.created_at
          ) {
            // Fallback: approximate by time between AI prompt and user reply (capped at 60 mins)
            const diffMs =
              new Date(yesterdayReply.created_at).getTime() -
              new Date(aiPromptYesterday.created_at).getTime();
            const approxMin = Math.max(0, Math.round(diffMs / 60000));
            durationMin = Math.min(approxMin, 60);
          }

          if (durationMin && durationMin > 0) {
            console.log("durationMin ===>", durationMin);
            setYesterdayDurationMin(durationMin);
            setSuggestedDurationMin(durationMin + TIME_INCREMENT_MINUTES);
          } else {
            setYesterdayDurationMin(null);
            setSuggestedDurationMin(null);
          }
        } else {
          setYesterdayDurationMin(null);
          setSuggestedDurationMin(null);
        }
      } catch (e) {
        console.error("ProgressCards: failed to load stats", e);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [supabase, TIME_INCREMENT_MINUTES]);

  const progressPercentage = getWeeklyProgressPercentage(weeklyGoalData);

  return (
    <div className="space-y-4">
      {/* Weekly Goal Card */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <h3 className="text-lg font-semibold text-[#273445] mb-3">
          Weekly Goal
        </h3>

        <div className="mb-3">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-[#6B7280]">
              Reflections Completed
            </span>
            <span className="text-sm font-medium text-[#6B7280]">
              {loading ? "-" : `${stats.weeklyCompleted}/${stats.weeklyGoal}`}
            </span>
          </div>

          <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
            <div
              className={`bg-[#7591B0] h-2 rounded-full transition-all duration-500 ${
                loading ? "w-0" : ""
              }`}
              style={{ width: loading ? "0%" : `${progressPercentage}%` }}
            />
          </div>
        </div>

        <p className="text-sm text-[#7D818B]">
          {loading
            ? "Loading your weekly progress…"
            : getWeeklyMotivation(weeklyGoalData)}
        </p>
      </div>

      {/* Yesterday's Session Card */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold text-gray-900">
            Yesterday&apos;s Session
          </h3>
          <span className="px-2 py-1 bg-[#5FAFFE] text-[#FFFFFF] text-xs font-medium rounded-full flex gap-2 justify-center items-center">
            <svg
              width="13"
              height="14"
              viewBox="0 0 13 14"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M12.1218 10.6673L10.2203 7.37752C10.6063 6.72986 10.8324 5.97587 10.8333 5.16732C10.8333 2.77409 8.89324 0.833984 6.50001 0.833984C4.10678 0.833984 2.16667 2.77409 2.16667 5.16732C2.16667 5.9764 2.3925 6.73096 2.77853 7.37903L0.877935 10.6673C0.819952 10.7703 0.820684 10.8964 0.879889 10.9987C0.939784 11.1016 1.04924 11.1656 1.1683 11.1673L3.26889 11.1979L4.34018 12.998C4.35804 13.0264 4.37936 13.0524 4.40365 13.0755C4.4657 13.1344 4.54794 13.1673 4.63347 13.1673C4.64938 13.1672 4.66525 13.1661 4.681 13.1641C4.78215 13.1493 4.87098 13.0891 4.92221 13.0007L6.5009 10.2692L8.07813 13.0007C8.13131 13.0899 8.22299 13.1493 8.32618 13.1615C8.33985 13.1627 8.35352 13.1641 8.36784 13.1641C8.4583 13.1635 8.54489 13.1272 8.60873 13.0632C8.62818 13.0435 8.64523 13.0217 8.65951 12.998L9.73113 11.1979L11.8333 11.1673C11.8918 11.1673 11.9491 11.1519 11.9998 11.1226C12.1592 11.0306 12.2138 10.8267 12.1218 10.6673ZM4.62761 12.1771L3.74643 10.6966C3.68718 10.5972 3.58061 10.5356 3.46485 10.5339L1.73959 10.5091L3.20366 7.97591C3.93429 8.83252 4.99183 9.39844 6.18393 9.4847L4.62761 12.1771ZM6.50001 8.83398C5.21668 8.83398 4.08904 8.1735 3.43388 7.17513C3.43311 7.17415 3.43274 7.17297 3.43197 7.17196C3.05461 6.59558 2.83334 5.90767 2.83334 5.16732C2.83334 3.14229 4.47498 1.50065 6.50001 1.50065C8.52405 1.50305 10.1643 3.14327 10.1667 5.16732C10.1667 5.90804 9.94524 6.59623 9.56755 7.17277C9.56751 7.17281 9.56759 7.17273 9.56755 7.17277C8.91264 8.17236 7.78427 8.83398 6.50001 8.83398ZM9.53516 10.5339C9.41932 10.5356 9.31263 10.5971 9.25326 10.6966L8.3724 12.1771L6.88607 9.60278L6.95976 9.47522C8.0931 9.35441 9.09424 8.79622 9.79546 7.97392L11.2604 10.5091L9.53516 10.5339Z"
                fill="white"
              />
            </svg>
            {loading ? "…" : `${stats.streak} days amazing!`}
          </span>
        </div>

        {/* Adaptive time suggestion for today based on yesterday */}

        <div className="space-y-2">
          <p className="text-sm text-[#6B7280]">
            You wrote for{" "}
            <span className="font-[700] ">{yesterdayDurationMin} minutes</span>
          </p>
          <p className="text-sm text-[#6B7280]">
            Would you like to reflect for{" "}
            <span className="font-[700] text-[#1A65FF]">
              {suggestedDurationMin} minutes{" "}
            </span>
            today?
          </p>
        </div>
      </div>
    </div>
  );
};

export default ProgressCards;
