"use client";

import React, { useEffect, useState, useCallback, useMemo } from "react";
import Image from "next/image";
import WeeklySummary from "./WeeklySummary";
import JournalingTracks from "./JournalingTracks";
import { getUserProfile } from "@/lib/utils/auth";
import { getUtcNow } from "@/utils/getUtcNow";
import { createClient } from "@/utils/supabase/client";
import AiInsights from "./AiInsights";
import { formatFullDate } from "@/utils/formatFullDate";

// Types
interface DashboardContentProps {
  userName: string;
  userType: "client" | "therapist";
}

interface AiInsights {
  summary: string;
  tone_score: number;
  tone_label: string;
  emotions: { name: string; percentage: number }[];
  mood_tags: string[];
  reflection: string;
  journaling_prompt: string;
  tokens_used: number;
}

interface DailyPromptResponse {
  id: string;
  prompt: string;
  selected_tone?: string;
  selected_reflection?: string;
  selected_track?: string;
  [key: string]: unknown;
}

interface ParsedAiInsights {
  emotions?: { name: string; percentage: number }[];
  mood_tags?: string[];
  summary?: string;
  tone_score?: number;
  tone_label?: string;
  reflection?: string;
  journaling_prompt?: string;
  tokens_used?: number;
}

interface DailyPromptReply {
  id: string;
  summary?: string;
  created_at?: string;
  tone_label?: string;
  tone_score?: number;
  trend_prev?: number;
  trend_current?: number;
  ai_insights?: string | ParsedAiInsights;
  [key: string]: unknown;
}

const TABS = Object.freeze([
  { label: "Journaling Hub", value: "journaling" },
  { label: "Weekly Summary", value: "weekly" },
  { label: "Journaling Tracks", value: "tracks" },
  { label: "Group Journaling", value: "group" },
]);

