"use client";
import React, { useState, useEffect } from "react";
import { DateRange } from "./DateRangePicker";
import dayjs from "dayjs";
import isSameOrAfter from "dayjs/plugin/isSameOrAfter"; // Import from 'dayjs/plugin/'
import isSameOrBefore from "dayjs/plugin/isSameOrBefore"; // Optional: for isSameOrBefore
import isBetween from "dayjs/plugin/isBetween"; // Add this import

dayjs.extend(isSameOrAfter);
dayjs.extend(isSameOrBefore);
dayjs.extend(isBetween); // Add this extension

export interface FilterOptions {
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

interface FilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  filters: FilterOptions;
  onFiltersChange: (filters: FilterOptions) => void;
  dateRange: DateRange;
  onDateRangeChange: (range: DateRange) => void;
}

const FilterModal: React.FC<FilterModalProps> = ({
  isOpen,
  onClose,
  filters,
  onFiltersChange,
  dateRange,
  onDateRangeChange,
}) => {
  const [localFilters, setLocalFilters] = useState<FilterOptions>(filters);
  const [localDateRange, setLocalDateRange] = useState<DateRange>(dateRange);
  const [currentMonth, setCurrentMonth] = useState(dayjs());
  const [selectedStartDate, setSelectedStartDate] =
    useState<dayjs.Dayjs | null>(
      dateRange.startDate ? dayjs(dateRange.startDate) : null
    );
  const [selectedEndDate, setSelectedEndDate] = useState<dayjs.Dayjs | null>(
    dateRange.endDate ? dayjs(dateRange.endDate) : null
  );

  // Initialize with current date range when modal opens
  useEffect(() => {
    if (isOpen) {
      setLocalFilters(filters);
      setLocalDateRange(dateRange);
      setSelectedStartDate(
        dateRange.startDate ? dayjs(dateRange.startDate) : null
      );
      setSelectedEndDate(dateRange.endDate ? dayjs(dateRange.endDate) : null);
    }
  }, [isOpen, filters, dateRange]);

  if (!isOpen) return null;

  const updateLocalFilters = (
    category: keyof FilterOptions,
    key: string,
    value: boolean
  ) => {
    setLocalFilters((prev) => ({
      ...prev,
      [category]: {
        ...prev[category],
        [key]: value,
      },
    }));
  };

  const applyFilters = () => {
    onFiltersChange(localFilters);

    // Apply custom date range if selected
    if (selectedStartDate && selectedEndDate) {
      const newDateRange: DateRange = {
        startDate: selectedStartDate.toDate(),
        endDate: selectedEndDate.toDate(),
        label: `${selectedStartDate.format(
          "MMM D, YYYY"
        )} - ${selectedEndDate.format("MMM D, YYYY")}`,
      };
      onDateRangeChange(newDateRange);
    } else {
      onDateRangeChange(localDateRange);
    }

    onClose();
  };

  const clearAllFilters = () => {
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
    setLocalFilters(clearedFilters);
    setLocalDateRange({ startDate: null, endDate: null, label: "All Time" });
    setSelectedStartDate(null);
    setSelectedEndDate(null);
  };

  // Date Picker Functions
  const prevMonth = () => {
    setCurrentMonth(currentMonth.subtract(1, "month"));
  };

  const nextMonth = () => {
    setCurrentMonth(currentMonth.add(1, "month"));
  };

  const handleDateClick = (day: number) => {
    const clickedDate = currentMonth.date(day);

    if (!selectedStartDate || (selectedStartDate && selectedEndDate)) {
      // Start new selection
      setSelectedStartDate(clickedDate);
      setSelectedEndDate(null);
    } else if (selectedStartDate && !selectedEndDate) {
      // Complete the range
      if (clickedDate.isBefore(selectedStartDate)) {
        // If clicked date is before start date, swap them
        setSelectedEndDate(selectedStartDate);
        setSelectedStartDate(clickedDate);
      } else {
        setSelectedEndDate(clickedDate);
      }
    }
  };

  const isDateInRange = (day: number) => {
    if (!selectedStartDate) return false;

    const date = currentMonth.date(day);

    if (selectedStartDate && selectedEndDate) {
      return (
        date.isSameOrAfter(selectedStartDate) &&
        date.isSameOrBefore(selectedEndDate)
      );
    }

    return date.isSame(selectedStartDate);
  };

  const isStartDate = (day: number) => {
    const date = currentMonth.date(day);
    return selectedStartDate?.isSame(date, "day") || false;
  };

  const isEndDate = (day: number) => {
    const date = currentMonth.date(day);
    return selectedEndDate?.isSame(date, "day") || false;
  };

  // Generate calendar days
  const getCalendarDays = () => {
    const startOfMonth = currentMonth.startOf("month");
    const endOfMonth = currentMonth.endOf("month");
    console.log(endOfMonth);

    const startDay = startOfMonth.day(); // 0 = Sunday, 1 = Monday, etc.
    const daysInMonth = currentMonth.daysInMonth();

    const days = [];

    // Previous month days
    const prevMonth = currentMonth.subtract(1, "month");
    const daysInPrevMonth = prevMonth.daysInMonth();

    for (let i = 0; i < startDay; i++) {
      days.push({
        day: daysInPrevMonth - startDay + i + 1,
        isCurrentMonth: false,
        monthOffset: -1,
      });
    }

    // Current month days
    for (let i = 1; i <= daysInMonth; i++) {
      days.push({
        day: i,
        isCurrentMonth: true,
        monthOffset: 0,
      });
    }

    // Next month days (to complete the grid)
    const remainingCells = 42 - days.length; // 6 rows * 7 days
    for (let i = 1; i <= remainingCells; i++) {
      days.push({
        day: i,
        isCurrentMonth: false,
        monthOffset: 1,
      });
    }

    return days;
  };

  const FilterSection: React.FC<{
    title: string;
    children: React.ReactNode;
  }> = ({ title, children }) => (
    <div className="mb-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>
      <div className="space-y-2">{children}</div>
    </div>
  );

  const CheckboxItem: React.FC<{
    label: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
  }> = ({ label, checked, onChange }) => (
    <label className="flex items-center space-x-3 cursor-pointer">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="w-4 h-4 text-[#7591B0] bg-gray-100 border-gray-300 rounded focus:ring-[#7591B0] focus:ring-2"
      />
      <span className="text-sm text-gray-700">{label}</span>
    </label>
  );

  const calendarDays = getCalendarDays();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <div className="flex items-center space-x-2">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path
                d="M2.5 5h15M5 10h10M7.5 15h5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            <h2 className="text-xl font-semibold text-gray-900">Filter</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path
                d="M18 6L6 18M6 6l12 12"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex">
          {/* Main Filters */}
          <div className="flex-1 p-6 overflow-y-auto max-h-[70vh]">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left Column */}
              <div>
                {/* Tone */}
                <FilterSection title="Tone">
                  <CheckboxItem
                    label="Positive"
                    checked={localFilters.tone.positive}
                    onChange={(checked) =>
                      updateLocalFilters("tone", "positive", checked)
                    }
                  />
                  <CheckboxItem
                    label="Negative"
                    checked={localFilters.tone.negative}
                    onChange={(checked) =>
                      updateLocalFilters("tone", "negative", checked)
                    }
                  />
                  <CheckboxItem
                    label="Neutral"
                    checked={localFilters.tone.neutral}
                    onChange={(checked) =>
                      updateLocalFilters("tone", "neutral", checked)
                    }
                  />
                  <CheckboxItem
                    label="Reflective"
                    checked={localFilters.tone.reflective}
                    onChange={(checked) =>
                      updateLocalFilters("tone", "reflective", checked)
                    }
                  />
                  <CheckboxItem
                    label="Uncertain"
                    checked={localFilters.tone.uncertain}
                    onChange={(checked) =>
                      updateLocalFilters("tone", "uncertain", checked)
                    }
                  />
                  <CheckboxItem
                    label="Anxious"
                    checked={localFilters.tone.anxious}
                    onChange={(checked) =>
                      updateLocalFilters("tone", "anxious", checked)
                    }
                  />
                  <CheckboxItem
                    label="Calm"
                    checked={localFilters.tone.calm}
                    onChange={(checked) =>
                      updateLocalFilters("tone", "calm", checked)
                    }
                  />
                  <CheckboxItem
                    label="Hopeful"
                    checked={localFilters.tone.hopeful}
                    onChange={(checked) =>
                      updateLocalFilters("tone", "hopeful", checked)
                    }
                  />
                  <CheckboxItem
                    label="Heavy"
                    checked={localFilters.tone.heavy}
                    onChange={(checked) =>
                      updateLocalFilters("tone", "heavy", checked)
                    }
                  />
                </FilterSection>

                {/* Date Sorting Options */}
                <FilterSection title="Sort by Date">
                  <CheckboxItem
                    label="Most Recent"
                    checked={localFilters.date.mostRecent}
                    onChange={(checked) => {
                      updateLocalFilters("date", "mostRecent", checked);
                      if (checked) {
                        updateLocalFilters("date", "oldest", false);
                        updateLocalFilters("date", "customDateRange", false);
                      }
                    }}
                  />
                  <CheckboxItem
                    label="Oldest"
                    checked={localFilters.date.oldest}
                    onChange={(checked) => {
                      updateLocalFilters("date", "oldest", checked);
                      if (checked) {
                        updateLocalFilters("date", "mostRecent", false);
                        updateLocalFilters("date", "customDateRange", false);
                      }
                    }}
                  />
                  <CheckboxItem
                    label="Custom Date Range"
                    checked={localFilters.date.customDateRange}
                    onChange={(checked) => {
                      updateLocalFilters("date", "customDateRange", checked);
                      if (checked) {
                        updateLocalFilters("date", "mostRecent", false);
                        updateLocalFilters("date", "oldest", false);
                      }
                    }}
                  />
                </FilterSection>

                {/* Reflection Length */}
                <FilterSection title="Reflection Length">
                  <CheckboxItem
                    label="Short: under 150 words"
                    checked={localFilters.reflectionLength.short}
                    onChange={(checked) =>
                      updateLocalFilters("reflectionLength", "short", checked)
                    }
                  />
                  <CheckboxItem
                    label="Medium: 150-300 words"
                    checked={localFilters.reflectionLength.medium}
                    onChange={(checked) =>
                      updateLocalFilters("reflectionLength", "medium", checked)
                    }
                  />
                  <CheckboxItem
                    label="Extended: 300+ words"
                    checked={localFilters.reflectionLength.extended}
                    onChange={(checked) =>
                      updateLocalFilters(
                        "reflectionLength",
                        "extended",
                        checked
                      )
                    }
                  />
                </FilterSection>
              </div>

              {/* Right Column */}
              <div>
                {/* Quality Range */}
                <FilterSection title="Quality Range">
                  <CheckboxItem
                    label="High Quality (7-10)"
                    checked={localFilters.qualityRange.highQuality}
                    onChange={(checked) =>
                      updateLocalFilters("qualityRange", "highQuality", checked)
                    }
                  />
                  <CheckboxItem
                    label="Moderate Quality (4-6)"
                    checked={localFilters.qualityRange.moderateQuality}
                    onChange={(checked) =>
                      updateLocalFilters(
                        "qualityRange",
                        "moderateQuality",
                        checked
                      )
                    }
                  />
                  <CheckboxItem
                    label="Early Reflection (1-3)"
                    checked={localFilters.qualityRange.earlyReflection}
                    onChange={(checked) =>
                      updateLocalFilters(
                        "qualityRange",
                        "earlyReflection",
                        checked
                      )
                    }
                  />
                </FilterSection>

                {/* Theme / Tag */}
                <FilterSection title="Theme / Tag">
                  <CheckboxItem
                    label="Stress"
                    checked={localFilters.themeTag.stress}
                    onChange={(checked) =>
                      updateLocalFilters("themeTag", "stress", checked)
                    }
                  />
                  <CheckboxItem
                    label="Calm"
                    checked={localFilters.themeTag.calm}
                    onChange={(checked) =>
                      updateLocalFilters("themeTag", "calm", checked)
                    }
                  />
                  <CheckboxItem
                    label="Relationships"
                    checked={localFilters.themeTag.relationships}
                    onChange={(checked) =>
                      updateLocalFilters("themeTag", "relationships", checked)
                    }
                  />
                  <CheckboxItem
                    label="Work"
                    checked={localFilters.themeTag.work}
                    onChange={(checked) =>
                      updateLocalFilters("themeTag", "work", checked)
                    }
                  />
                  <CheckboxItem
                    label="Healing"
                    checked={localFilters.themeTag.healing}
                    onChange={(checked) =>
                      updateLocalFilters("themeTag", "healing", checked)
                    }
                  />
                  <CheckboxItem
                    label="Gratitude"
                    checked={localFilters.themeTag.gratitude}
                    onChange={(checked) =>
                      updateLocalFilters("themeTag", "gratitude", checked)
                    }
                  />
                  <CheckboxItem
                    label="Change"
                    checked={localFilters.themeTag.change}
                    onChange={(checked) =>
                      updateLocalFilters("themeTag", "change", checked)
                    }
                  />
                  <CheckboxItem
                    label="Loss"
                    checked={localFilters.themeTag.loss}
                    onChange={(checked) =>
                      updateLocalFilters("themeTag", "loss", checked)
                    }
                  />
                  <CheckboxItem
                    label="Growth"
                    checked={localFilters.themeTag.growth}
                    onChange={(checked) =>
                      updateLocalFilters("themeTag", "growth", checked)
                    }
                  />
                  <CheckboxItem
                    label="Other"
                    checked={localFilters.themeTag.other}
                    onChange={(checked) =>
                      updateLocalFilters("themeTag", "other", checked)
                    }
                  />
                </FilterSection>
              </div>
            </div>
          </div>

          {/* Date Picker Sidebar */}
          {localFilters.date.customDateRange && (
            <div className="w-80 bg-gray-50 border-l border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Custom Date Range
              </h3>

              {/* Selected Date Range Display */}
              <div className="mb-4 p-3 bg-white rounded-lg border border-gray-200">
                <p className="text-sm text-gray-600">Selected Range:</p>
                <p className="font-medium text-gray-900">
                  {selectedStartDate && selectedEndDate
                    ? `${selectedStartDate.format(
                        "MMM D, YYYY"
                      )} - ${selectedEndDate.format("MMM D, YYYY")}`
                    : selectedStartDate
                    ? `${selectedStartDate.format(
                        "MMM D, YYYY"
                      )} - Select end date`
                    : "Select start date"}
                </p>
                {(selectedStartDate || selectedEndDate) && (
                  <button
                    onClick={() => {
                      setSelectedStartDate(null);
                      setSelectedEndDate(null);
                    }}
                    className="mt-2 text-xs text-red-500 hover:text-red-700">
                    Clear selection
                  </button>
                )}
              </div>

              <div className="bg-white rounded-lg p-4 border border-gray-200">
                {/* Month Navigation */}
                <div className="flex items-center justify-between mb-4">
                  <button
                    onClick={prevMonth}
                    className="p-1 hover:bg-gray-100 rounded">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path
                        d="M10 12L6 8l4-4"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                  <h4 className="font-medium text-gray-900">
                    {currentMonth.format("MMMM YYYY")}
                  </h4>
                  <button
                    onClick={nextMonth}
                    className="p-1 hover:bg-gray-100 rounded">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path
                        d="M6 4l4 4-4 4"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                </div>

                {/* Calendar Grid */}
                <div className="grid grid-cols-7 gap-1 text-center text-xs mb-2">
                  {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                    (day) => (
                      <div key={day} className="py-2 text-gray-500 font-medium">
                        {day}
                      </div>
                    )
                  )}
                </div>

                <div className="grid grid-cols-7 gap-1 text-center text-sm">
                  {calendarDays.map(
                    ({ day, isCurrentMonth, monthOffset }, index) => {
                      const date = currentMonth
                        .add(monthOffset, "month")
                        .date(day);
                      const isInRange = isDateInRange(day);
                      const isStart = isStartDate(day) && monthOffset === 0;
                      const isEnd = isEndDate(day) && monthOffset === 0;
                      const isToday = date.isSame(dayjs(), "day");

                      return (
                        <button
                          key={index}
                          onClick={() => isCurrentMonth && handleDateClick(day)}
                          disabled={!isCurrentMonth}
                          className={`py-2 relative ${
                            !isCurrentMonth
                              ? "text-gray-300 cursor-not-allowed"
                              : "cursor-pointer hover:bg-gray-100"
                          } ${
                            isToday && !isInRange
                              ? "border border-blue-500"
                              : ""
                          } ${
                            isStart || isEnd
                              ? "bg-[#7591B0] text-white rounded-full"
                              : ""
                          } ${
                            isInRange && !isStart && !isEnd ? "bg-blue-50" : ""
                          }`}>
                          {day}
                         
                         
                        </button>
                      );
                    }
                  )}
                </div>

                {/* Quick Selection Buttons */}
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    onClick={() => {
                      const today = dayjs();
                      setSelectedStartDate(today.subtract(7, "day"));
                      setSelectedEndDate(today);
                    }}
                    className="text-xs px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded">
                    Last 7 days
                  </button>
                  <button
                    onClick={() => {
                      const today = dayjs();
                      setSelectedStartDate(today.subtract(30, "day"));
                      setSelectedEndDate(today);
                    }}
                    className="text-xs px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded">
                    Last 30 days
                  </button>
                  <button
                    onClick={() => {
                      const today = dayjs();
                      setSelectedStartDate(today.startOf("month"));
                      setSelectedEndDate(today.endOf("month"));
                    }}
                    className="text-xs px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded">
                    This month
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 bg-gray-50">
          <button
            onClick={clearAllFilters}
            className="text-gray-600 hover:text-gray-800 font-medium transition-colors">
            Clear All
          </button>
          <div className="flex space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors">
              Cancel
            </button>
            <button
              onClick={applyFilters}
              className="px-4 py-2 bg-[#7591B0] text-white rounded-lg hover:bg-[#6580a0] transition-colors">
              Apply Filters
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FilterModal;
