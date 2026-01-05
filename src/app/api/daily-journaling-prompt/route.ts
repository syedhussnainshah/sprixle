import { NextRequest, NextResponse } from "next/server";
import { OpenAI } from "openai";
import { supabaseAdmin } from "@/lib/supabase/client";
import { getUTCTimeZone } from "@/utils/helper";
import {
  SprixlePromptGenerator,
  SprixlePromptRequest,
  SprixlePromptResponse,
} from "@/utils/prompts/sprixlePromptGenerator";
import { RotationManager } from "@/utils/rotationLogic";
import * as Sentry from "@sentry/nextjs";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const { userId } = await request.json();
    if (!userId) {
      return NextResponse.json(
        { error: "Missing userId in request body" },
        { status: 400 }
      );
    }

    const supabase = supabaseAdmin;

    // Get user preferences and context in parallel
    const [intakeResult, contextResult] = await Promise.all([
      getUserIntake(supabase, userId),
      getUserContext(supabase, userId),
    ]);

    if (intakeResult.error || !intakeResult.data) {
      return NextResponse.json(
        { error: "User preferences not found" },
        { status: 404 }
      );
    }

    const intake = intakeResult.data;
    const userContext = contextResult.data;

    // Process preferences
    const tonePreferences = ensureArray(intake.communication_tone);
    const reflectionStyles = ensureArray(intake.reflection_style);
    const journalingTracks = ensureArray(intake.journaling_goals);

    if (!process.env.OPENAI_API_KEY || tonePreferences.length === 0) {
      return NextResponse.json({
        journalingPrompt:
          "Write about something meaningful to you today. (Note: Configuration incomplete)",
        selectedIntent: "validation",
        selectedTone: "gentle",
        error: "Configuration incomplete",
      });
    }

    // Apply rotation logic (get last values dynamically)
    const selectedIntent = RotationManager.getNextIntent(
      userContext.lastIntent
    );
    const selectedTone = RotationManager.getNextTone(
      tonePreferences,
      userContext.lastTone
    );
    const selectedReflection = RotationManager.rotateArray(
      reflectionStyles,
      userContext.lastReflection
    );
    const selectedTrack = RotationManager.rotateArray(
      journalingTracks,
      userContext.lastTrack
    );

    // Prepare data for OpenAI (not for database storage)
    const selectedThemes = RotationManager.selectRandomThemes(journalingTracks);
    const avoidList = SprixlePromptGenerator.buildAvoidList(journalingTracks);
    const contextText = SprixlePromptGenerator.extractUserContext(
      userContext.lastJournalEntry,
      userContext.moodTags
    );
    const splitedThemes = SprixlePromptGenerator.extractThemes(selectedThemes);

    // Create prompt request for OpenAI
    const promptRequest: SprixlePromptRequest = {
      tone_preference: selectedTone as
        | "gentle"
        | "direct"
        | "coaching"
        | "neutral",
      intent: selectedIntent,
      themes: splitedThemes,
      user_context: contextText,
      avoid: avoidList,
      safe_default_tone: RotationManager.getSafeDefaultTone(selectedThemes),
    };

    // Generate prompt with AI
    const messages = SprixlePromptGenerator.createMessages(promptRequest);
    Sentry.logger.info("daily journaling prompt message", {
      messages,
      log_source: "daily_journaling_prompt_api",
      user_id: userId,
    });
    const aiResponse = await openai.chat.completions.create({
      model: "gpt-4o",
      temperature: 0.7,
      messages,
    });

    const responseText = aiResponse.choices[0].message.content?.trim() || "";
    let parsedResponse: SprixlePromptResponse;

    try {
      parsedResponse = JSON.parse(responseText);
      Sentry.logger.info("daily journaling prompt response", {
        log_source: "daily_journaling_prompt_api",
        user_id: userId,
        response: parsedResponse,
      });
    } catch {
      // Fallback if AI doesn't return valid JSON
      parsedResponse = {
        prompt:
          "What's one thing on your mind today that deserves your attention?",
        intent_used: selectedIntent,
        tone_used: selectedTone as "gentle" | "direct" | "coaching" | "neutral",
        tags: selectedThemes,
        risk_notes: "",
      };
    }

    // Calculate tokens
    const tokens_used =
      (aiResponse.usage?.prompt_tokens || 0) +
      (aiResponse.usage?.completion_tokens || 0);

    // Save to database (only store selected_intent, not themes or avoid_list)
    const createdAtUtc = getUTCTimeZone(intake?.timezone);
    const { error: insertError } = await supabase
      .from("daily_journaling")
      .insert({
        user_id: userId,
        selected_tone: selectedTone,
        selected_reflection: selectedReflection,
        selected_track: selectedTrack,
        selected_intent: selectedIntent, // Only this new field is stored
        prompt: parsedResponse.prompt,
        type: "AI",
        entry_tag: "DAILY_PROMPT",
        tokens_used,
        tags: parsedResponse.tags,
        user_context: contextText,
        avoid: avoidList,
        theme: selectedThemes,
        created_at: createdAtUtc,
      });
    if (insertError) {
      console.error("Database insert error:", insertError);
      return NextResponse.json(
        { error: "Failed to save prompt", details: insertError.message },
        { status: 500 }
      );
    }

    // Return response including OpenAI data (but not stored in DB)
    return NextResponse.json({
      journalingPrompt: parsedResponse.prompt,
      selectedTone,
      selectedReflection,
      selectedTrack,
      selectedIntent,
      intentUsed: parsedResponse.intent_used,
      toneUsed: parsedResponse.tone_used,
      tags: parsedResponse.tags,
      riskNotes: parsedResponse.risk_notes,
      userContext: contextText,
      // These are included for debugging/logging but not stored
      avoidThemes: avoidList,
      selectedThemes,
      tokens_used,
    });
  } catch (error: unknown) {
    console.error("API Error:", error);
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { error: "Prompt generation failed", details: errorMessage },
      { status: 500 }
    );
  }
}

