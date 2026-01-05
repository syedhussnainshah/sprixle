"use client";

import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";
import { createClient } from "@/utils/supabase/client";
import { calculateStreak, StreakData } from "@/utils/streakCalculation";
import { useSpeechToText } from "@/hooks/useSpeechToText";
import SprixleCompanion from "../SprixleCompanion";
import { useUserTimeZone } from "@/hooks/useUserTimeZone";
import { countWords, formatDisplayDate, getUTCTimeZone } from "@/utils/helper";
import dayjs from "dayjs";
import PromptButtons from "./PromptButtons";
import MoodCheckinFlow from "./MoodCheckinFlow";
import ReflectionScreen from "./ReflectionScreen";
import { useToast } from "@/components/ui";
import {
  DailyJournalRow,
  MoodCheckin,
  ReflectionData,
  ScreenType,
} from "@/types/dashboard";
import DailyJournalingScreen from "./DailyJournaling";
import { useAuth } from "@/contexts/AuthContext";

// Constants
const CHAT_SESSION_DURATION = 15 * 60; // 15 minutes in seconds
const MIN_WORD_COUNT = 25;

// Centralized data fetching interface
interface ReflectionDataState {
  todayPromptRow: DailyJournalRow | null;
  existingResponse: DailyJournalRow | null;
  existingMoodCheckin: MoodCheckin | null;
  streakData: StreakData;
  lastFetched: number;
}

