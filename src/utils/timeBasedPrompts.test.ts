import { 
  calculateTimeSuggestion, 
  generateTimeBasedPromptText, 
  calculateWritingDuration,
  TimeBasedPromptData 
} from './timeBasedPrompts';

describe('Time-Based Prompts', () => {
  describe('calculateTimeSuggestion', () => {
    test('should return no suggestion for null duration', () => {
      const result = calculateTimeSuggestion(null);
      
      expect(result.previousDuration).toBeNull();
      expect(result.suggestedDuration).toBeNull();
      expect(result.hasTimeSuggestion).toBe(false);
      expect(result.timeIncrement).toBe(2);
    });

    test('should return no suggestion for 0 duration', () => {
      const result = calculateTimeSuggestion(0);
      
      expect(result.previousDuration).toBeNull();
      expect(result.suggestedDuration).toBeNull();
      expect(result.hasTimeSuggestion).toBe(false);
    });

    test('should calculate suggestion for valid duration', () => {
      const result = calculateTimeSuggestion(3);
      
      expect(result.previousDuration).toBe(3);
      expect(result.suggestedDuration).toBe(5); // 3 + 2
      expect(result.hasTimeSuggestion).toBe(true);
      expect(result.timeIncrement).toBe(2);
    });

    test('should use custom time increment', () => {
      const result = calculateTimeSuggestion(5, 3);
      
      expect(result.previousDuration).toBe(5);
      expect(result.suggestedDuration).toBe(8); // 5 + 3
      expect(result.hasTimeSuggestion).toBe(true);
      expect(result.timeIncrement).toBe(3);
    });
  });

  describe('generateTimeBasedPromptText', () => {
    test('should return empty string for no suggestion', () => {
      const timeData: TimeBasedPromptData = {
        previousDuration: null,
        suggestedDuration: null,
        timeIncrement: 2,
        hasTimeSuggestion: false,
      };
      
      const text = generateTimeBasedPromptText(timeData);
      expect(text).toBe('');
    });

    test('should generate correct text for 1 minute', () => {
      const timeData: TimeBasedPromptData = {
        previousDuration: 1,
        suggestedDuration: 3,
        timeIncrement: 2,
        hasTimeSuggestion: true,
      };
      
      const text = generateTimeBasedPromptText(timeData);
      expect(text).toBe('Yesterday you wrote for 1 minute. Want to try going for 3 minutes today?');
    });

    test('should generate correct text for multiple minutes', () => {
      const timeData: TimeBasedPromptData = {
        previousDuration: 5,
        suggestedDuration: 7,
        timeIncrement: 2,
        hasTimeSuggestion: true,
      };
      
      const text = generateTimeBasedPromptText(timeData);
      expect(text).toBe('Yesterday you wrote for 5 minutes. Want to try going for 7 minutes today?');
    });
  });

  describe('calculateWritingDuration', () => {
    test('should calculate correct duration in minutes', () => {
      const startTime = Date.now();
      const endTime = startTime + (3 * 60 * 1000); // 3 minutes later
      
      const duration = calculateWritingDuration(startTime, endTime);
      expect(duration).toBe(3);
    });

    test('should round to nearest minute', () => {
      const startTime = Date.now();
      const endTime = startTime + (3.7 * 60 * 1000); // 3.7 minutes later
      
      const duration = calculateWritingDuration(startTime, endTime);
      expect(duration).toBe(4); // Rounded up
    });

    test('should return 0 for negative duration', () => {
      const startTime = Date.now();
      const endTime = startTime - 1000; // 1 second before
      
      const duration = calculateWritingDuration(startTime, endTime);
      expect(duration).toBe(0);
    });

    test('should return 0 for very short duration', () => {
      const startTime = Date.now();
      const endTime = startTime + (29 * 1000); // 29 seconds later
      
      const duration = calculateWritingDuration(startTime, endTime);
      expect(duration).toBe(0); // Less than 30 seconds rounds to 0
    });
  });
}); 