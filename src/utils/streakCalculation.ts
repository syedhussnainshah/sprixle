import moment from "moment";

export interface StreakData {
  currentStreak: number;
  longestStreak: number;
}

/**
 * Calculate streak from daily journaling responses (Snapchat style)
 * @param responseDates Array of ISO dates when user responded to daily prompts
 * @returns Object with current and longest streak counts
 */
export function calculateStreak(responseDates: string[]): StreakData {
  if (!responseDates || responseDates.length === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  // Sort dates ascending
  const sortedDates = responseDates
    .map((d) => moment(d))
    .sort((a, b) => a.valueOf() - b.valueOf());

  let currentStreak = 1;
  let longestStreak = 1;

  for (let i = 1; i < sortedDates.length; i++) {
    const diffHours = sortedDates[i].diff(sortedDates[i - 1], "hours");

    if (diffHours <= 24) {
      // Continue streak
      currentStreak++;
    } else {
      // Break streak
      currentStreak = 1;
    }

    longestStreak = Math.max(longestStreak, currentStreak);
  }

  // Now check if current streak is still valid (i.e., last response within 24h of now)
  const lastResponse = sortedDates[sortedDates.length - 1];
  const hoursSinceLast = moment().diff(lastResponse, "hours");

  if (hoursSinceLast > 24) {
    currentStreak = 0; // Streak broken if no response within last 24h
  }

  return {
    currentStreak,
    longestStreak,
  };
}

/**
 * Get streak display text with emoji
 */
export function getStreakDisplayText(streak: number): string {
  if (streak === 0) return "Start your streak!";
  if (streak === 1) return "🔥 1 day";
  return `🔥 ${streak} days`;
}

/**
 * Get streak motivation message based on streak count
 */
export function getStreakMotivation(streak: number): string {
  if (streak === 0) return "Begin your reflection journey today!";
  if (streak === 1) return "Great start! Keep it going tomorrow.";
  if (streak < 7) return "You're building a great habit!";
  if (streak < 30) return "Amazing consistency! You're on fire!";
  if (streak < 100) return "Incredible dedication! You're unstoppable!";
  return "Legendary! You're a reflection master!";
}
