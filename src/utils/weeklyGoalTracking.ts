import moment from "moment";

export interface WeeklyGoalData {
  weeklyGoal: number; // Always 5
  weeklyCompleted: number;
  isCompleted: boolean;
  remainingDays: number;
  weekStart: string;
  weekEnd: string;
}

/**
 * Get the start of the current week (Monday) in UTC
 */
export function getWeekStart(): moment.Moment {
  return moment().utc().startOf("week").add(1, "day"); // Monday = 1, so add 1 to get Monday
}

/**
 * Get the end of the current week (Sunday) in UTC
 */
export function getWeekEnd(): moment.Moment {
  return moment().utc().endOf("week"); // Sunday
}

/**
 * Calculate weekly goal progress for the current week
 * @param responseDates Array of dates when user responded to daily prompts
 * @returns Weekly goal data
 */
export function calculateWeeklyGoal(responseDates: string[]): WeeklyGoalData {
  const weekStart = getWeekStart();
  const weekEnd = getWeekEnd();
  const weekStartISO = weekStart.toISOString();
  const weekEndISO = weekEnd.toISOString();

  // Filter responses within current week
  const weeklyResponses = responseDates.filter((date) => {
    const responseDate = moment(date);
    return responseDate.isBetween(weekStart, weekEnd, "day", "[]"); // inclusive
  });

  const weeklyCompleted = weeklyResponses.length;
  const weeklyGoal = 5; // Fixed goal of 5 responses per week
  const isCompleted = weeklyCompleted >= weeklyGoal;

  // Calculate remaining days in the week
  const today = moment().utc();
  const remainingDays = Math.max(0, weekEnd.diff(today, "days"));

  return {
    weeklyGoal,
    weeklyCompleted,
    isCompleted,
    remainingDays,
    weekStart: weekStartISO,
    weekEnd: weekEndISO,
  };
}

/**
 * Get motivational message based on weekly progress
 * @param weeklyData Weekly goal data
 * @returns Motivational message
 */
export function getWeeklyMotivation(weeklyData: WeeklyGoalData): string {
  const { weeklyCompleted, weeklyGoal, isCompleted, remainingDays } =
    weeklyData;

  if (isCompleted) {
    return "🎉 Weekly goal achieved! You're on fire this week!";
  }

  const remaining = weeklyGoal - weeklyCompleted;

  if (remaining === 1) {
    return "Almost there! Just 1 more reflection to complete your weekly goal.";
  }

  if (remainingDays === 0) {
    return `You have ${remaining} reflections left to complete your weekly goal.`;
  }

  return `You have ${remaining} reflections left this week (${remainingDays} days remaining).`;
}

/**
 * Get progress percentage for weekly goal
 * @param weeklyData Weekly goal data
 * @returns Percentage (0-100)
 */
export function getWeeklyProgressPercentage(
  weeklyData: WeeklyGoalData
): number {
  const { weeklyCompleted, weeklyGoal } = weeklyData;
  return Math.min((weeklyCompleted / weeklyGoal) * 100, 99.99);
}
