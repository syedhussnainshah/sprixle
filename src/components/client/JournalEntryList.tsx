"use client";
import React, { useState, useEffect, useMemo } from "react";
import { createClient } from "@/utils/supabase/client";
import { useUserTimeZone } from "@/hooks/useUserTimeZone";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import { useAuth } from "@/contexts/AuthContext";
import { FilterOptions } from "@/components/ui/FilterModal";


dayjs.extend(utc);
dayjs.extend(timezone);

// Helper function to check if entry can be edited (within 24 hours)
const canEditEntry = (createdAt: string, userTimezone?: string): boolean => {
  return false;
  try {
    // Validate input
    if (!createdAt) {
      console.warn("canEditEntry: No createdAt provided");
      return false;
    }

    // Convert entry creation time to user's timezone
    const entryDate = userTimezone
      ? dayjs(createdAt).tz(userTimezone)
      : dayjs(createdAt);

    // Get current time in user's timezone
    const now = userTimezone ? dayjs().tz(userTimezone) : dayjs();

    // Validate dates
    if (!entryDate.isValid() || !now.isValid()) {
      console.warn("canEditEntry: Invalid dates", { createdAt, userTimezone });
      return false;
    }

    // Calculate difference in hours
    const hoursSinceCreation = now.diff(entryDate, "hour");

    // Debug logging
    // console.log("📝 Edit Check:", {
    //   entryCreated: entryDate.format("YYYY-MM-DD HH:mm:ss z"),
    //   currentTime: now.format("YYYY-MM-DD HH:mm:ss z"),
    //   hoursSince: hoursSinceCreation,
    //   isEditable: hoursSinceCreation < 24,
    //   timezone: userTimezone || "local",
    // });

    // Return true if less than 24 hours have passed
    return hoursSinceCreation >= 0 && hoursSinceCreation < 24;
  } catch (error) {
    console.error("canEditEntry error:", error);
    return false;
  }
};

// Types
export interface JournalEntry {
  id: string;
  title: string;
  date: string;
  time: string;
  preview: string;
  mood?: string;
  quality?: number;
  tags: string[];
  tone?: string;
  score?: number;
  wordCount?: number;
  created_at: string;
  prompt?: string;
  response: string;
  isFlagged: boolean;
  ai_insights?: Record<string, unknown>;
  privateNotesCount?: number;
  entry_content?: string;
}

interface DateRangeQuery {
  startDate: string;
  endDate: string;
}

interface JournalEntryListProps {
  userId?: string;
  limit?: number;
  searchQuery?: string;
  dateRange?: DateRangeQuery | null;
  onEntryClick?: (entry: JournalEntry) => void;
  onEntryEdit?: (entry: JournalEntry) => void;
  customFilter?: (entry: JournalEntry) => boolean; // Add this prop
  dateSortFilters?: FilterOptions["date"]; // Add this
  className?: string;
}

const getToneBgColor = (mood: string): string => {
  const moodLower = mood.toLowerCase();
  if (moodLower.includes("positive")) {
    return "bg-[#1DAC57] text-white";
  }
  if (moodLower.includes("negative")) {
    return "bg-red-500 text-white";
  }
  if (moodLower.includes("heavy") || moodLower.includes("sad") || moodLower.includes("anxious")) {
    return "bg-red-500 text-white";
  }
  return "bg-[#A4A4A4] text-white";
};

const formatRelativeDate = (dateString: string, tz?: string): string => {
  // console.log("formatRelativeDate called with:", dateString, tz);

  const date = tz ? dayjs.utc(dateString).tz(tz) : dayjs.utc(dateString);
  const now = tz ? dayjs().utc().tz(tz) : dayjs.utc(); // 🔥 always UTC if no tz

  const diffDays = now.startOf("day").diff(date.startOf("day"), "day");
  const timePart = date.format("hh:mm A");

  // console.log("=======================>", date, now, diffDays, timePart);

  if (diffDays === 0) return `Today at ${timePart}`;
  if (diffDays === 1) return `Yesterday at ${timePart}`;
  if (diffDays <= 7) return `${diffDays} days ago at ${timePart}`;

  return date.format("MMM D, YYYY hh:mm A");
};

const formatTime = (dateString: string, timezone?: string): string => {
  const date = timezone ? dayjs(dateString).tz(timezone) : dayjs(dateString);
  return date.format("h:mm A");
};

