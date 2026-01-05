import { useState, useCallback, useMemo } from "react";
import dayjs from "dayjs";
import type { DateRange } from "@/components/ui/DateRangePicker";

export const useDateFilter = () => {
  const [dateRange, setDateRange] = useState<DateRange>({
    startDate: null,
    endDate: null,
    label: "All Time",
  });

  // Filter function that can be used with journal entries
  const filterByDateRange = useCallback(
    <T extends { created_at: string }>(items: T[]): T[] => {
      if (!dateRange.startDate) return items;

      return items.filter(item => {
        const itemDate = dayjs(item.created_at);
        const start = dayjs(dateRange.startDate).startOf('day');
        const end = dayjs(dateRange.endDate || dateRange.startDate).endOf('day');
        
        return itemDate.isAfter(start) && itemDate.isBefore(end) || 
               itemDate.isSame(start, 'day') || itemDate.isSame(end, 'day');
      });
    },
    [dateRange]
  );

  // Get date range for API queries
  const getDateRangeForQuery = useMemo(() => {
    if (!dateRange.startDate) return null;

    // Ensure we preserve the exact dates without additional timezone conversion
    const startDate = dayjs(dateRange.startDate);
    const endDate = dayjs(dateRange.endDate || dateRange.startDate);

    const result = {
      startDate: startDate.format('YYYY-MM-DDTHH:mm:ss.SSS[Z]'),
      endDate: endDate.format('YYYY-MM-DDTHH:mm:ss.SSS[Z]'),
    };

    console.log("useDateFilter - getDateRangeForQuery:", {
      originalStart: dateRange.startDate,
      originalEnd: dateRange.endDate,
      formattedStart: result.startDate,
      formattedEnd: result.endDate,
      label: dateRange.label
    });

    return result;
  }, [dateRange]);

  const isDateFiltered = useMemo(() => {
    return dateRange.startDate !== null;
  }, [dateRange.startDate]);

  const clearDateFilter = useCallback(() => {
    setDateRange({
      startDate: null,
      endDate: null,
      label: "All Time",
    });
  }, []);

  return {
    dateRange,
    setDateRange,
    filterByDateRange,
    getDateRangeForQuery,
    isDateFiltered,
    clearDateFilter,
  };
};