const ReflectTab: React.FC<{ showScreens?: ScreenType }> = ({
  showScreens: showScreensProp,
}) => {
  // Hooks
  const { latestTranscript, isRecording, startRecording, stopRecording } =
    useSpeechToText("en-US");
  const { getUserTimeZone, timezone } = useUserTimeZone("YYYY-MM-DDTHH:mm:ssZ");
  const { user, intakeForm } = useAuth();
  const { showToast } = useToast();
  const supabase = useMemo(() => createClient(), []);

  // State - Consolidated data state
  const [dataState, setDataState] = useState<ReflectionDataState>({
    todayPromptRow: null,
    existingResponse: null,
    existingMoodCheckin: null,
    streakData: { currentStreak: 0, longestStreak: 0 },
    lastFetched: 0,
  });

  // UI State
  const [journalText, setJournalText] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [writingStartTime, setWritingStartTime] = useState<number | null>(null);
  const [showScreens, setShowScreens] = useState<ScreenType>(
    showScreensProp ?? "daily-journaling"
  );
  const [promptLoading, setPromptLoading] = useState(false);
  const [chatSessionActive, setChatSessionActive] = useState(false);
  const [chatTimeRemaining, setChatTimeRemaining] = useState(0);
  const [currentReflectionData, setCurrentReflectionData] =
    useState<ReflectionData | null>(null);

  // Refs
  const hasInitializedFlow = useRef(false);
  const isManualNavigation = useRef(false);
  const fetchingRef = useRef(false); // Prevent concurrent fetches

  // Derived state from consolidated data
  const { todayPromptRow, existingResponse, existingMoodCheckin } = dataState;
  const todayPromptText = todayPromptRow?.prompt || "";

  // Derived state
  const hasRespondedToday = useMemo(
    () => !!existingResponse,
    [existingResponse]
  );

  const hasPreMoodCheckin = useMemo(() => {
    return !!(
      existingMoodCheckin?.pre_energy &&
      existingMoodCheckin?.pre_somatic?.length > 0
    );
  }, [existingMoodCheckin]);

  const hasCompletedMoodCheckin = useMemo(() => {
    return !!(
      existingMoodCheckin?.post_energy &&
      (existingMoodCheckin?.post_somatic?.length ?? 0) > 0
    );
  }, [existingMoodCheckin]);

  const isReflectionComplete = useMemo(
    () => hasRespondedToday && hasCompletedMoodCheckin,
    [hasRespondedToday, hasCompletedMoodCheckin]
  );

  const currentDisplayDate = useMemo(() => {
    return formatDisplayDate(timezone || undefined);
  }, [timezone]);

  const currentWordCount = useMemo(() => {
    return countWords(journalText);
  }, [journalText]);

  const currentLocalTime = useMemo(() => {
    return getUserTimeZone ? getUserTimeZone : null;
  }, [getUserTimeZone]);

  const effectiveJournalDate = useMemo(() => {
    if (!timezone || !currentLocalTime)
      return dayjs().utc().format("YYYY-MM-DD");

    const nowLocal = dayjs(currentLocalTime).tz(timezone);
    const sevenAM = nowLocal.startOf("day").add(7, "hour");
    const effectiveDate = nowLocal.isBefore(sevenAM)
      ? nowLocal.subtract(1, "day")
      : nowLocal;

    return effectiveDate.format("YYYY-MM-DD");
  }, [timezone, currentLocalTime]);

  // Memoized callbacks
  const showReflectionScreen = useCallback(() => {
    if (existingResponse && existingMoodCheckin) {
      const reflectionData: ReflectionData = {
        id: existingResponse.id,
        beforeMood: existingMoodCheckin.pre_energy,
        afterMood:
          existingMoodCheckin.post_energy || existingMoodCheckin.pre_energy,
        journalEntry: existingResponse.prompt || journalText,
        aiInsights: existingResponse.ai_insights || "",
        summary: existingResponse.summary || "",
        wordCount: countWords(existingResponse.prompt || journalText),
        writingDuration: existingResponse.writing_duration || undefined,
        created_at: existingResponse.created_at || new Date().toISOString(),
      };

      setCurrentReflectionData(reflectionData);
      setShowScreens("reflection-view");
      console.log("Reflection View===>");
    }
  }, [existingResponse, existingMoodCheckin, journalText]);

  // OPTIMIZED: Single function to fetch all required data
  const fetchAllReflectionData = useCallback(
    async (force = false) => {
      if (!user?.id || !timezone) return;

      // Prevent concurrent fetches and unnecessary refetches
      const now = Date.now();
      const CACHE_DURATION = 30 * 1000; // 30 seconds cache

      if (
        fetchingRef.current ||
        (!force && now - dataState.lastFetched < CACHE_DURATION)
      ) {
        return;
      }

      fetchingRef.current = true;
      setIsLoading(true);

      try {
        const localStart = dayjs
          .tz(`${effectiveJournalDate} 07:00:00`, timezone)
          .utc();
        const localEnd = localStart.add(1, "day");

        // Single batch query to fetch all data in parallel
        const [
          aiPromptResult,
          userResponseResult,
          moodCheckinResult,
          streakDataResult,
        ] = await Promise.allSettled([
          // Fetch AI prompt
          supabase
            .from("daily_journaling")
            .select("*")
            .eq("user_id", user.id)
            .eq("type", "AI")
            .is("parent_id", null)
            .gte("created_at", localStart.toISOString())
            .lt("created_at", localEnd.toISOString())
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle(),

          // Fetch user response (will be filtered by parent_id after AI prompt is known)
          supabase
            .from("daily_journaling")
            .select("*")
            .eq("user_id", user.id)
            .eq("type", "USER")
            .eq("entry_tag", "DAILY_PROMPT")
            .gte("created_at", localStart.toISOString())
            .lt("created_at", localEnd.toISOString())
            .order("created_at", { ascending: false })
            .limit(1),

          // Fetch mood check-in (will be filtered by journal_id after AI prompt is known)
          supabase
            .from("mood_checkins")
            .select("*")
            .eq("user_id", user.id)
            .gte("created_at", localStart.toISOString())
            .lt("created_at", localEnd.toISOString())
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle(),

          // Fetch streak data
          supabase
            .from("daily_journaling")
            .select("created_at")
            .eq("user_id", user.id)
            .eq("type", "USER")
            .eq("entry_tag", "DAILY_PROMPT")
            .order("created_at", { ascending: true }),
        ]);

        // Process results
        const aiPromptData =
          aiPromptResult.status === "fulfilled"
            ? aiPromptResult.value.data
            : null;
        const userResponseData =
          userResponseResult.status === "fulfilled"
            ? userResponseResult.value.data
            : null;
        const moodCheckinData =
          moodCheckinResult.status === "fulfilled"
            ? moodCheckinResult.value.data
            : null;
        const streakRawData =
          streakDataResult.status === "fulfilled"
            ? streakDataResult.value.data
            : null;

        // Filter user response by parent_id if AI prompt exists
        let filteredUserResponse = null;
        if (aiPromptData && userResponseData && userResponseData.length > 0) {
          filteredUserResponse =
            userResponseData.find(
              (response) => response.parent_id === aiPromptData.id
            ) || null;
        }

        // Filter mood check-in by journal_id if AI prompt exists
        let filteredMoodCheckin = null;
        if (aiPromptData && moodCheckinData) {
          if (moodCheckinData.journal_id === aiPromptData.id) {
            filteredMoodCheckin = moodCheckinData;
          }
        }

        // Calculate streak
        const responseDates = streakRawData?.map((r) => r.created_at) || [];
        const calculatedStreak = calculateStreak(responseDates);

        // Update state with all data at once
        setDataState({
          todayPromptRow: aiPromptData,
          existingResponse: filteredUserResponse,
          existingMoodCheckin: filteredMoodCheckin,
          streakData: calculatedStreak,
          lastFetched: now,
        });

        // Update journal text if user response exists
        if (filteredUserResponse?.prompt) {
          setJournalText(filteredUserResponse.prompt);
        }

        console.log("Fetched all reflection data:", {
          aiPrompt: !!aiPromptData,
          userResponse: !!filteredUserResponse,
          moodCheckin: !!filteredMoodCheckin,
          streak: calculatedStreak,
        });
      } catch (error) {
        console.error("Error fetching reflection data:", error);
      } finally {
        setIsLoading(false);
        fetchingRef.current = false;
      }
    },
    [user?.id, timezone, effectiveJournalDate, supabase, dataState.lastFetched]
  );

  // OPTIMIZED: Update specific parts of data state without full refetch
  const updateDataState = useCallback(
    (updates: Partial<ReflectionDataState>) => {
      setDataState((prev) => ({
        ...prev,
        ...updates,
        lastFetched: Date.now(),
      }));
    },
    []
  );

  // OPTIMIZED: Refresh only streak data after journal submission
  const refreshStreakData = useCallback(async () => {
    if (!user?.id) return;

    try {
      const { data: userResponses, error } = await supabase
        .from("daily_journaling")
        .select("created_at")
        .eq("user_id", user.id)
        .eq("type", "USER")
        .eq("entry_tag", "DAILY_PROMPT")
        .order("created_at", { ascending: true });

      if (!error) {
        const responseDates = userResponses?.map((r) => r.created_at) || [];
        const calculatedStreak = calculateStreak(responseDates);
        updateDataState({ streakData: calculatedStreak });
      }
    } catch (error) {
      console.error("Error refreshing streak data:", error);
    }
  }, [user?.id, supabase, updateDataState]);

  const updateChatSession = useCallback(async () => {
    const dailyJournalingId = todayPromptRow?.id;
    const userId = user?.id;

    if (!dailyJournalingId || !userId) return;

    try {
      // Fetch existing journaling entry
      const { data: entry, error } = await supabase
        .from("daily_journaling")
        .select("chat_started_at, chat_ended_at")
        .eq("id", dailyJournalingId)
        .single();

      if (error) {
        console.error("Error fetching journaling entry:", error.message);
        showToast({
          type: "error",
          title: "Error",
          message: "Could not fetch journaling entry. Please try again.",
        });
        return;
      }

      // If a session already started
      if (entry?.chat_started_at) {
        const startedAt = dayjs(entry.chat_started_at);
        const diffInMinutes = dayjs().diff(startedAt, "minute");
        const diffInSeconds = dayjs().diff(startedAt, "second");

        if (diffInMinutes < 15) {
          // Session still active
          setChatTimeRemaining(CHAT_SESSION_DURATION - diffInSeconds);
        } else {
          // Session expired → start fresh
          setChatTimeRemaining(CHAT_SESSION_DURATION);
        }

        setChatSessionActive(true);
        setShowScreens("companion-chat");
        return;
      }

      // Start a new session if none exists
      if (!entry?.chat_started_at && !entry?.chat_ended_at) {
        const { error: updateError } = await supabase
          .from("daily_journaling")
          .update({ chat_started_at: new Date().toISOString() })
          .eq("id", dailyJournalingId);

        if (updateError) {
          console.error(
            "Error updating journaling entry:",
            updateError.message
          );
          showToast({
            type: "error",
            title: "Error",
            message:
              "Could not start a new journaling session. Please try again.",
          });
          return;
        }

        setChatTimeRemaining(CHAT_SESSION_DURATION);
        setChatSessionActive(true);
        setShowScreens("companion-chat");
      }
    } catch (err) {
      console.error("Unexpected error:", err);
      showToast({
        type: "error",
        title: "Error",
        message: "Something went wrong. Please try again later.",
      });
    }
  }, [todayPromptRow?.id, user?.id, supabase, showToast]);

  const endChatSession = useCallback(async () => {
    const dailyJournalingId = todayPromptRow?.id;
    const userId = user?.id;

    if (!dailyJournalingId || !userId) return;

    const { data: existingRow, error: fetchError } = await supabase
      .from("daily_journaling")
      .select("chat_started_at")
      .eq("id", dailyJournalingId)
      .single();

    if (fetchError) {
      console.error("Error fetching daily journaling row:", fetchError);
      return;
    }

    const chatEndedAt = new Date();
    let chatDuration: number | null = null;

    if (existingRow?.chat_started_at) {
      const chatStartedAt = new Date(existingRow.chat_started_at);
      // duration in seconds
      chatDuration = Math.floor(
        (chatEndedAt.getTime() - chatStartedAt.getTime()) / 1000
      );
    }

    const { data, error } = await supabase
      .from("daily_journaling")
      .update({
        chat_ended_at: chatEndedAt.toISOString(),
        chat_duration: chatDuration,
      })
      .eq("id", dailyJournalingId)
      .select()
      .single();

    if (error) {
      console.error("Error updating chat end:", error);
    } else {
      console.log("Chat ended and duration updated:", data);
    }

    await fetchAllReflectionData(true);
    setChatSessionActive(false);
    setChatTimeRemaining(0);
    setShowScreens("reflection-view");
    console.log("Chat session ended, returning to journaling screen.");
  }, [todayPromptRow?.id, user?.id, supabase, fetchAllReflectionData]);

  const initializeFlow = useCallback(() => {
    if (isLoading || hasInitializedFlow.current || isManualNavigation.current)
      return;

    if (isReflectionComplete) {
      console.log("CAll From This 1");
      showReflectionScreen();
      hasInitializedFlow.current = true;
      return;
    }

    // Priority 2: If user has responded but hasn't completed post-mood check-in
    if (hasRespondedToday && !hasCompletedMoodCheckin) {
      setShowScreens("post-mood");
      hasInitializedFlow.current = true;
      return;
    }

    // Priority 3: If user has response and completed mood check-ins but something is wrong
    if (hasRespondedToday && hasCompletedMoodCheckin) {
      setShowScreens("daily-journaling");
      hasInitializedFlow.current = true;
      return;
    }

    // Priority 4: If user has pre-mood check-in but no response yet
    if (hasPreMoodCheckin && !hasRespondedToday) {
      setShowScreens("daily-journaling");
      hasInitializedFlow.current = true;
      return;
    }

    // Priority 5: If no prompt exists, can't proceed
    if (!todayPromptRow || !todayPromptText) {
      setShowScreens("prompt-buttons");
      hasInitializedFlow.current = true;
      return;
    }

    // Priority 6: Fresh start - show prompt buttons to begin flow
    setShowScreens("prompt-buttons");
    hasInitializedFlow.current = true;
  }, [
    isLoading,
    isReflectionComplete,
    hasRespondedToday,
    hasPreMoodCheckin,
    hasCompletedMoodCheckin,
    showReflectionScreen,
    todayPromptRow,
    todayPromptText,
  ]);

  const handleJournalTextChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const val = e.target.value;
      if (writingStartTime === null && val.trim().length > 0) {
        setWritingStartTime(Date.now());
      }
      setJournalText(val);
    },
    [writingStartTime]
  );

  const goToMoodCheckoutScreen = useCallback(() => {
    if (currentWordCount < MIN_WORD_COUNT) {
      showToast({
        type: "error",
        title: "Too Short",
        message: `Please write at least ${MIN_WORD_COUNT} words before proceeding.`,
      });
      return;
    }
    setShowScreens("post-mood");
  }, [showToast, currentWordCount]);

  const handleStartReflection = useCallback(async () => {
    if (!journalText.trim() || !todayPromptRow || hasRespondedToday) return;

    setIsLoading(true);
    try {
      const endTime = Date.now();
      const writingDuration = writingStartTime
        ? Math.max(0, Math.round((endTime - writingStartTime) / 60000))
        : 0;

      const res = await fetch("/api/analyze-journal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: journalText,
          selected_tone: todayPromptRow?.selected_tone ?? null,
          selected_reflection: todayPromptRow?.selected_reflection ?? null,
          selected_track: todayPromptRow?.selected_track ?? null,
          response_depth: intakeForm?.response_depth ?? "Short",
          avoid: todayPromptRow?.avoid ?? null,
          intent: todayPromptRow?.selected_intent ?? null,
        }),
      });
      const analysis = await res.json();

      const { data: inserted, error: insertErr } = await supabase
        .from("daily_journaling")
        .insert({
          user_id: todayPromptRow.user_id,
          parent_id: todayPromptRow.id,
          selected_tone: todayPromptRow?.selected_tone ?? null,
          selected_reflection: todayPromptRow?.selected_reflection ?? null,
          selected_track: todayPromptRow?.selected_track ?? null,
          prompt: journalText,
          type: "USER",
          ai_insights: JSON.stringify(analysis),
          entry_tag: "DAILY_PROMPT",
          summary: analysis?.summary ?? null,
          tokens_used: analysis?.tokens_used ?? 0,
          writing_duration: writingDuration,
          selected_intent: todayPromptRow?.selected_intent ?? null,
          created_at: getUTCTimeZone(timezone!),
        })
        .select()
        .single<DailyJournalRow>();

      if (insertErr) {
        console.error("Error saving journal:", insertErr);
      } else {
        updateDataState({ existingResponse: inserted });
        setWritingStartTime(null);
        refreshStreakData();

        if (!hasCompletedMoodCheckin) {
          setShowScreens("post-mood");
        } else {
          console.log("CAll From This 2");
          showReflectionScreen();
        }
      }
    } catch (error) {
      console.error("Error analyzing/saving journal:", error);
    } finally {
      setIsLoading(false);
    }
  }, [
    journalText,
    supabase,
    todayPromptRow,
    hasRespondedToday,
    refreshStreakData,
    writingStartTime,
    timezone,
    hasCompletedMoodCheckin,
    intakeForm?.response_depth,
    showReflectionScreen,
    updateDataState,
  ]);

  const handleRegeneratePrompt = useCallback(async () => {
    try {
      const res = await fetch("/api/daily-journaling-prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user?.id }),
      });
      const data = await res.json();

      if (data.journalingPrompt) {
        await fetchAllReflectionData(true);
      }
    } catch (err) {
      console.error("Error regenerating prompt:", err);
    }
  }, [user?.id, fetchAllReflectionData]);

  const handlePromptButtonSelect = useCallback(
    async (action: "accept" | "swap" | "skip" | "blank") => {
      isManualNavigation.current = true;
      setPromptLoading(true);

      try {
        switch (action) {
          case "accept":
            // If there's no prompt, create a blank entry in DB first
            if (!todayPromptRow || !todayPromptText) {
              try {
                const createdAtUtc = getUTCTimeZone(timezone!);
                const { data: newPromptRow, error: insertError } =
                  await supabase
                    .from("daily_journaling")
                    .insert({
                      user_id: user?.id,
                      prompt: null, // Blank entry - no prompt
                      type: "AI",
                      entry_tag: "DAILY_PROMPT",
                      created_at: createdAtUtc,
                    })
                    .select()
                    .single();

                if (insertError) {
                  console.error("Error creating blank entry:", insertError);
                  showToast({
                    type: "error",
                    title: "Error",
                    message: "Failed to create entry. Please try again.",
                  });
                  return;
                }

                // Update state with the new prompt row
                updateDataState({ todayPromptRow: newPromptRow });
              } catch (error) {
                console.error("Error in accept action:", error);
                showToast({
                  type: "error",
                  title: "Error",
                  message: "An unexpected error occurred.",
                });
                return;
              }
            }

            // Navigate to pre-mood or daily journaling
            if (hasPreMoodCheckin) {
              setShowScreens("daily-journaling");
            } else {
              setShowScreens("pre-mood");
            }
            break;

          case "swap":
            await handleRegeneratePrompt();
            setShowScreens("prompt-buttons");
            break;

          case "skip":
            // Create blank entry for skip as well
            if (!todayPromptRow) {
              try {
                const createdAtUtc = getUTCTimeZone(timezone!);
                const { data: newPromptRow, error: insertError } =
                  await supabase
                    .from("daily_journaling")
                    .insert({
                      user_id: user?.id,
                      prompt: null,
                      type: "AI",
                      entry_tag: "DAILY_PROMPT",
                      created_at: createdAtUtc,
                    })
                    .select()
                    .single();

                if (insertError) {
                  console.error("Error creating blank entry:", insertError);
                  return;
                }

                updateDataState({ todayPromptRow: newPromptRow });
              } catch (error) {
                console.error("Error in skip action:", error);
              }
            }

            setShowScreens("daily-journaling");
            break;

          case "blank":
            setJournalText("");

            if (todayPromptRow?.id) {
              try {
                const { error } = await supabase
                  .from("daily_journaling")
                  .update({ prompt: null })
                  .eq("id", todayPromptRow.id)
                  .eq("user_id", user?.id);

                if (error) {
                  console.error("Error updating prompt to null:", error);
                } else {
                  updateDataState({
                    todayPromptRow: { ...todayPromptRow, prompt: null },
                  });
                }
              } catch (error) {
                console.error("Error in blank action:", error);
              }
            } else {
              // Create new blank entry
              try {
                const createdAtUtc = getUTCTimeZone(timezone!);
                const { data: newPromptRow, error: insertError } =
                  await supabase
                    .from("daily_journaling")
                    .insert({
                      user_id: user?.id,
                      prompt: null,
                      type: "AI",
                      entry_tag: "DAILY_PROMPT",
                      created_at: createdAtUtc,
                    })
                    .select()
                    .single();

                if (insertError) {
                  console.error("Error creating blank entry:", insertError);
                  return;
                }

                updateDataState({ todayPromptRow: newPromptRow });
              } catch (error) {
                console.error("Error in blank action:", error);
              }
            }

            if (hasPreMoodCheckin) {
              setShowScreens("daily-journaling");
            } else {
              setShowScreens("pre-mood");
            }
            break;
        }
      } finally {
        setPromptLoading(false);
        setTimeout(() => {
          isManualNavigation.current = false;
        }, 500);
      }
    },
    [
      hasPreMoodCheckin,
      handleRegeneratePrompt,
      todayPromptRow,
      todayPromptText,
      supabase,
      user?.id,
      timezone,
      updateDataState,
      showToast,
    ]
  );

  const handleMoodCheckinComplete = useCallback(
    (checkin: MoodCheckin) => {
      console.log("Enter In First Time 1", checkin);
      isManualNavigation.current = true;
      updateDataState({ existingMoodCheckin: checkin });

      if (checkin.pre_energy && !checkin.post_energy) {
        setJournalText("");
        setShowScreens("daily-journaling");
      } else if (checkin.post_energy) {
        handleStartReflection();
        console.log("CAll From This 3");
        showReflectionScreen();
      }

      // Reset manual navigation flag
      setTimeout(() => {
        isManualNavigation.current = false;
      }, 1000);
    },
    [showReflectionScreen, handleStartReflection, updateDataState]
  );

  const handleGeneratePromptAsNeeded = useCallback(async () => {
    setIsLoading(true);
    await handleRegeneratePrompt();
  }, [handleRegeneratePrompt]);

  const inputsDisabled = useMemo(
    () =>
      isLoading ||
      !todayPromptRow ||
      (!hasPreMoodCheckin && showScreens === "daily-journaling"),
    [isLoading, todayPromptRow, hasPreMoodCheckin, showScreens]
  );

  // Effects
  useEffect(() => {
    if (user?.id && timezone) {
      fetchAllReflectionData();
    }
  }, [user?.id, timezone, effectiveJournalDate, fetchAllReflectionData]);

  // Reset initialization flag when data changes significantly
  useEffect(() => {
    if (!isLoading && user?.id) {
      hasInitializedFlow.current = false;
    }
  }, [user?.id, isLoading]);

  // useEffect(() => {
  //   const pollInterval = setInterval(() => {
  //     fetchPromptAndResponse();
  //     fetchTodayMoodCheckin();
  //     fetchStreakData();
  //   }, []);

  //   return () => clearInterval(pollInterval);
  // }, [fetchPromptAndResponse, fetchTodayMoodCheckin, fetchStreakData]);

  useEffect(() => {
    let timer: NodeJS.Timeout;

    if (chatSessionActive && chatTimeRemaining > 0) {
      timer = setInterval(() => {
        setChatTimeRemaining((prev) => {
          const newTime = prev - 1;

          if (newTime <= 0) {
            setChatSessionActive(false);
            endChatSession();
            return 0;
          }

          return newTime;
        });
      }, 1000);
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [chatSessionActive, chatTimeRemaining, endChatSession]);

  // 🔑 Whenever transcript updates, merge it into journalText
  useEffect(() => {
    if (latestTranscript) {
      setJournalText((prev) => (prev + " " + latestTranscript).trim());
    }
  }, [latestTranscript]);

  useEffect(() => {
    initializeFlow();
  }, [initializeFlow, showScreens]);

  // Add loading state check
  if (isLoading || !user) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <span className="text-gray-600">Loading your reflection...</span>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Add debug info in development */}
      {process.env.NODE_ENV === "development" && (
        <div className="fixed top-0 right-0 bg-black text-white p-2 text-xs z-50 max-w-xs hidden">
          <div>Screen: {showScreens}</div>
          <div>Manual Nav: {isManualNavigation.current.toString()}</div>
          <div>Initialized: {hasInitializedFlow.current.toString()}</div>
          <div>Loading: {isLoading.toString()}</div>
          <div>Has Pre-Mood: {hasPreMoodCheckin.toString()}</div>
          <div>Has Response: {hasRespondedToday.toString()}</div>
          <div>Has Post-Mood: {hasCompletedMoodCheckin.toString()}</div>
          <div>Is Complete: {isReflectionComplete.toString()}</div>
        </div>
      )}

      {showScreens === "daily-journaling" && (
        <DailyJournalingScreen
          promptText={todayPromptText}
          journalText={journalText}
          hasRespondedToday={hasRespondedToday}
          existingResponse={existingResponse}
          onJournalTextChange={handleJournalTextChange}
          isRecording={isRecording}
          onStartRecording={startRecording}
          onStopRecording={stopRecording}
          currentWordCount={currentWordCount}
          onProceed={goToMoodCheckoutScreen}
          isLoading={isLoading}
          inputsDisabled={inputsDisabled}
          currentDisplayDate={currentDisplayDate}
          isReflectionComplete={isReflectionComplete}
          showReflectionScreen={showReflectionScreen}
        />
      )}

      {showScreens === "companion-chat" && (
        <div className="mt-8">
          <SprixleCompanion
            userId={user?.id ?? ""}
            aiPrompt={todayPromptRow?.prompt || ""}
            journalEntry={currentReflectionData?.journalEntry || journalText}
            aiInsights={currentReflectionData?.aiInsights ?? ""}
            sessionActive={chatSessionActive}
            timeRemaining={chatTimeRemaining}
            dailyJournalingRow={todayPromptRow}
            intakeFormData={intakeForm ?? undefined}
            onEndChat={endChatSession}
            onBackScreen={() => {
              console.log("Back to reflection view");
              setShowScreens("reflection-view");
            }}
          />
        </div>
      )}

      {showScreens === "reflection-view" && currentReflectionData && (
        <ReflectionScreen
          reflectionData={currentReflectionData}
          clientIntakeData={intakeForm ?? undefined}
          handleGeneratePromptAsNeeded={handleGeneratePromptAsNeeded}
          onBack={() => {
            setShowScreens("daily-journaling");
          }}
          onStartCompanionChat={updateChatSession}
          className="mt-8"
        />
      )}

      {showScreens === "prompt-buttons" && (
        <PromptButtons
          todayPrompt={todayPromptText}
          onSelect={handlePromptButtonSelect}
          loading={promptLoading}
        />
      )}

      {showScreens === "pre-mood" && (
        <MoodCheckinFlow
          journalId={todayPromptRow?.id ?? ""}
          step="pre"
          existingCheckin={existingMoodCheckin}
          onComplete={handleMoodCheckinComplete}
        />
      )}

      {showScreens === "post-mood" && (
        <MoodCheckinFlow
          journalId={todayPromptRow?.id ?? ""}
          step="post"
          existingCheckin={existingMoodCheckin}
          onComplete={handleMoodCheckinComplete}
        />
      )}
    </>
  );
};

export default ReflectTab;