const JournalEntryCard: React.FC<{
  entry: JournalEntry;
  onClick: () => void;
  timezone?: string;
  onEdit?: (entry: JournalEntry) => void;
}> = ({ entry, onClick, timezone, onEdit }) => {
  const isEditable = canEditEntry(entry.created_at, timezone);
  const [showTooltip, setShowTooltip] = useState(false);

  // Calculate remaining hours for tooltip (timezone-aware)
  const getRemainingHours = () => {
    try {
      const entryDate = timezone
        ? dayjs(entry.created_at).tz(timezone)
        : dayjs(entry.created_at);
      const now = timezone ? dayjs().tz(timezone) : dayjs();

      if (!entryDate.isValid() || !now.isValid()) {
        return 0;
      }

      const hoursSinceCreation = now.diff(entryDate, "hour");
      return Math.max(0, 24 - hoursSinceCreation);
    } catch (error) {
      console.error("getRemainingHours error:", error);
      return 0;
    }
  };

  return (
    <div
      className="bg-white p-6  border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
      onClick={onClick}>
      <div className="flex items-start justify-between flex-wrap md:flex-nowrap ">
        <div className="flex items-start gap-3 flex-1">
          {/* {getEntryIcon(entry.mood)} */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2 flex-wrap md:flex-nowrap">
              <svg
                width="26"
                height="26"
                viewBox="0 0 26 26"
                fill="none"
                xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M16.2987 7.0397C16.9334 6.4051 17.9622 6.4051 18.5968 7.0397L19.154 7.59688C19.7886 8.23148 19.7886 9.26037 19.154 9.89497L15.1364 13.9126L10.3567 18.6923C10.2828 18.7662 10.1833 18.8088 10.0789 18.8112L7.95655 18.8606C7.60898 18.8686 7.32509 18.5848 7.33318 18.2372L7.38254 16.1148C7.38495 16.0104 7.42753 15.9109 7.5014 15.837L12.2811 11.0574L16.2987 7.0397Z"
                  stroke="#20C45E"
                  strokeWidth="1.08333"
                />
                <path
                  d="M14.9323 8.67798L17.6517 11.3973M19.5 18.6875H14.0156"
                  stroke="#20C45E"
                  strokeWidth="1.08333"
                  strokeLinecap="round"
                />
              </svg>
              <h3 className="font-[600] text-[#273445] text-[16px] text-base">
                {entry.title}
              </h3>
              <div className="flex items-center gap-1">
                <svg
                  width="11"
                  height="11"
                  viewBox="0 0 11 11"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M5.0625 10.125C4.06123 10.125 3.08245 9.82809 2.24993 9.27182C1.4174 8.71554 0.768531 7.92489 0.385362 6.99984C0.0021935 6.07479 -0.0980609 5.05689 0.0972768 4.07486C0.292615 3.09283 0.774771 2.19078 1.48277 1.48277C2.19078 0.774771 3.09283 0.292615 4.07486 0.0972768C5.05689 -0.0980609 6.07479 0.0021935 6.99984 0.385362C7.92489 0.768531 8.71554 1.4174 9.27182 2.24993C9.82809 3.08245 10.125 4.06123 10.125 5.0625C10.1235 6.4047 9.58966 7.6915 8.64058 8.64058C7.6915 9.58966 6.4047 10.1235 5.0625 10.125ZM5.0625 0.706398C4.20095 0.706398 3.35874 0.961879 2.64238 1.44053C1.92602 1.91919 1.36769 2.59952 1.03799 3.39549C0.708283 4.19147 0.622018 5.06734 0.790099 5.91234C0.95818 6.75734 1.37306 7.53352 1.98227 8.14273C2.59148 8.75195 3.36767 9.16683 4.21267 9.33491C5.05767 9.50299 5.93354 9.41672 6.72951 9.08702C7.52549 8.75732 8.20582 8.19898 8.68447 7.48263C9.16313 6.76627 9.41861 5.92406 9.41861 5.0625C9.41736 3.90757 8.95802 2.80031 8.14136 1.98365C7.3247 1.16699 6.21743 0.707644 5.0625 0.706398Z"
                    fill="black"
                  />
                  <path
                    d="M7.41684 6.35808C7.37197 6.35817 7.3275 6.34954 7.28592 6.33265L4.93127 5.39079C4.86533 5.36462 4.80884 5.31915 4.76918 5.26033C4.72952 5.20151 4.70854 5.13208 4.70899 5.06114V2.23744C4.70899 2.14377 4.7462 2.05393 4.81244 1.9877C4.87868 1.92146 4.96852 1.88425 5.06219 1.88425C5.15586 1.88425 5.2457 1.92146 5.31194 1.9877C5.37818 2.05393 5.41539 2.14377 5.41539 2.23744V4.82379L7.54776 5.67524C7.62509 5.70497 7.68952 5.76094 7.72976 5.83336C7.77 5.90578 7.7835 5.99005 7.7679 6.07142C7.7523 6.15279 7.70859 6.22608 7.64442 6.27849C7.58024 6.33089 7.49969 6.35907 7.41684 6.35808Z"
                    fill="black"
                  />
                </svg>

                <span className="text-sm font-[400] text-[#626784]">
                  {entry.date}
                </span>
              </div>
            </div>
            <p className="text-[#626784] text-sm font-[400] ">
              {entry.preview}
            </p>
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`px-2 py-1 rounded-full text-xs font-medium ${getToneBgColor(
                  entry.tone ?? ""
                )}`}>
                {entry?.tone}
              </span>

              <span className="text-[14px] font-[600] text-[#273445] flex justify-center items-center gap-1">
                <svg
                  width="12"
                  height="11"
                  viewBox="0 0 12 11"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M6 0L7.34708 4.1459H11.7063L8.17963 6.7082L9.52671 10.8541L6 8.2918L2.47329 10.8541L3.82037 6.7082L0.293661 4.1459H4.65292L6 0Z"
                    fill="#FCBC23"
                  />
                </svg>
                {entry?.score}
                <span className="text-[#626784] text-[14px] font-[400]">
                  quality
                </span>
                <span
                  className="ml-1 cursor-pointer text-gray-500 relative"
                  onMouseEnter={() => setShowTooltip(true)}
                  onMouseLeave={() => setShowTooltip(false)}>
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 22 22"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M17.875 1.375H4.125C2.6125 1.375 1.375 2.6125 1.375 4.125V14.85C1.375 16.3625 2.6125 17.6 4.125 17.6H7.49375C7.7 17.6 7.90625 17.7375 8.04375 17.875L9.2125 19.6625C9.69375 20.2812 10.3125 20.625 11 20.625C11.6875 20.625 12.3062 20.2812 12.7188 19.7313L13.8875 17.9438C14.025 17.7375 14.2312 17.6688 14.4375 17.6688H17.875C19.3875 17.6688 20.625 16.4313 20.625 14.9188V4.125C20.625 2.6125 19.3875 1.375 17.875 1.375ZM11 4.125C11.4125 4.125 11.6875 4.4 11.6875 4.8125C11.6875 5.225 11.4125 5.5 11 5.5C10.5875 5.5 10.3125 5.225 10.3125 4.8125C10.3125 4.4 10.5875 4.125 11 4.125ZM12.375 15.125H9.625C9.2125 15.125 8.9375 14.85 8.9375 14.4375C8.9375 14.025 9.2125 13.75 9.625 13.75H10.3125V8.25H9.625C9.2125 8.25 8.9375 7.975 8.9375 7.5625C8.9375 7.15 9.2125 6.875 9.625 6.875H10.3125C11.0688 6.875 11.6875 7.49375 11.6875 8.25V13.75H12.375C12.7875 13.75 13.0625 14.025 13.0625 14.4375C13.0625 14.85 12.7875 15.125 12.375 15.125Z"
                      fill="#7591B0"
                    />
                  </svg>

                  {showTooltip && (
                    <div className="absolute z-10 top-6 left-0 w-72 bg-white border border-[#D9D9D9] rounded-3xl shadow-lg p-4 text-gray-700 text-sm leading-snug">
                      <h1 className="text-[14px] font-[600] text-[#273445]">
                        About this score:
                      </h1>
                      <p className="text-[#626784] text-[12px] font-[400] mt-[8px]">
                        Your reflection quality shows how clearly and deeply you
                        explored your thoughts and emotions in this entry. It
                        isn’t about being right or writing well; it simply
                        reflects how connected you were while expressing
                        yourself. Every entry helps your awareness grow.
                      </p>
                    </div>
                  )}
                </span>
              </span>
              {entry.tags.map((tag, index) => (
                <span
                  key={index}
                  className="border text-[#273445] rounded-full py-1 px-2 font-[600] text-[10px] border-[#CFE5FC]">
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Edit button - only show if entry is within 24 hours */}
          {isEditable && onEdit && (
            <button
              className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
              onClick={(e) => {
                e.stopPropagation(); // Prevent triggering the card click
                onEdit(entry);
              }}
              title={`Edit (${getRemainingHours()} hours remaining)`}>
              <svg
                width="14"
                height="14"
                viewBox="0 0 14 14"
                fill="none"
                xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M11.7999 8.59596V11.7999C11.7999 12.1182 11.6735 12.4234 11.4485 12.6485C11.2234 12.8735 10.9182 12.9999 10.5999 12.9999H2.19999C1.88173 12.9999 1.57651 12.8735 1.35147 12.6485C1.12643 12.4234 1 12.1182 1 11.7999V3.4C1 3.08175 1.12643 2.77652 1.35147 2.55148C1.57651 2.32644 1.88173 2.20001 2.19999 2.20001H5.40397"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M10.5996 1.00003L12.9995 3.40001L6.99959 9.39997H4.59961V6.99999L10.5996 1.00003Z"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          )}

          {/* Expired edit indicator (optional) - show when edit period has passed */}
          {!isEditable && (
            <span
              className="p-1 text-gray-300 cursor-not-allowed"
              title="Editing period expired (24 hours)">
              <svg
                width="14"
                height="14"
                viewBox="0 0 14 14"
                fill="none"
                xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M11.7999 8.59596V11.7999C11.7999 12.1182 11.6735 12.4234 11.4485 12.6485C11.2234 12.8735 10.9182 12.9999 10.5999 12.9999H2.19999C1.88173 12.9999 1.57651 12.8735 1.35147 12.6485C1.12643 12.4234 1 12.1182 1 11.7999V3.4C1 3.08175 1.12643 2.77652 1.35147 2.55148C1.57651 2.32644 1.88173 2.20001 2.19999 2.20001H5.40397"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.3"
                />
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M10.5996 1.00003L12.9995 3.40001L6.99959 9.39997H4.59961V6.99999L10.5996 1.00003Z"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.3"
                />
                {/* X mark overlay to indicate disabled */}
                <path
                  d="M3 3L11 11M11 3L3 11"
                  stroke="currentColor"
                  strokeWidth="1"
                  strokeLinecap="round"
                  opacity="0.5"
                />
              </svg>
            </span>
          )}

          <span className="text-[#273445] text-sm font-[400] hover:text-[#6580a0] transition-colors">
            View
          </span>
        </div>
      </div>
    </div>
  );
};

const JournalEntryList: React.FC<JournalEntryListProps> = ({
  userId: propUserId,
  limit = 20,
  searchQuery = "",
  dateRange,
  onEntryClick,
  onEntryEdit,
  customFilter, // Add this
  dateSortFilters,
  className = "",
}) => {
  const { user } = useAuth();
  const { timezone } = useUserTimeZone();
  const supabase = createClient();

  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const effectiveUserId = propUserId || user?.id;

  const fetchEntries = useMemo(
    () => async () => {
      if (!effectiveUserId) {
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        // Fetch user journal entries with optional date filtering

        let query = supabase
          .from("daily_journaling")
          .select("*, daily_journaling:parent_id(*)")
          .eq("user_id", effectiveUserId)
          .eq("type", "USER")
          .eq("entry_tag", "DAILY_PROMPT")
          .order("created_at", { ascending: false });

        // Apply date range filter if provided
        if (dateRange) {
          query = query
            .gte("created_at", dateRange.startDate)
            .lte("created_at", dateRange.endDate);
          // console.log(
          //   "Applied date filter:",
          //   dateRange.startDate,
          //   "to",
          //   dateRange.endDate
          // );
        }

        const { data: journalData, error: journalError } = await query.limit(
          limit
        );

        if (journalError) throw journalError;
        if (!journalData || journalData.length === 0) {
          setEntries([]);
          return;
        }

        const getTitle = (entry: {
          daily_journaling?: { prompt?: string } | null;
          summary?: string;
          created_at?: string;
        }) => {
          const prompt = entry?.daily_journaling?.prompt?.trim();
          const summary = entry?.summary?.trim();
          const date = new Date(
            entry?.created_at || Date.now()
          ).toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric",
          });

          // If prompt exists, take first 11 words
          if (prompt) {
            const words = prompt.split(" ");
            return (
              words.slice(0, 11).join(" ") + (words.length > 11 ? "..." : "")
            );
          }

          // If no prompt, try from summary
          if (summary) {
            // Try to extract the first sentence (ends with . ? or !)
            const firstSentence = summary.match(/[^.!?]*[.!?]/)?.[0];
            if (firstSentence) {
              return firstSentence.trim();
            }

            // Otherwise, use first 5 words as a short summary
            const words = summary.split(" ");
            if (words.length > 0) {
              return (
                words.slice(0, 5).join(" ") + (words.length > 5 ? "..." : "")
              );
            }
          }

          // Final fallback
          return `Free Writing Reflection – ${date}`;
        };

        // Process and combine data
        const processedEntries: JournalEntry[] = journalData.map((entry) => {
          const title = getTitle(entry);
          const preview = entry.prompt;
          const response = entry.prompt || "";
          const wordCount = response.split(/\s+/).length;

          let parsedInsights: Record<string, unknown> | null = null;
          try {
            parsedInsights = entry.ai_insights
              ? JSON.parse(entry.ai_insights as string)
              : null;
          } catch {
            parsedInsights = null;
          }
          return {
            id: entry.id,
            title,
            date: formatRelativeDate(entry.created_at),
            time: formatTime(entry.created_at, timezone ?? undefined),
            preview,
            quality:
              typeof parsedInsights?.tone_score === "number"
                ? parsedInsights.tone_score * 10
                : undefined,
            tags: Array.isArray(parsedInsights?.mood_tags)
              ? (parsedInsights.mood_tags as string[])
              : [],
            tone:
              typeof parsedInsights?.tone_label === "string"
                ? parsedInsights.tone_label
                : undefined,
            score:
              typeof parsedInsights?.tone_score === "number"
                ? parsedInsights.tone_score
                : undefined,
            created_at: entry.created_at,
            prompt: entry?.daily_journaling?.prompt,
            response: entry.prompt || "",
            isFlagged: false,
            ai_insights: parsedInsights ?? undefined,
            wordCount,
          };
        });

        setEntries(processedEntries);
      } catch (err) {
        console.error("Error fetching journal entries:", err);
        setError(
          err instanceof Error ? err.message : "Failed to load journal entries"
        );
      } finally {
        setLoading(false);
      }
    },
    [effectiveUserId, limit, timezone, supabase, dateRange]
  );

  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  const sortEntriesByDate = (
    entries: JournalEntry[],
    dateFilters: FilterOptions["date"]
  ): JournalEntry[] => {
    const sortedEntries = [...entries];

    if (dateFilters.mostRecent) {
      // Most recent first (descending)
      sortedEntries.sort(
        (a, b) => dayjs(b.created_at).valueOf() - dayjs(a.created_at).valueOf()
      );
    } else if (dateFilters.oldest) {
      // Oldest first (ascending)
      sortedEntries.sort(
        (a, b) => dayjs(a.created_at).valueOf() - dayjs(b.created_at).valueOf()
      );
    }
    // If customDateRange is selected, entries are already filtered by date range
    // No additional sorting needed

    return sortedEntries;
  };

  // Filter entries based on search query
  const filteredEntries = useMemo(() => {
    let filtered = entries;

    // Apply custom filter if provided
    if (customFilter) {
      filtered = filtered.filter(customFilter);
    }

    // Apply date sorting if specified
    // You'll need to pass the date filters to JournalEntryList
    if (dateSortFilters) {
      filtered = sortEntriesByDate(filtered, dateSortFilters);
    }

    // Apply search query filter if provided
    if (searchQuery) {
      filtered = filtered.filter(
        (entry) =>
          entry.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          entry.preview.toLowerCase().includes(searchQuery.toLowerCase()) ||
          entry.response.toLowerCase().includes(searchQuery.toLowerCase()) ||
          entry.tags.some((tag) =>
            tag.toLowerCase().includes(searchQuery.toLowerCase())
          )
      );
    }

    return filtered;
  }, [entries, searchQuery, customFilter, dateSortFilters]);

  if (loading) {
    return (
      <div className={`space-y-4 ${className}`}>
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="bg-white p-6 rounded-lg border border-gray-200 animate-pulse">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-gray-200 rounded"></div>
              <div className="flex-1">
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-full mb-1"></div>
                <div className="h-3 bg-gray-200 rounded w-3/4 mb-3"></div>
                <div className="flex gap-2">
                  <div className="h-5 bg-gray-200 rounded w-16"></div>
                  <div className="h-5 bg-gray-200 rounded w-12"></div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
        <p className="text-red-600">Failed to load journal entries</p>
        <p className="text-sm text-red-500 mt-1">{error}</p>
      </div>
    );
  }

  if (filteredEntries.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path
              d="M4 6h16M4 12h16M4 18h16"
              stroke="#9CA3AF"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          {searchQuery ? "No entries found" : "No journal entries yet"}
        </h3>
        <p className="text-gray-500">
          {searchQuery
            ? "Try adjusting your search terms"
            : "Start your reflection journey by creating your first entry"}
        </p>
      </div>
    );
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {filteredEntries.map((entry) => (
        <JournalEntryCard
          key={entry.id}
          entry={entry}
          timezone={timezone ?? undefined}
          onClick={() => onEntryClick?.(entry)}
          onEdit={onEntryEdit}
        />
      ))}
    </div>
  );
};

export default JournalEntryList;
