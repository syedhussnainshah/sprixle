import dayjs from "dayjs";

export const formatDisplayDate = (timezone?: string): string => {
  const date = timezone ? dayjs().tz(timezone) : dayjs();
  return date.format("dddd, MMMM D, YYYY");
};

export const countWords = (text: string): number => {
  if (!text.trim()) return 0;
  return text.trim().split(/\s+/).filter((word) => word.length > 0).length;
};

export const calculateEffectiveJournalDate = (
  timezone?: string,
  currentLocalTime?: string
): string => {
  if (!timezone || !currentLocalTime) {
    return dayjs().utc().format("YYYY-MM-DD");
  }
  const nowLocal = dayjs(currentLocalTime).tz(timezone);
  const sevenAM = nowLocal.startOf("day").add(7, "hour");
  const effectiveDate = nowLocal.isBefore(sevenAM)
    ? nowLocal.subtract(1, "day")
    : nowLocal;
  return effectiveDate.format("YYYY-MM-DD");
};

export const updateURLParams = (screen?: string) => {
  if (typeof window === "undefined") return;
  
  const url = new URL(window.location.href);
  if (screen) {
    url.searchParams.set("screen", screen);
  } else {
    url.searchParams.delete("screen");
  }
  window.history.replaceState({}, "", url.toString());
};