"use client";
import React, { useState, useEffect, useCallback } from "react";
import { createClient } from "@/utils/supabase/client";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useToast } from "@/components/ui";
import { useRouter } from "next/navigation";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import JournalEntryList, {
  JournalEntry,
} from "@/components/client/JournalEntryList";
import { JournalEntry as JournalEntryForModal } from "@/hooks/useClientJournalEntries";
import { DateRange } from "@/components/ui/DateRangePicker";
import { useDateFilter } from "@/hooks/useDateFilter";
import { useAuth } from "@/contexts/AuthContext";
import { JournalEntryModal } from "@/components/ui/JournalEntryModal";
import { isEntryFlaggedById } from "@/utils/helper";
import FilterModal from "@/components/ui/FilterModal";

dayjs.extend(utc);
dayjs.extend(timezone);

// Types
interface JournalStats {
  totalEntries: number;
  currentStreak: number;
  averageQuality: number;
}

interface FilterOptions {
  tone: {
    positive: boolean;
    negative: boolean; // Add this
    neutral: boolean;
    reflective: boolean;
    uncertain: boolean;
    anxious: boolean;
    calm: boolean;
    hopeful: boolean;
    heavy: boolean;
  };
  qualityRange: {
    highQuality: boolean;
    moderateQuality: boolean;
    earlyReflection: boolean;
  };
  date: {
    mostRecent: boolean;
    oldest: boolean;
    customDateRange: boolean;
  };
  themeTag: {
    stress: boolean;
    calm: boolean;
    relationships: boolean;
    work: boolean;
    healing: boolean;
    gratitude: boolean;
    change: boolean;
    loss: boolean;
    growth: boolean;
    other: boolean;
  };
  reflectionLength: {
    short: boolean;
    medium: boolean;
    extended: boolean;
  };
}

// Reusable Components
const JournalSubHeader: React.FC<{
  onNewEntry: () => void;
}> = ({ onNewEntry }) => (
  <div className="bg-white py-4">
    <div className="flex items-center justify-between">
      <div>
        <h2 className="text-xl font-semibold text-[#273445] mb-1">Journal</h2>
        <p className="text-[#7D818B] text-sm">Your personal reflection space</p>
      </div>
      <button
        onClick={onNewEntry}
        className="bg-[#7591B0] text-white px-4 py-2 rounded-lg hover:bg-[#6580a0] transition-colors flex items-center gap-2">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path
            d="M8 3.5V12.5M3.5 8H12.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
        New Entry
      </button>
    </div>
  </div>
);

