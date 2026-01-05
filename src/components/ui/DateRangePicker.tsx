"use client";
import React, { useState, useRef, useEffect } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import "@/styles/datepicker.css";
import dayjs from "dayjs";

export interface DateRange {
  startDate: Date | null;
  endDate: Date | null;
  label: string;
}

interface DateRangePickerProps {
  isOpen: boolean;
  onClose: () => void;
  onDateRangeChange: (range: DateRange) => void;
  currentRange?: DateRange;
}

const DateRangePicker: React.FC<DateRangePickerProps> = ({
  isOpen,
  onClose,
  onDateRangeChange,
  currentRange,
}) => {
  const [startDate, setStartDate] = useState<Date | null>(
    currentRange?.startDate || null
  );
  const [endDate, setEndDate] = useState<Date | null>(
    currentRange?.endDate || null
  );
  const [selectedPreset, setSelectedPreset] = useState<string>(
    currentRange?.label || ""
  );
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Preset date ranges
  const datePresets = [
    {
      label: "Today",
      value: "today",
      getRange: () => {
        const today = dayjs().startOf("day");
        return {
          startDate: today.toDate(),
          endDate: today.endOf("day").toDate(),
        };
      },
    },
    {
      label: "Yesterday",
      value: "yesterday",
      getRange: () => {
        const yesterday = dayjs().subtract(1, "day").startOf("day");
        return {
          startDate: yesterday.toDate(),
          endDate: yesterday.endOf("day").toDate(),
        };
      },
    },
    {
      label: "This Week",
      value: "thisWeek",
      getRange: () => {
        const startOfWeek = dayjs().startOf("isoWeek");
        const endOfWeek = dayjs().endOf("isoWeek");
        return {
          startDate: startOfWeek.toDate(),
          endDate: endOfWeek.toDate(),
        };
      },
    },
    {
      label: "Last Week",
      value: "lastWeek",
      getRange: () => {
        const startOfLastWeek = dayjs().subtract(1, "week").startOf("isoWeek");
        const endOfLastWeek = dayjs().subtract(1, "week").endOf("isoWeek");
        return {
          startDate: startOfLastWeek.toDate(),
          endDate: endOfLastWeek.toDate(),
        };
      },
    },
    {
      label: "This Month",
      value: "thisMonth",
      getRange: () => {
        const startOfMonth = dayjs().startOf("month");
        const endOfMonth = dayjs().endOf("month");
        return {
          startDate: startOfMonth.toDate(),
          endDate: endOfMonth.toDate(),
        };
      },
    },
    {
      label: "Last Month",
      value: "lastMonth",
      getRange: () => {
        const startOfLastMonth = dayjs().subtract(1, "month").startOf("month");
        const endOfLastMonth = dayjs().subtract(1, "month").endOf("month");
        return {
          startDate: startOfLastMonth.toDate(),
          endDate: endOfLastMonth.toDate(),
        };
      },
    },
    {
      label: "Last 30 Days",
      value: "last30Days",
      getRange: () => {
        const thirtyDaysAgo = dayjs().subtract(30, "day").startOf("day");
        const today = dayjs().endOf("day");
        return {
          startDate: thirtyDaysAgo.toDate(),
          endDate: today.toDate(),
        };
      },
    },
    {
      label: "Last 90 Days",
      value: "last90Days",
      getRange: () => {
        const ninetyDaysAgo = dayjs().subtract(90, "day").startOf("day");
        const today = dayjs().endOf("day");
        return {
          startDate: ninetyDaysAgo.toDate(),
          endDate: today.toDate(),
        };
      },
    },
  ];

  // Handle click outside to close
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose]);

  const handlePresetClick = (preset: (typeof datePresets)[0]) => {
    const range = preset.getRange();
    setStartDate(range.startDate);
    setEndDate(range.endDate);
    setSelectedPreset(preset.value);
  };

  const handleApply = () => {
    if (startDate) {
      // For single date selections (when endDate is null or same as startDate)
      const isSingleDate = !endDate || dayjs(startDate).isSame(dayjs(endDate), "day");

      let finalStartDate = startDate;
      let finalEndDate = endDate || startDate;

      // For single date selections, ensure we use the exact date without timezone issues
      if (isSingleDate) {
        // Use the selected date as-is for start of day
        finalStartDate = dayjs(startDate).startOf("day").toDate();
        finalEndDate = dayjs(startDate).endOf("day").toDate();
      } else {
        // For date ranges, use start of first day and end of last day
        finalStartDate = dayjs(startDate).startOf("day").toDate();
        finalEndDate = dayjs(endDate).endOf("day").toDate();
      }

      const range: DateRange = {
        startDate: finalStartDate,
        endDate: finalEndDate,
        label: selectedPreset
          ? datePresets.find((p) => p.value === selectedPreset)?.label || "Custom"
          : isSingleDate
          ? dayjs(startDate).format("MMM D, YYYY")
          : `${dayjs(startDate).format("MMM D")} - ${dayjs(endDate).format("MMM D, YYYY")}`,
      };

      console.log("DateRangePicker - Applying range:", {
        originalStart: startDate,
        originalEnd: endDate,
        finalStart: finalStartDate,
        finalEnd: finalEndDate,
        label: range.label,
      });

      onDateRangeChange(range);
      onClose();
    }
  };

  const handleClear = () => {
    setStartDate(null);
    setEndDate(null);
    setSelectedPreset("");
    onDateRangeChange({
      startDate: null,
      endDate: null,
      label: "All Time",
    });
    onClose();
  };

  const formatDateRange = () => {
    if (!startDate) return "Select dates";
    if (!endDate || dayjs(startDate).isSame(dayjs(endDate), "day")) {
      return dayjs(startDate).format("MMM D, YYYY");
    }
    return `${dayjs(startDate).format("MMM D")} - ${dayjs(endDate).format(
      "MMM D, YYYY"
    )}`;
  };

  if (!isOpen) return null;

  return (
    <div
      ref={dropdownRef}
      className="absolute top-full right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-50 w-80"
    >
      <div className="p-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-medium text-gray-900">Select Date Range</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path
                d="M12 4L4 12M4 4L12 12"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {/* Presets */}
          <div className="space-y-1">
            <h4 className="text-sm font-medium text-gray-700 mb-2">
              Quick Select
            </h4>
            {datePresets.map((preset) => (
              <button
                key={preset.value}
                onClick={() => handlePresetClick(preset)}
                className={`w-full text-left px-3 py-2 text-sm rounded-md transition-colors ${
                  selectedPreset === preset.value
                    ? "bg-[#7591B0] text-white"
                    : "hover:bg-gray-50 text-gray-700"
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          {/* Calendar */}
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-gray-700">Custom Range</h4>

            {/* Date Range Display */}
            <div className="p-2 bg-gray-50 rounded-md text-sm text-gray-600 text-center">
              {formatDateRange()}
            </div>

            {/* Start Date Picker */}
            <div>
              <label className="block text-xs text-gray-500 mb-1">From</label>
              <DatePicker
                selected={startDate}
                onChange={(date: Date | null) => {
                  setStartDate(date);
                  setSelectedPreset("");
                  // If end date is before start date, clear it
                  if (endDate && date && dayjs(date).isAfter(dayjs(endDate))) {
                    setEndDate(null);
                  }
                }}
                maxDate={new Date()}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-[#7591B0] focus:border-transparent"
                placeholderText="Start date"
                dateFormat="MMM d, yyyy"
              />
            </div>

            {/* End Date Picker */}
            <div>
              <label className="block text-xs text-gray-500 mb-1">To</label>
              <DatePicker
                selected={endDate}
                onChange={(date: Date | null) => {
                  setEndDate(date);
                  setSelectedPreset("");
                }}
                minDate={startDate ?? undefined}
                maxDate={new Date()}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-[#7591B0] focus:border-transparent"
                placeholderText="End date"
                dateFormat="MMM d, yyyy"
              />
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
          <button
            onClick={handleClear}
            className="flex-1 px-3 py-2 text-sm text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
          >
            Clear
          </button>
          <button
            onClick={handleApply}
            disabled={!startDate}
            className="flex-1 px-3 py-2 text-sm bg-[#7591B0] text-white rounded-md hover:bg-[#6580a0] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Apply
          </button>
        </div>
      </div>
    </div>
  );
};

export default DateRangePicker;
