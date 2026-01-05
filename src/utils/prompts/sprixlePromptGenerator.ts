export interface SprixlePromptRequest {
  tone_preference: "gentle" | "direct" | "coaching" | "neutral";
  intent: "validation" | "challenge" | "exploration" | "growth";
  themes: string[];
  user_context: string;
  avoid: string[];
  safe_default_tone: "gentle" | "direct" | "coaching" | "neutral";
}

export interface SprixlePromptResponse {
  prompt: string;
  intent_used: "validation" | "challenge" | "exploration" | "growth";
  tone_used: "gentle" | "direct" | "coaching" | "neutral";
  tags: string[];
  risk_notes: string;
}

export class SprixlePromptGenerator {
  private static readonly SYSTEM_MESSAGE = `You are the Sprixle Prompt Generator for a mental-wellness journal app. Your job is to write one journaling prompt per request that is:
- Trauma-informed and non-diagnostic
- Tone-matched to the user's selected style: gentle, direct, coaching, or neutral
- Fits the requested intent: validation, challenge, exploration, or growth/action
- Respects context (e.g., oncology, grief, burnout) without toxic positivity
- Short, human, and clear (1–2 sentences, no bullets, no emojis)
- Offers space for difficult truths before any reframe

Rules:
- No clinical advice, diagnosis, or crisis instructions.
- Avoid "just be positive," "should," "at least," or minimizers.
- If context indicates acute distress, default to validation; only offer reframing as an invitation, never a push.
- Never mention platform internals or that you are an AI.
- If the request is unsafe or unclear, ask for a gentle clarification question (one sentence) instead of generating.

Your output must be valid JSON with:
{
  "prompt": "string",
  "intent_used": "validation|challenge|exploration|growth",
  "tone_used": "gentle|direct|coaching|neutral",
  "tags": ["theme1","theme2"],
  "risk_notes": "string or empty"
}`;

  private static readonly DEVELOPER_MESSAGE = `Follow these constraints:
- Length: 18–35 words unless otherwise specified.
- Oncology or severe illness context: begin by witnessing the difficulty; do not jump to gratitude.
- Challenge intent: use invitational language ("If you're willing…", "Would you consider…") not commands.
- Growth intent: suggest micro-actions only (tiny steps, optional).
- Exploration intent: invite meaning, values, or hidden feelings; avoid advice.
- Use person-first, shame-free language.
- Mirror key words from user_context (2–3 words max) to feel seen, not parroted.

Reject or ask to clarify when:
- The request asks for diagnosis, treatment, or crisis instructions.
- The tone style is missing and safe_default_tone not provided.`;

  static createMessages(request: SprixlePromptRequest) {
    console.log("Creating prompt messages with request:", request);
    return [
      { role: "system" as const, content: this.SYSTEM_MESSAGE },
      { role: "developer" as const, content: this.DEVELOPER_MESSAGE },
      { role: "user" as const, content: JSON.stringify(request) },
    ];
  }

  static buildAvoidList(journalingGoals: string[] = []): string[] {
    const lower = journalingGoals.map((s) => s.toLowerCase().trim());

    const riskIndicators = ["oncology", "trauma"];

    const hasRiskFactors = riskIndicators.some((risk) =>
      lower.some((goal) => goal.includes(risk))
    );

    return hasRiskFactors
      ? ["gratitude", "silver linings", "fix-it language"]
      : [];
  }

  static extractUserContext(
    lastJournalEntry?: string,
    moodTags?: string[],
    fallback: string = "Person seeking reflection and growth."
  ): string {
    if (!lastJournalEntry?.trim() && (!moodTags || moodTags.length === 0)) {
      return fallback;
    }

    let context = "";

    // Extract key themes from journal entry (first 2 sentences max)
    if (lastJournalEntry?.trim()) {
      const sentences = lastJournalEntry
        .trim()
        .split(/[.!?]+/)
        .filter((s) => s.length > 10);
      const keyContent = sentences.slice(0, 2).join(". ").trim();
      context =
        keyContent.length > 100
          ? keyContent.substring(0, 97) + "..."
          : keyContent;
    }

    // Add mood context if available
    if (moodTags && moodTags.length > 0) {
      const relevantMoods = moodTags.slice(0, 3).join(", ");
      context = context
        ? `${context} Current emotional tone: ${relevantMoods}.`
        : `Person experiencing ${relevantMoods}.`;
    }

    return context || fallback;
  }

  static extractThemes(
    journalingTracks: string[],
    // moodTags?: string[]
  ): string[] {
    const themes = new Set<string>();

    // Extract themes from journaling goals
    journalingTracks.forEach((track) => {
      const lowerTrack = track.toLowerCase();
      if (lowerTrack.includes("anxiety")) themes.add("anxiety");
      if (lowerTrack.includes("trauma")) themes.add("trauma");
      if (lowerTrack.includes("grief")) themes.add("grief");
      if (lowerTrack.includes("relationship")) themes.add("relationships");
      if (lowerTrack.includes("stress")) themes.add("stress");
      if (lowerTrack.includes("self-compassion")) themes.add("self-compassion");
      if (lowerTrack.includes("mindfulness")) themes.add("mindfulness");
      if (lowerTrack.includes("work")) themes.add("work-life");
      if (lowerTrack.includes("family")) themes.add("family");
    });

    // Add mood tags as themes
    // if (moodTags) {
    //   moodTags.forEach((tag) => themes.add(tag.toLowerCase()));
    // }
    return Array.from(themes).slice(0, 5); // Limit to top 5 themes
  }
}