const FilterBar: React.FC<{
  searchQuery: string;
  onSearchChange: (query: string) => void;
  filters: FilterOptions;
  onFilterChange: (filters: FilterOptions) => void;
  dateRange: DateRange;
  onDateRangeChange: (range: DateRange) => void;
}> = ({
  searchQuery,
  onSearchChange,
  filters,
  onFilterChange,
  dateRange,
  onDateRangeChange,
}) => {
  const [showFilterModal, setShowFilterModal] = useState(false);

  const handleFilterClick = () => {
    setShowFilterModal(true);
  };

  const getDateRangeLabel = () => {
    if (!dateRange.startDate) return "All Time";
    return dateRange.label;
  };

  // Get all active filter names
  const getActiveFilterNames = () => {
    const activeFilters: string[] = [];

    // Add tone filters
    Object.entries(filters.tone).forEach(([key, isActive]) => {
      if (isActive) {
        activeFilters.push(key.charAt(0).toUpperCase() + key.slice(1));
      }
    });

    // Add quality range filters
    Object.entries(filters.qualityRange).forEach(([key, isActive]) => {
      if (isActive) {
        const qualityLabels = {
          highQuality: "High Quality",
          moderateQuality: "Moderate Quality",
          earlyReflection: "Early Reflection",
        };
        activeFilters.push(
          qualityLabels[key as keyof typeof qualityLabels] || key
        );
      }
    });

    // Add theme/tag filters
    Object.entries(filters.themeTag).forEach(([key, isActive]) => {
      if (isActive) {
        activeFilters.push(key.charAt(0).toUpperCase() + key.slice(1));
      }
    });

    // Add reflection length filters
    Object.entries(filters.reflectionLength).forEach(([key, isActive]) => {
      if (isActive) {
        const lengthLabels = {
          short: "Short (<150 words)",
          medium: "Medium (150-300 words)",
          extended: "Extended (300+ words)",
        };
        activeFilters.push(
          lengthLabels[key as keyof typeof lengthLabels] || key
        );
      }
    });

    // Add date sorting filters
    Object.entries(filters.date).forEach(([key, isActive]) => {
      if (isActive) {
        const dateLabels = {
          mostRecent: "Most Recent",
          oldest: "Oldest",
          customDateRange: "Custom Date Range",
        };
        activeFilters.push(dateLabels[key as keyof typeof dateLabels] || key);
      }
    });

    return activeFilters;
  };

  // Remove individual filter
  const removeFilter = (filterName: string) => {
    const newFilters = { ...filters };

    // Check tone filters
    Object.keys(filters.tone).forEach((key) => {
      if (key.charAt(0).toUpperCase() + key.slice(1) === filterName) {
        newFilters.tone[key as keyof typeof filters.tone] = false;
      }
    });

    // Check quality filters
    const qualityLabels = {
      "High Quality": "highQuality",
      "Moderate Quality": "moderateQuality",
      "Early Reflection": "earlyReflection",
    };
    Object.entries(qualityLabels).forEach(([label, key]) => {
      if (label === filterName) {
        newFilters.qualityRange[key as keyof typeof filters.qualityRange] =
          false;
      }
    });

    // Check theme filters
    Object.keys(filters.themeTag).forEach((key) => {
      if (key.charAt(0).toUpperCase() + key.slice(1) === filterName) {
        newFilters.themeTag[key as keyof typeof filters.themeTag] = false;
      }
    });

    // Check length filters
    const lengthLabels = {
      "Short (<150 words)": "short",
      "Medium (150-300 words)": "medium",
      "Extended (300+ words)": "extended",
    };
    Object.entries(lengthLabels).forEach(([label, key]) => {
      if (label === filterName) {
        newFilters.reflectionLength[
          key as keyof typeof filters.reflectionLength
        ] = false;
      }
    });

    // Check date filters
    const dateLabels = {
      "Most Recent": "mostRecent",
      Oldest: "oldest",
      "Custom Date Range": "customDateRange",
    };
    Object.entries(dateLabels).forEach(([label, key]) => {
      if (label === filterName) {
        newFilters.date[key as keyof typeof filters.date] = false;
      }
    });

    onFilterChange(newFilters);
  };

  // Check if any filters are active
  const hasActiveFilters = () => {
    if (dateRange.startDate) return true;

    // Check if any filter categories have active selections
    return Object.values(filters).some((category) =>
      Object.values(category).some((value) => value === true)
    );
  };

  const getActiveFilterCount = () => {
    let count = 0;
    if (dateRange.startDate) count++;

    Object.values(filters).forEach((category) => {
      Object.values(category).forEach((value) => {
        if (value === true) count++;
      });
    });

    return count;
  };

  const clearAllFilters = () => {
    // Clear date range
    onDateRangeChange({
      startDate: null,
      endDate: null,
      label: "All Time",
    });

    // Clear all other filters
    const clearedFilters: FilterOptions = {
      tone: {
        positive: false,
        negative: false, // Add this
        neutral: false,
        reflective: false,
        uncertain: false,
        anxious: false,
        calm: false,
        hopeful: false,
        heavy: false,
      },
      qualityRange: {
        highQuality: false,
        moderateQuality: false,
        earlyReflection: false,
      },
      date: {
        mostRecent: false,
        oldest: false,
        customDateRange: false,
      },
      themeTag: {
        stress: false,
        calm: false,
        relationships: false,
        work: false,
        healing: false,
        gratitude: false,
        change: false,
        loss: false,
        growth: false,
        other: false,
      },
      reflectionLength: {
        short: false,
        medium: false,
        extended: false,
      },
    };

    onFilterChange(clearedFilters);
  };

  const activeFiltersExist = hasActiveFilters();
  const activeCount = getActiveFilterCount();
  const activeFilterNames = getActiveFilterNames();

  return (
    <>
      <div className="bg-white p-4 shadow-sm border border-gray-200 mb-6 relative">
        <div className="flex items-center gap-4 flex-wrap">
          {/* Search */}
          <div className="flex-1 md:min-w-[300px] w-full">
            <div className="relative">
              <svg
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none">
                <path
                  d="M7.333 12.667A5.333 5.333 0 1 0 7.333 2a5.333 5.333 0 0 0 0 10.667ZM14 14l-2.9-2.9"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <input
                type="text"
                placeholder="Search your entries..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#7591B0] focus:border-transparent"
              />
            </div>
          </div>

          {/* Filter Button */}
          <button
            onClick={handleFilterClick}
            className={`flex items-center gap-2 px-4 py-2 border rounded-lg transition-colors md:w-auto w-full relative ${
              activeFiltersExist
                ? "border-[#7591B0] bg-[#7591B0] text-white"
                : "border-gray-300 hover:bg-gray-50"
            }`}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path
                d="M2 4h12M4 8h8M6 12h4"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            Filter
            {activeFiltersExist && (
              <span className="ml-1 min-w-[20px] h-5 bg-orange-500 text-white rounded-full text-xs flex items-center justify-center px-1">
                {activeCount}
              </span>
            )}
          </button>
        </div>

        {/* Active Filters Display */}
        {activeFiltersExist && (
          <div className="mt-3 pt-3 border-t border-gray-100">
            <div className="flex items-center gap-2 text-sm flex-wrap">
              <span className="text-gray-500">Active filters:</span>

              {/* Date Range Filter */}
              {dateRange.startDate && (
                <span className="inline-flex items-center gap-1 px-2 py-1 bg-[#7591B0] text-white rounded-full text-xs">
                  {getDateRangeLabel()}
                  <button
                    onClick={() =>
                      onDateRangeChange({
                        startDate: null,
                        endDate: null,
                        label: "All Time",
                      })
                    }
                    className="hover:bg-white hover:bg-opacity-20 rounded-full p-0.5">
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                      <path
                        d="M7.5 2.5L2.5 7.5M2.5 2.5L7.5 7.5"
                        stroke="currentColor"
                        strokeWidth="1.2"
                        strokeLinecap="round"
                      />
                    </svg>
                  </button>
                </span>
              )}

              {/* Individual Filter Tags */}
              {activeFilterNames.map((filterName) => (
                <span
                  key={filterName}
                  className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                  {filterName}
                  <button
                    onClick={() => removeFilter(filterName)}
                    className="hover:bg-blue-200 rounded-full p-0.5">
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                      <path
                        d="M7.5 2.5L2.5 7.5M2.5 2.5L7.5 7.5"
                        stroke="currentColor"
                        strokeWidth="1.2"
                        strokeLinecap="round"
                      />
                    </svg>
                  </button>
                </span>
              ))}

              {/* Clear All Button */}
              <button
                onClick={clearAllFilters}
                className="text-xs text-[#7591B0] hover:text-[#6580a0] font-medium ml-2">
                Clear all
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Filter Modal */}
      <FilterModal
        isOpen={showFilterModal}
        onClose={() => setShowFilterModal(false)}
        filters={filters}
        onFiltersChange={onFilterChange}
        dateRange={dateRange}
        onDateRangeChange={onDateRangeChange}
      />
    </>
  );
};

// Helper function to check if an entry matches the filters
const applyFiltersToEntry = (
  entry: JournalEntry,
  filters: FilterOptions,
  dateRange: DateRange
): boolean => {
  const {
    tone,
    qualityRange,
    themeTag,
    reflectionLength,
    date: dateFilters,
  } = filters;
  const entryTone = entry.tone?.toLowerCase() || "";
  const entryScore = entry.score || 0;
  const entryWordCount = entry.wordCount || 0;
  const entryTags = entry.tags.map((tag) => tag.toLowerCase());
  const entryDate = dayjs(entry.created_at);

  // 1. Tone filter
  const toneFilters = Object.entries(tone)
    .filter(([, isActive]) => isActive)
    .map(([toneKey]) => toneKey.toLowerCase());

  if (toneFilters.length > 0) {
    // Map filter names to actual tone values that might appear in entries
    const toneMapping: Record<string, string[]> = {
      positive: ["positive", "happy", "joyful", "optimistic", "hopeful"],
      negative: ["negative", "sad", "unhappy", "pessimistic", "disappointed"], // Add this
      neutral: ["neutral", "balanced", "calm", "steady"],
      reflective: [
        "reflective",
        "thoughtful",
        "introspective",
        "contemplative",
      ],
      uncertain: ["uncertain", "unsure", "doubtful", "hesitant"],
      anxious: ["anxious", "nervous", "worried", "stressed", "tense"],
      calm: ["calm", "peaceful", "serene", "relaxed"],
      hopeful: ["hopeful", "optimistic", "encouraged", "positive"],
      heavy: ["heavy", "sad", "depressed", "gloomy", "melancholy"],
    };

    const entryToneMatch = toneFilters.some((toneFilter) => {
      const possibleToneValues = toneMapping[toneFilter] || [toneFilter];
      return possibleToneValues.some((toneValue) =>
        entryTone.includes(toneValue)
      );
    });
    if (!entryToneMatch) return false;
  }

  // 2. Quality range filter
  const qualityFilters = Object.entries(qualityRange)
    .filter(([, isActive]) => isActive)
    .map(([qualityKey]) => qualityKey);

  if (qualityFilters.length > 0) {
    let matchesQuality = false;

    for (const filter of qualityFilters) {
      switch (filter) {
        case "highQuality":
          if (entryScore >= 7 && entryScore <= 10) matchesQuality = true;
          break;
        case "moderateQuality":
          if (entryScore >= 4 && entryScore <= 6) matchesQuality = true;
          break;
        case "earlyReflection":
          if (entryScore >= 1 && entryScore <= 3) matchesQuality = true;
          break;
      }
    }

    if (!matchesQuality) return false;
  }

  // 3. Theme tag filter
  const themeFilters = Object.entries(themeTag)
    .filter(([, isActive]) => isActive)
    .map(([themeKey]) => themeKey.toLowerCase());

  if (themeFilters.length > 0) {
    const themeMatch = entryTags.some((tag) =>
      themeFilters.some((theme) => tag.includes(theme))
    );
    if (!themeMatch) return false;
  }

  // 4. Reflection length filter
  const lengthFilters = Object.entries(reflectionLength)
    .filter(([, isActive]) => isActive)
    .map(([lengthKey]) => lengthKey);

  if (lengthFilters.length > 0) {
    let matchesLength = false;

    for (const filter of lengthFilters) {
      switch (filter) {
        case "short":
          if (entryWordCount < 150) matchesLength = true;
          break;
        case "medium":
          if (entryWordCount >= 150 && entryWordCount <= 300)
            matchesLength = true;
          break;
        case "extended":
          if (entryWordCount > 300) matchesLength = true;
          break;
      }
    }

    if (!matchesLength) return false;
  }

  // 5. Date range filter (custom date range)
  if (dateFilters.customDateRange && dateRange.startDate && dateRange.endDate) {
    const startDate = dayjs(dateRange.startDate).startOf("day");
    const endDate = dayjs(dateRange.endDate).endOf("day");

    if (!entryDate.isBetween(startDate, endDate, null, "[]")) {
      return false;
    }
  }

  // 6. Date sorting options (these don't filter, they sort - handled separately)
  // Note: mostRecent and oldest filters are for sorting, not filtering
  // We'll handle these in the JournalEntryList sorting logic

  return true;
};

// Main Component
const ClientJournalPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();
  const supabase = createClient();
  const { dateRange, setDateRange, getDateRangeForQuery } = useDateFilter();

  // State
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState<FilterOptions>({
    tone: {
      positive: false,
      negative: false, // Add this
      neutral: false,
      reflective: false,
      uncertain: false,
      anxious: false,
      calm: false,
      hopeful: false,
      heavy: false,
    },
    qualityRange: {
      highQuality: false,
      moderateQuality: false,
      earlyReflection: false,
    },
    date: {
      mostRecent: false,
      oldest: false,
      customDateRange: false,
    },
    themeTag: {
      stress: false,
      calm: false,
      relationships: false,
      work: false,
      healing: false,
      gratitude: false,
      change: false,
      loss: false,
      growth: false,
      other: false,
    },
    reflectionLength: {
      short: false,
      medium: false,
      extended: false,
    },
  });
  const [stats, setStats] = useState<JournalStats>({
    totalEntries: 0,
    currentStreak: 0,
    averageQuality: 8.5,
  });
  console.log(stats);
  const [selectedEntry, setSelectedEntry] =
    useState<JournalEntryForModal | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Convert date range to format expected by JournalEntryList
  const getDateRangeQuery = () => {
    if (!dateRange.startDate) return null;

    return {
      startDate: dayjs(dateRange.startDate).format("YYYY-MM-DD"),
      endDate: dayjs(dateRange.endDate || dateRange.startDate).format(
        "YYYY-MM-DD"
      ),
    };
  };

  // useEffect with fetchStats defined inside to prevent infinite loop
  useEffect(() => {
    const fetchStats = async () => {
      if (!user?.id) return;

      try {
        setLoading(true);

        // Build base queries
        let totalQuery = supabase
          .from("daily_journaling")
          .select("id", { count: "exact", head: true })
          .eq("user_id", user.id)
          .eq("type", "USER")
          .eq("entry_tag", "DAILY_PROMPT");

        let recentQuery = supabase
          .from("daily_journaling")
          .select("created_at")
          .eq("user_id", user.id)
          .eq("type", "USER")
          .eq("entry_tag", "DAILY_PROMPT")
          .order("created_at", { ascending: false });

        // Apply date filter if active
        const dateQuery = getDateRangeForQuery;
        if (dateQuery) {
          totalQuery = totalQuery
            .gte("created_at", dateQuery.startDate)
            .lte("created_at", dateQuery.endDate);

          recentQuery = recentQuery
            .gte("created_at", dateQuery.startDate)
            .lte("created_at", dateQuery.endDate);
        }

        // Execute queries
        const { count } = await totalQuery;
        const { data: recentEntries } = await recentQuery.limit(30);

        let currentStreak = 0;
        if (recentEntries && recentEntries.length > 0) {
          // Calculate streak (simplified)
          const today = dayjs().startOf("day");
          let checkDate = today;

          for (let i = 0; i < recentEntries.length; i++) {
            const entryDate = dayjs(recentEntries[i].created_at).startOf("day");
            if (
              entryDate.isSame(checkDate) ||
              entryDate.isSame(checkDate.subtract(1, "day"))
            ) {
              currentStreak++;
              checkDate = checkDate.subtract(1, "day");
            } else {
              break;
            }
          }
        }

        const newStats = {
          totalEntries: count || 0,
          currentStreak,
          averageQuality: 8.5, // This could be calculated from ai_insights
        };

        setStats(newStats);
      } catch (error) {
        console.error("Error fetching stats:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [user?.id, dateRange, supabase, getDateRangeForQuery]);

  const handleNewEntry = () => {
    // Navigate to dashboard with reflect tab
    router.push("/client/dashboard?tab=reflect");
  };

  const handleViewEntry = async (entry: JournalEntry) => {
    let tone = "Neutral";
    let quality = 7;
    let aiReflection = "";
    try {
      if (entry.ai_insights) {
        const insights =
          typeof entry.ai_insights === "string"
            ? JSON.parse(entry.ai_insights)
            : (entry.ai_insights as Record<string, unknown>);
        tone = insights?.tone_label || "Neutral";
        quality = insights?.tone_score ? (insights.tone_score as number) : 7;
        aiReflection =
          insights?.reflection?.short ||
          insights?.reflection?.moderate ||
          insights?.reflection?.detailed ||
          "";
      }
    } catch (parseError) {
      console.warn("Error parsing AI insights:", parseError);
    }

    const entryDate = dayjs(entry.created_at);

    const flagged = await isEntryFlaggedById(entry.id);

    const entryObj = {
      id: entry.id,
      date: entryDate.format("YYYY-MM-DD"),
      content: entry.preview || "",
      tone: tone.charAt(0).toUpperCase() + tone.slice(1).toLowerCase(),
      quality,
      aiReflection,
      prompt: entry.prompt || "This entry was a free-written reflection.",
      isFlagged: flagged,
      created_at: entry.created_at,
    };

    setSelectedEntry(entryObj);
    setIsModalOpen(true);
  };

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    setSelectedEntry(null);
  }, []);

  const handleEditEntry = (entry: JournalEntry) => {
    // Handle edit logic here
    showToast({
      type: "info",
      title: "Edit Entry",
      message: `Editing entry: ${entry.title}`,
    });
    // You can navigate to edit page or open edit modal
    // router.push(`/client/journal/edit/${entry.id}`);
  };

  // Custom filter handler that will be passed to JournalEntryList
  const handleFilterEntry = (entry: JournalEntry): boolean => {
    return applyFiltersToEntry(entry, filters, dateRange);
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="p-6 max-w-7xl mx-auto">
          <div className="animate-pulse space-y-6">
            <div className="h-32 bg-gray-200 rounded-lg"></div>
            <div className="h-24 bg-gray-200 rounded-lg"></div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-24 bg-gray-200 rounded-lg"></div>
              ))}
            </div>
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
              ))}
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="p-6 w-full bg-white px-8">
        {/* Sub Header */}
        <JournalSubHeader onNewEntry={handleNewEntry} />

        {/* Filter Bar */}
        <FilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          filters={filters}
          onFilterChange={setFilters}
          dateRange={dateRange}
          onDateRangeChange={setDateRange}
        />

        {/* Journal Entries */}
        <div className="space-y-4">
          <JournalEntryList
            userId={user?.id}
            limit={20}
            searchQuery={searchQuery}
            dateRange={getDateRangeQuery()}
            onEntryClick={handleViewEntry}
            onEntryEdit={handleEditEntry}
            customFilter={handleFilterEntry} // Pass custom filter function
            dateSortFilters={filters.date}
            className="space-y-4"
          />
        </div>

        {/* Journal Entry Modal */}
        {selectedEntry && (
          <JournalEntryModal
            isOpen={isModalOpen}
            onClose={handleCloseModal}
            date={selectedEntry.date}
            moodTag={selectedEntry.tone}
            qualityScore={selectedEntry.quality}
            prompt={selectedEntry.prompt}
            entryText={selectedEntry.content}
            aiReflection={selectedEntry.aiReflection}
          />
        )}
      </div>
    </DashboardLayout>
  );
};

export default ClientJournalPage;
