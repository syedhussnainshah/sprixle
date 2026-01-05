import { calculateStreak, getStreakDisplayText, getStreakMotivation } from './streakCalculation';

// Mock dates for testing
const createDate = (daysAgo: number): string => {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString();
};

describe('Streak Calculation', () => {
  test('should return 0 streak for empty responses', () => {
    const result = calculateStreak([]);
    expect(result.currentStreak).toBe(0);
    expect(result.longestStreak).toBe(0);
  });

  test('should calculate streak for consecutive days', () => {
    const responses = [
      createDate(2), // 2 days ago
      createDate(1), // 1 day ago
      createDate(0), // today
    ];
    
    const result = calculateStreak(responses);
    expect(result.currentStreak).toBe(3);
    expect(result.longestStreak).toBe(3);
  });

  test('should reset streak when there is a gap', () => {
    const responses = [
      createDate(5), // 5 days ago
      createDate(4), // 4 days ago
      createDate(2), // 2 days ago (gap of 1 day)
      createDate(1), // 1 day ago
      createDate(0), // today
    ];
    
    const result = calculateStreak(responses);
    expect(result.currentStreak).toBe(3); // last 3 days
    expect(result.longestStreak).toBe(3); // longest consecutive is 3
  });

  test('should handle single response today', () => {
    const responses = [createDate(0)]; // today only
    
    const result = calculateStreak(responses);
    expect(result.currentStreak).toBe(1);
    expect(result.longestStreak).toBe(1);
  });

  test('should handle response from yesterday but not today', () => {
    const responses = [createDate(1)]; // yesterday only
    
    const result = calculateStreak(responses);
    expect(result.currentStreak).toBe(0); // no response today
    expect(result.longestStreak).toBe(1);
  });

  test('should calculate longest streak correctly', () => {
    const responses = [
      createDate(10), // 10 days ago
      createDate(9),  // 9 days ago
      createDate(8),  // 8 days ago
      createDate(6),  // 6 days ago (gap)
      createDate(5),  // 5 days ago
      createDate(4),  // 4 days ago
      createDate(2),  // 2 days ago (gap)
      createDate(1),  // 1 day ago
      createDate(0),  // today
    ];
    
    const result = calculateStreak(responses);
    expect(result.currentStreak).toBe(2); // last 2 days
    expect(result.longestStreak).toBe(3); // longest consecutive is 3 (days 8-10)
  });
});

describe('Streak Display Text', () => {
  test('should return correct display text for different streak values', () => {
    expect(getStreakDisplayText(0)).toBe('Start your streak!');
    expect(getStreakDisplayText(1)).toBe('🔥 1 day');
    expect(getStreakDisplayText(5)).toBe('🔥 5 days');
    expect(getStreakDisplayText(100)).toBe('🔥 100 days');
  });
});

describe('Streak Motivation', () => {
  test('should return appropriate motivation messages', () => {
    expect(getStreakMotivation(0)).toBe('Begin your reflection journey today!');
    expect(getStreakMotivation(1)).toBe('Great start! Keep it going tomorrow.');
    expect(getStreakMotivation(5)).toBe("You're building a great habit!");
    expect(getStreakMotivation(15)).toBe("Amazing consistency! You're on fire!");
    expect(getStreakMotivation(50)).toBe("Incredible dedication! You're unstoppable!");
    expect(getStreakMotivation(150)).toBe("Legendary! You're a reflection master!");
  });
}); 