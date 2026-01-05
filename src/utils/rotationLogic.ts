export type RotatableOption = "validation" | "challenge" | "exploration" | "growth";
export type ToneOption = "gentle" | "direct" | "coaching" | "neutral";

export class RotationManager {
  private static readonly INTENT_OPTIONS: RotatableOption[] = [
    "validation", "challenge", "exploration", "growth"
  ];
  
  private static readonly TONE_ROTATION_MAP: Record<string, string> = {
    "gentle": "direct",
    "direct": "coaching", 
    "coaching": "neutral",
    "neutral": "gentle"
  };

  /**
   * Get next intent based on rotation logic from last entry
   */
  static getNextIntent(lastIntent?: string): RotatableOption {
    if (!lastIntent) return "validation"; // Default start
    
    const currentIndex = this.INTENT_OPTIONS.indexOf(lastIntent as RotatableOption);
    if (currentIndex === -1) return "validation";
    
    const nextIndex = (currentIndex + 1) % this.INTENT_OPTIONS.length;
    return this.INTENT_OPTIONS[nextIndex];
  }

  /**
   * Get next tone from available options with rotation preference
   */
  static getNextTone(
    availableTones: string[], 
    lastTone?: string
  ): string {
    if (!availableTones.length) return "gentle";
    if (availableTones.length === 1) return availableTones[0];
    
    if (!lastTone) return availableTones[0];
    
    const preferredNext = this.TONE_ROTATION_MAP[lastTone];
    if (preferredNext && availableTones.includes(preferredNext)) {
      return preferredNext;
    }
    
    const currentIndex = availableTones.indexOf(lastTone);
    if (currentIndex !== -1) {
      const nextIndex = (currentIndex + 1) % availableTones.length;
      return availableTones[nextIndex];
    }
    
    return availableTones[0];
  }

  /**
   * Rotate through array options
   */
  static rotateArray<T>(options: T[], lastSelected?: T): T {
    if (!options.length) throw new Error("Options array cannot be empty");
    if (options.length === 1) return options[0];
    if (!lastSelected) return options[0];
    
    const currentIndex = options.indexOf(lastSelected);
    if (currentIndex === -1) return options[0];
    
    const nextIndex = (currentIndex + 1) % options.length;
    return options[nextIndex];
  }

  /**
   * Randomly select 3 themes from journaling goals
   */
  static selectRandomThemes(journalingGoals: string[]): string[] {
    if (journalingGoals.length <= 3) return [...journalingGoals];
    
    const shuffled = [...journalingGoals].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, 3);
  }

  /**
   * Get safe default tone based on themes
   */
  static getSafeDefaultTone(themes: string[]): ToneOption {
    const riskThemes = ["trauma", "grief", "oncology", "loss", "crisis"];
    const hasRiskTheme = themes.some(theme => 
      riskThemes.some(risk => theme.toLowerCase().includes(risk))
    );
    
    return hasRiskTheme ? "gentle" : "neutral";
  }
}