// Helper Functions
async function getUserIntake(supabase: typeof supabaseAdmin, userId: string) {
  return await supabase
    .from("client_intake")
    .select("communication_tone, reflection_style, journaling_goals, timezone")
    .eq("user_id", userId)
    .maybeSingle();
}

async function getUserContext(
  supabase: typeof supabaseAdmin,
  userId: string
): Promise<{
  data: {
    lastJournalEntry?: string;
    moodTags?: string[];
    lastIntent?: string;
    lastTone?: string;
    lastReflection?: string;
    lastTrack?: string;
  };
}> {
  // Get last entry to determine rotation values dynamically
  const { data: lastEntry } = await supabase
    .from("daily_journaling")
    .select(
      `
      prompt, 
      ai_insights, 
      selected_intent, 
      selected_tone, 
      selected_reflection, 
      selected_track
    `
    )
    .eq("user_id", userId)
    .eq("type", "USER")
    .eq("entry_tag", "DAILY_PROMPT")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  // Parse mood tags from AI insights
  let moodTags: string[] = [];
  if (lastEntry?.ai_insights) {
    try {
      const insights =
        typeof lastEntry.ai_insights === "string"
          ? JSON.parse(lastEntry.ai_insights)
          : lastEntry.ai_insights;
      moodTags = insights?.mood_tags || [];
    } catch {
      // Ignore parse errors
    }
  }

  return {
    data: {
      lastJournalEntry: lastEntry?.prompt,
      moodTags,
      lastIntent: lastEntry?.selected_intent,
      lastTone: lastEntry?.selected_tone,
      lastReflection: lastEntry?.selected_reflection,
      lastTrack: lastEntry?.selected_track,
    },
  };
}

function ensureArray(val: unknown): string[] {
  if (Array.isArray(val)) return val;
  if (typeof val === "string") {
    try {
      const parsed = JSON.parse(val);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      return val
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }
  return [];
}
