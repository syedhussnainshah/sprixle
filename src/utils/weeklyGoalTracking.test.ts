import {
  calculateWeeklyGoal,
  getWeeklyMotivation,
  getWeeklyProgressPercentage,
  getWeekStart,
  getWeekEnd,
} from "./weeklyGoalTracking";

// Mock dates for testing
const createDate = (daysAgo: number): string => {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString();
};

describe("Weekly Goal Tracking", () => {
  test("should calculate weekly goal for current week", () => {
    const responseDates = [
      createDate(0), // today
      createDate(1), // yesterday
      createDate(2), // 2 days ago
    ];

    const result = calculateWeeklyGoal(responseDates);

    expect(result.weeklyGoal).toBe(5);
    expect(result.weeklyCompleted).toBe(3);
    expect(result.isCompleted).toBe(false);
    expect(result.remainingDays).toBeGreaterThanOrEqual(0);
  });

  test("should mark weekly goal as completed when 5 responses", () => {
    const responseDates = [
      createDate(0), // today
      createDate(1), // yesterday
      createDate(2), // 2 days ago
      createDate(3), // 3 days ago
      createDate(4), // 4 days ago
    ];

    const result = calculateWeeklyGoal(responseDates);

    expect(result.weeklyGoal).toBe(5);
    expect(result.weeklyCompleted).toBe(5);
    expect(result.isCompleted).toBe(true);
  });

  test("should mark weekly goal as completed when more than 5 responses", () => {
    const responseDates = [
      createDate(0), // today
      createDate(1), // yesterday
      createDate(2), // 2 days ago
      createDate(3), // 3 days ago
      createDate(4), // 4 days ago
      createDate(5), // 5 days ago
    ];

    const result = calculateWeeklyGoal(responseDates);

    expect(result.weeklyGoal).toBe(5);
    expect(result.weeklyCompleted).toBe(6);
    expect(result.isCompleted).toBe(true);
  });

  test("should return 0 for empty responses", () => {
    const result = calculateWeeklyGoal([]);

    expect(result.weeklyGoal).toBe(5);
    expect(result.weeklyCompleted).toBe(0);
    expect(result.isCompleted).toBe(false);
  });

  test("should only count responses from current week", () => {
    const responseDates = [
      createDate(0), // today
      createDate(1), // yesterday
      createDate(8), // last week (should not count)
      createDate(9), // last week (should not count)
    ];

    const result = calculateWeeklyGoal(responseDates);

    expect(result.weeklyGoal).toBe(5);
    expect(result.weeklyCompleted).toBe(2); // Only today and yesterday
    expect(result.isCompleted).toBe(false);
  });
});

describe("Weekly Motivation Messages", () => {
  test("should return completion message when goal achieved", () => {
    const weeklyData = {
      weeklyGoal: 5,
      weeklyCompleted: 5,
      isCompleted: true,
      remainingDays: 2,
      weekStart: "",
      weekEnd: "",
    };

    const message = getWeeklyMotivation(weeklyData);
    expect(message).toContain("🎉 Weekly goal achieved");
  });

  test("should return encouragement for 1 remaining", () => {
    const weeklyData = {
      weeklyGoal: 5,
      weeklyCompleted: 4,
      isCompleted: false,
      remainingDays: 2,
      weekStart: "",
      weekEnd: "",
    };

    const message = getWeeklyMotivation(weeklyData);
    expect(message).toContain("Almost there! Just 1 more reflection");
  });

  test("should return general encouragement for multiple remaining", () => {
    const weeklyData = {
      weeklyGoal: 5,
      weeklyCompleted: 2,
      isCompleted: false,
      remainingDays: 3,
      weekStart: "",
      weekEnd: "",
    };

    const message = getWeeklyMotivation(weeklyData);
    expect(message).toContain("You have 3 reflections left this week");
  });
});

describe("Progress Percentage", () => {
  test("should calculate correct percentage", () => {
    const weeklyData = {
      weeklyGoal: 5,
      weeklyCompleted: 3,
      isCompleted: false,
      remainingDays: 2,
      weekStart: "",
      weekEnd: "",
    };

    const percentage = getWeeklyProgressPercentage(weeklyData);
    expect(percentage).toBe(60); // 3/5 * 100
  });

  test("should cap at 100%", () => {
    const weeklyData = {
      weeklyGoal: 5,
      weeklyCompleted: 7,
      isCompleted: true,
      remainingDays: 0,
      weekStart: "",
      weekEnd: "",
    };

    const percentage = getWeeklyProgressPercentage(weeklyData);
    expect(percentage).toBe(100);
  });

  test("should return 0 for no progress", () => {
    const weeklyData = {
      weeklyGoal: 5,
      weeklyCompleted: 0,
      isCompleted: false,
      remainingDays: 5,
      weekStart: "",
      weekEnd: "",
    };

    const percentage = getWeeklyProgressPercentage(weeklyData);
    expect(percentage).toBe(0);
  });
});

describe("Week Date Helpers", () => {
  test("should return Monday as week start", () => {
    const weekStart = getWeekStart();
    expect(weekStart.day()).toBe(1); // Monday = 1
  });

  test("should return Sunday as week end", () => {
    const weekEnd = getWeekEnd();
    expect(weekEnd.day()).toBe(0); // Sunday = 0
  });
});