const DashboardContent: React.FC<DashboardContentProps> = ({ userName }) => {
  const supabase = useMemo(() => createClient(), []);

  const [activeTab, setActiveTab] = useState("journaling");
  const [journalText, setJournalText] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [todayPrompt, setTodayPrompt] = useState<string | null>(null);

  const [dailyPromptResponse, setDailyPromptResponse] =
    useState<DailyPromptResponse | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [dailyPromptReply, setDailyPromptReply] =
    useState<DailyPromptReply | null>(null);

  // Add state for previous tone score
  const [trendCurrent, setTrendCurrent] = useState<number | null>(null);

  const dailyPromptId = dailyPromptResponse?.id || null;
  // Check if user has already submitted a response today
  const hasSubmittedToday = !!dailyPromptReply;

  /** Save journal response with AI insights */
  const handleSaveResponse = useCallback(async () => {
    if (!journalText.trim() || !userId || !dailyPromptId) return;

    setIsAnalyzing(true);
    try {
      const res = await fetch("/api/analyze-journal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: journalText }),
      });
      const data: AiInsights = await res.json();

      // Insert and get the new row back
      const { data: insertedRows, error } = await supabase
        .from("daily_journaling")
        .insert({
          user_id: userId,
          parent_id: dailyPromptId,
          selected_tone: dailyPromptResponse?.selected_tone,
          selected_reflection: dailyPromptResponse?.selected_reflection,
          selected_track: dailyPromptResponse?.selected_track || null,
          prompt: journalText,
          type: "USER",
          ai_insights: JSON.stringify(data),
          entry_tag: "DAILY_PROMPT",
          summary: data.summary,
          tokens_used: data.tokens_used || 0,
        })
        .select()
        .single();

      if (error) {
        console.error("Error saving journal:", error);
      } else {
        setJournalText("");
        // Show AI Insights instantly with the new reply
        setDailyPromptReply(insertedRows);
      }
    } catch (error) {
      console.error("Error analyzing journal:", error);
    } finally {
      setIsAnalyzing(false);
    }
  }, [journalText, userId, dailyPromptId, dailyPromptResponse, supabase]);

  /** Fetch daily prompt reply */
  const fetchDailyPromptReply = useCallback(
    async (promptId?: string) => {
      if (!userId || !promptId) return;

      const { data: dailyPromptReply } = await supabase
        .from("daily_journaling")
        .select("*")
        .eq("user_id", userId)
        .eq("parent_id", promptId)
        .eq("type", "USER")
        .single();

      console.log("Daily Prompt Reply", dailyPromptReply);
      setDailyPromptReply(dailyPromptReply || null);
    },
    [userId, supabase]
  );

  /** Parse AI insights from JSON string */
  const parseAiInsights = useCallback(
    (
      aiInsights: string | ParsedAiInsights | undefined
    ): ParsedAiInsights | null => {
      if (!aiInsights) return null;

      if (typeof aiInsights === "string") {
        try {
          return JSON.parse(aiInsights) as ParsedAiInsights;
        } catch (error) {
          console.error("Error parsing AI insights:", error);
          return null;
        }
      }

      return aiInsights;
    },
    []
  );

  /** Get parsed emotions from AI insights */
  const getEmotions = useCallback(() => {
    const parsedInsights = parseAiInsights(dailyPromptReply?.ai_insights);
    return parsedInsights?.emotions || [];
  }, [dailyPromptReply?.ai_insights, parseAiInsights]);

  /** Get parsed mood tags from AI insights */
  const getMoodTags = useCallback(() => {
    const parsedInsights = parseAiInsights(dailyPromptReply?.ai_insights);
    return parsedInsights?.mood_tags || [];
  }, [dailyPromptReply?.ai_insights, parseAiInsights]);

  /** Get parsed tone label from AI insights */
  const getToneLabel = useCallback(() => {
    const parsedInsights = parseAiInsights(dailyPromptReply?.ai_insights);
    return (
      parsedInsights?.tone_label ||
      dailyPromptReply?.tone_label ||
      "No tone label available"
    );
  }, [
    dailyPromptReply?.ai_insights,
    dailyPromptReply?.tone_label,
    parseAiInsights,
  ]);

  /** Get parsed tone score from AI insights */
  const getToneScore = useCallback(() => {
    const parsedInsights = parseAiInsights(dailyPromptReply?.ai_insights);
    console.log("Parsed insights", parsedInsights);
    return parsedInsights?.tone_score || dailyPromptReply?.tone_score || 0;
  }, [
    dailyPromptReply?.ai_insights,
    dailyPromptReply?.tone_score,
    parseAiInsights,
  ]);

  /** Get parsed summary from AI insights */
  const getSummary = useCallback(() => {
    const parsedInsights = parseAiInsights(dailyPromptReply?.ai_insights);
    return (
      parsedInsights?.summary ||
      dailyPromptReply?.summary ||
      "No summary available"
    );
  }, [
    dailyPromptReply?.ai_insights,
    dailyPromptReply?.summary,
    parseAiInsights,
  ]);

  /** Fetch today's prompt */
  useEffect(() => {
    const fetchPrompt = async () => {
      const userProfile = await getUserProfile();
      if (!userProfile?.user_id) return;

      setUserId(userProfile.user_id);

      const { data, error } = await supabase
        .from("daily_journaling")
        .select("*")
        .eq("user_id", userProfile.user_id)
        .gte("created_at", getUtcNow().split("T")[0]) // ensure today's date
        .eq("type", "AI")
        .is("parent_id", null)
        .single();

      if (error && error.code !== "PGRST116") {
        console.error("Error fetching daily journaling prompt:", error);
        return;
      }

      console.log("Daily Prompt Data", data);
      setDailyPromptResponse(data || null);
      setTodayPrompt(data?.prompt || "No prompt available for today");

      // Fetch the reply if we have a prompt
      if (data?.id) {
        await fetchDailyPromptReply(data.id);
      }
    };

    fetchPrompt();
    console.log("dailyPromptReply?.ai_insights", getEmotions());
  }, [supabase, fetchDailyPromptReply, getEmotions]);

  // Fetch yesterday's entry for trend analysis

  useEffect(() => {
    // Set current trend value from today's reply
    const parsed = parseAiInsights(dailyPromptReply?.ai_insights);
    setTrendCurrent(parsed?.tone_score || dailyPromptReply?.tone_score || 0);
  }, [dailyPromptReply, parseAiInsights]);

  return (
    <div className="w-full bg-[#F7F9FC] mx-auto">
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-[26px] font-bold text-[#273445] leading-[2.75rem] tracking-[-0.02em] text-start align-middle mb-2 font-inter">
          Welcome back, {userName}
        </h1>
        <p className="text-[#626784] font-inter font-medium text-[14px] leading-[1.5rem] ">
          Continue your mental health journey with today&#39;s activities
        </p>
      </div>
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8">
          {TABS.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setActiveTab(tab.value)}
              className={`font-inter font-medium text-[14px] leading-[1] pb-[12px] ${
                activeTab === tab.value
                  ? "text-[#7591B0] border-b-2 border-[#7591B0]"
                  : "text-[#273445]"
              }`}
              style={{ background: "none" }}
              type="button">
              {tab.label}
            </button>
          ))}
        </nav>
      </div>
      <div className="flex flex-wrap lg:flex-nowrap gap-6 mt-[21px]">
        {/* Main Content Area */}
        <div className="w-[100%] lg:w-[70%] space-y-6">
          {activeTab === "journaling" && (
            <div className="flex flex-col gap-3">
              <div className="bg-white rounded-lg  border border-gray-200">
                {/* Today's Prompt */}
                <div className="px-[16px] py-[25px]">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="font-inter font-semibold text-[18px]  text-center align-middle text-[#273445]">
                        Today&#39;s Prompt
                      </h2>
                      <span className="font-inter font-medium text-[13px] leading-[1.375rem]  text-[#626784]">
                        Mon, Jun 9
                      </span>
                    </div>
                    <span className="w-[68px] h-[18px] font-inter font-medium text-[12px] bg-[#EC866C] p-[10px] flex justify-center items-center text-white rounded-full">
                      Gratitude
                    </span>
                  </div>

                  <div className="mt-[23px]">
                    <h3 className="font-inter font-medium text-[16px]  align-middle text-[#273445] ">
                      {todayPrompt || "No prompt available for today"}
                    </h3>
                    <div className="relative mt-[19px]">
                      <textarea
                        value={journalText}
                        onChange={(e) => setJournalText(e.target.value)}
                        placeholder={
                          hasSubmittedToday
                            ? "You've already submitted your response for today"
                            : "Write your thoughts here..."
                        }
                        disabled={hasSubmittedToday}
                        className={`w-full h-[86px] p-4 border border-[#E7E9EF] bg-[#FAFAFF] rounded-lg resize-none focus:border-transparent ${
                          hasSubmittedToday
                            ? "opacity-50 cursor-not-allowed"
                            : ""
                        }`}
                      />
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center space-x-3 mt-[14px]">
                    <button className="flex items-center space-x-2 min-w-[128px] h-[31px] text-[12px]font-medium text-[#273445] border border-[#D9D9D9] rounded-[10px] bg-[#FAFAFF] opacity-100 hover:bg-gray-50 p-[11px]">
                      <span>
                        <svg
                          width="14"
                          height="14"
                          className="w-[14px] h-[14px]"
                          viewBox="0 0 14 14"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg">
                          <path
                            d="M7.00033 1.16668C5.47817 1.16621 4.01612 1.76073 2.92625 2.82335C1.83639 3.88596 1.20505 5.3325 1.16699 6.85418V11.6667C1.16699 11.9761 1.28991 12.2728 1.5087 12.4916C1.72749 12.7104 2.02424 12.8333 2.33366 12.8333H7.29199C8.83909 12.7947 10.3075 12.143 11.3741 11.0217C12.4407 9.90037 13.0182 8.40128 12.9795 6.85418C12.9408 5.30708 12.2891 3.83872 11.1678 2.7721C10.0465 1.70549 8.54742 1.128 7.00033 1.16668ZM7.26283 12.25H2.33366C2.17895 12.25 2.03058 12.1886 1.92118 12.0792C1.81178 11.9698 1.75033 11.8214 1.75033 11.6667V6.86585C1.77772 5.84512 2.10217 4.85453 2.68396 4.01539C3.26575 3.17624 4.07962 2.52497 5.02591 2.14133C5.97219 1.75768 7.00982 1.65831 8.01171 1.85539C9.01361 2.05246 9.93629 2.53743 10.6668 3.2509C11.3972 3.96438 11.9038 4.87538 12.1244 5.87236C12.3451 6.86934 12.2701 7.90902 11.9089 8.86407C11.5476 9.81913 10.9157 10.6481 10.0905 11.2495C9.2653 11.8509 8.28263 12.1986 7.26283 12.25Z"
                            fill="#273445"
                          />
                          <path
                            d="M5.775 4.17084C5.54294 4.17084 5.32038 4.26303 5.15628 4.42712C4.99219 4.59122 4.9 4.81378 4.9 5.04584C4.59983 5.12231 4.33368 5.29656 4.14355 5.54109C3.95342 5.78562 3.85013 6.08651 3.85 6.39626C3.85057 6.50964 3.86626 6.62244 3.89667 6.73168C3.64301 7.01483 3.50189 7.38111 3.5 7.76126C3.5012 8.1095 3.61777 8.44753 3.8315 8.72248C4.04523 8.99742 4.34406 9.19378 4.68125 9.28084C4.7864 9.47665 4.9513 9.6338 5.15194 9.72943C5.35258 9.82505 5.5785 9.85415 5.79682 9.81251C6.01514 9.77086 6.21448 9.66063 6.36583 9.49786C6.51718 9.3351 6.61265 9.12828 6.63833 8.90751V5.11584C6.63993 5.09156 6.63993 5.0672 6.63833 5.04293C6.63759 4.81337 6.54667 4.59331 6.38517 4.43017C6.22367 4.26704 6.00453 4.1739 5.775 4.17084ZM6.06667 8.76751V8.83751C6.05878 8.9386 6.01777 9.03426 5.95 9.10968C5.88222 9.1851 5.79147 9.23606 5.69179 9.25467C5.59212 9.27327 5.48909 9.25848 5.39867 9.21259C5.30825 9.16671 5.23549 9.09228 5.19167 9.00084L5.06917 8.77918L4.82417 8.71501C4.65987 8.67483 4.50881 8.5927 4.38577 8.47663C4.26273 8.36057 4.17193 8.21455 4.12225 8.05287C4.07257 7.89119 4.06571 7.71938 4.10235 7.55426C4.13898 7.38913 4.21786 7.23634 4.33125 7.11084L4.5325 6.88043L4.45958 6.58876C4.44154 6.52514 4.43174 6.45946 4.43042 6.39334C4.43063 6.21272 4.49094 6.0373 4.60183 5.89472C4.71272 5.75214 4.8679 5.65051 5.04292 5.60584L5.4775 5.49501V5.04293C5.47518 4.96557 5.50368 4.89046 5.55674 4.83412C5.6098 4.77778 5.68306 4.74483 5.76042 4.74251C5.83777 4.74019 5.91288 4.76869 5.96922 4.82175C6.02556 4.87481 6.05851 4.94807 6.06083 5.02543V5.06918L6.01708 5.70209H6.06667V8.76751ZM10.15 6.39043C10.1499 6.08067 10.0466 5.77979 9.85645 5.53526C9.66632 5.29072 9.40017 5.11647 9.1 5.04001C9.1 4.80794 9.00781 4.58538 8.84372 4.42129C8.67962 4.2572 8.45706 4.16501 8.225 4.16501C7.99294 4.16501 7.77038 4.2572 7.60628 4.42129C7.44219 4.58538 7.35 4.80794 7.35 5.04001C7.3484 5.06429 7.3484 5.08865 7.35 5.11293V8.90459C7.36645 9.13437 7.45843 9.35226 7.6116 9.52432C7.76478 9.69638 7.97056 9.81296 8.19689 9.8559C8.42322 9.89883 8.65739 9.86572 8.86294 9.76171C9.06849 9.6577 9.23387 9.48863 9.33333 9.28084C9.66781 9.19106 9.96337 8.99353 10.1743 8.71883C10.3852 8.44413 10.4997 8.10758 10.5 7.76126C10.4995 7.3791 10.3583 7.01049 10.1033 6.72584C10.1337 6.61661 10.1494 6.50381 10.15 6.39043ZM9.17292 8.72376L8.92792 8.78792L8.80542 9.00959C8.76159 9.10103 8.68883 9.17546 8.59841 9.22135C8.508 9.26723 8.40497 9.28202 8.30529 9.26342C8.20562 9.24481 8.11486 9.19385 8.04709 9.11843C7.97931 9.04301 7.9383 8.94735 7.93042 8.84626V5.70209H7.98875L7.93625 5.06918V5.02543C7.9374 4.98712 7.94608 4.94942 7.9618 4.91448C7.97752 4.87953 7.99997 4.84802 8.02786 4.82175C8.05576 4.79548 8.08856 4.77496 8.12438 4.76136C8.16021 4.74777 8.19836 4.74136 8.23667 4.74251C8.27497 4.74366 8.31267 4.75234 8.34762 4.76806C8.38256 4.78378 8.41407 4.80623 8.44034 4.83412C8.46661 4.86202 8.48713 4.89482 8.50073 4.93064C8.51433 4.96647 8.52073 5.00462 8.51958 5.04293V5.49209L8.95417 5.60292C9.12918 5.6476 9.28436 5.74923 9.39525 5.8918C9.50615 6.03438 9.56645 6.2098 9.56667 6.39043C9.56534 6.45654 9.55554 6.52222 9.5375 6.58584L9.46458 6.87751L9.66583 7.10793C9.77923 7.23343 9.8581 7.38622 9.89473 7.55134C9.93137 7.71647 9.92451 7.88828 9.87483 8.04996C9.82515 8.21164 9.73435 8.35765 9.61131 8.47372C9.48828 8.58978 9.33722 8.67192 9.17292 8.71209V8.72376Z"
                            fill="#273445"
                          />
                        </svg>
                      </span>
                      <span className="">Discuss with AI</span>
                    </button>
                    <button
                      onClick={handleSaveResponse}
                      disabled={
                        isAnalyzing || !journalText.trim() || hasSubmittedToday
                      }
                      className={`flex items-center space-x-2 min-w-[128px] h-[31px] text-[12px]font-medium text-[#FFFFFF] rounded-[10px] p-[11px] ${
                        hasSubmittedToday
                          ? "bg-gray-400 cursor-not-allowed"
                          : "bg-[#7591B0] opacity-100 hover:bg-gray-50"
                      }`}>
                      <span className="mr-[9px]">
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 12 12"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg">
                          <path
                            d="M11.5384 0.73249C11.4291 0.60999 11.2584 0.55749 11.0966 0.596865L10.9959 0.623115L0.684065 3.30936C0.49594 3.35749 0.36469 3.51936 0.35594 3.70749C0.34719 3.89999 0.46094 4.07499 0.640315 4.14061L5.56219 5.95624L6.69969 11.075C6.73906 11.2587 6.89656 11.3987 7.08906 11.4162H7.12406C7.30344 11.4162 7.46094 11.3112 7.53094 11.145L11.5734 1.28374L11.6128 1.18749C11.6741 1.03436 11.6434 0.859365 11.5384 0.73249ZM9.52156 1.90936L5.84656 5.12936L2.25469 3.80374L9.52156 1.90936ZM7.25094 9.52186L6.41969 5.78561L10.0991 2.56999L7.25094 9.52186Z"
                            fill="white"
                          />
                        </svg>
                      </span>
                      {hasSubmittedToday
                        ? "Already Submitted"
                        : isAnalyzing
                        ? "Analyzing..."
                        : "Save Response"}
                    </button>
                  </div>
                </div>
              </div>
              {/* Show AI Insights only if user has submitted today */}
              {dailyPromptReply && (
                <AiInsights
                  summary={getSummary()}
                  date={
                    dailyPromptReply?.created_at
                      ? formatFullDate(dailyPromptReply.created_at)
                      : "No date available"
                  }
                  toneLabel={getToneLabel()}
                  toneScore={getToneScore()}
                  trendCurrent={trendCurrent ?? undefined}
                  emotions={getEmotions()}
                  moodTags={getMoodTags()}
                />
              )}
            </div>
          )}
          {activeTab === "weekly" && <WeeklySummary />}
          {activeTab === "tracks" && <JournalingTracks />}
          {/* Add more tab content as needed */}
        </div>
        {/* Sidebar - AI Chat */}
        <div className="w-[100%] lg:w-[30%]">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 h-fit">
            <div className="p-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  <h3 className="font-medium text-gray-900">
                    Sprixle Companion
                  </h3>
                </div>
                <button className="text-xs text-blue-600 hover:text-blue-700 font-medium">
                  New Chat
                </button>
              </div>
            </div>

            {/* Chat Messages */}
            <div className="p-4 space-y-4 max-h-96 overflow-y-auto">
              <div className="space-y-3">
                <div className="flex items-start space-x-2">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-xs">🤖</span>
                  </div>
                  <div>
                    <p className="text-sm text-gray-800">
                      Is there a challenge you want to unpack today?
                    </p>
                    <span className="text-xs text-gray-500">11:47</span>
                  </div>
                </div>

                <div className="flex items-start space-x-2 justify-end">
                  <div>
                    <div className="bg-green-100 p-2 rounded-lg max-w-xs">
                      <p className="text-sm text-gray-800">
                        I keep procrastinating on a big project.
                      </p>
                    </div>
                    <div className="flex items-center justify-end space-x-1 mt-1">
                      <span className="text-xs text-gray-500">✓✓</span>
                      <Image
                        src="/images/default-avatar.png"
                        alt="User"
                        width={16}
                        height={16}
                        className="w-4 h-4 rounded-full"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-start space-x-2">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-xs">🤖</span>
                  </div>
                  <div>
                    <p className="text-sm text-gray-800">
                      Let&#39;s explore what&#39;s holding you back and
                      brainstorm your next step together.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-2">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-xs">🤖</span>
                  </div>
                  <div>
                    <p className="text-sm text-gray-800">
                      I&#39;m here to help you reflect on your thoughts and
                      feelings. What would you like to explore today?
                    </p>
                    <span className="text-xs text-gray-500">2:24</span>
                    <div className="flex items-center space-x-1 mt-1">
                      <span className="text-xs text-gray-500">✓</span>
                      <Image
                        src="/images/ai-avatar.png"
                        alt="AI"
                        width={16}
                        height={16}
                        className="w-4 h-4 rounded-full"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-start space-x-2">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-xs">🤖</span>
                  </div>
                  <div>
                    <p className="text-sm text-gray-800">
                      I&#39;m sorry to hear you&#39;re feeling overwhelmed.
                      Sleep disruptions can definitely make everything harder to
                      manage. Could you tell me more about what&#39;s happening
                      at work that&#39;s causing this stress?
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Chat Input */}
            <div className="p-4 border-t border-gray-200">
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  placeholder="Type your message..."
                  className="flex-1 px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button className="p-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700">
                  <svg
                    className="w-4 h-4"
                    fill="currentColor"
                    viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardContent;
