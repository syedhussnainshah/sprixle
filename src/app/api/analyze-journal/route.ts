import { NextRequest, NextResponse } from "next/server";
import { OpenAI } from "openai";
import { analyzePrompt } from "@/utils/analyzePrompts";
import { beforeFirstColon } from "@/utils/helper";
import * as Sentry from "@sentry/nextjs";
import JSON5 from "json5";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const {
      message,
      selected_tone,
      selected_reflection,
      selected_track,
      response_depth,
      avoid,
      intent,
    } = await request.json();

    if (!message || message.length < 10) {
      return NextResponse.json(
        { error: "Message is too short" },
        { status: 400 }
      );
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: "OpenAI API key not configured" },
        { status: 500 }
      );
    }

    // create function for critical word count and reflection tier differences and depth_detailed and reflection tier offers based on response_depth
    const getResponseRequirements = (depth: string) => {
      let critical_word_count_requirement;
      let reflection_tier_differences;
      let depth_detailed;
      let reflection_tier_offers;

      if (depth.includes("short")) {
        critical_word_count_requirement =
          "- Short: Write EXACTLY 90 to 110 words. Count words after normalizing spaces (see rule 1.a). If not 90, regenerate internally before output. Avoid repetition entirely.";
        reflection_tier_differences =
          "- Short: Offers immediate validation and emotional grounding, one insight only. Aim for 6–7 sentences.";
        depth_detailed =
          "- depth_detailed: Write EXACTLY 190 to 220 words. Must add fresh conceptual depth (not a rephrase). Use 8–10 sentences.";
        reflection_tier_offers =
          "- Short: Brief, supportive, emotionally grounded validation.";
      } else if (depth === "moderate") {
        critical_word_count_requirement =
          "- Moderate: Write EXACTLY 140 to 160  words. Count words after normalizing spaces (see rule 1.a). If not 140, regenerate internally before output. Avoid repetition entirely.";
        reflection_tier_differences =
          "- Moderate: Expands emotional awareness while maintaining warmth and grounded tone. Aim for 8–9 sentences.";
        depth_detailed =
          "- depth_detailed: Write EXACTLY 190 to 220 words and offer fresh emotional context (not rephrased). Use 8–10 sentences.";
        reflection_tier_offers =
          "- Moderate: Deeper emotional understanding with reflective nuance.";
      } else if (depth === "detailed") {
        critical_word_count_requirement =
          "- Detailed: Write EXACTLY 190 to 220 words. Count words after normalizing spaces (see rule 1.a). If not 190, regenerate internally before output. Avoid repetition entirely.";
        reflection_tier_differences =
          "- Detailed: Comprehensive, emotionally nuanced exploration that deepens insight. Aim for 9–10 sentences.";
        depth_detailed =
          "- depth_detailed: Write EXACTLY 190 to 220 words (ABSOLUTE MINIMUM 190 by definition). Present new emotional depth and perspective (not a rephrasing). Use 8–10 sentences.";
        reflection_tier_offers =
          "- Detailed: Deep exploration fostering emotional understanding and self-awareness.";
      }

      return {
        critical_word_count_requirement,
        reflection_tier_differences,
        depth_detailed,
        reflection_tier_offers,
      };
    };

    const response_depth_value = beforeFirstColon(
      response_depth || "Short"
    ).toLowerCase();
    const {
      critical_word_count_requirement,
      reflection_tier_differences,
      depth_detailed,
      reflection_tier_offers,
    } = getResponseRequirements(response_depth_value);

    // Use the reusable analyzePrompt template
    const prompt = analyzePrompt
      .replace("{{JOURNAL_ENTRY}}", message)
      .replace("{{TONE}}", selected_tone || "None")
      .replace("{{REFLECTION}}", selected_reflection || "None")
      .replace("{{TRACK}}", selected_track || "None")
      .replace("{{INTENT}}", intent || "None")
      .replace("{{AVOID}}", avoid && avoid.length > 0 ? avoid : "None")
      .replace(
        "{{RESPONSE_DEPTH_KEY}}",
        response_depth_value.includes("short")
          ? "short"
          : response_depth_value || "short"
      )
      .replace(
        "{{CRITICAL_WORD_COUNT_REQUIREMENT}}",
        critical_word_count_requirement || ""
      )
      .replace(
        "{{REFLECTION_TIER_DIFFERENCES}}",
        reflection_tier_differences || ""
      )
      .replace("{{DEPTH_DETAILED}}", depth_detailed || "")
      .replace("{{REFLECTION_TIER_OFFERS}}", reflection_tier_offers || "");

    console.log("Using prompt:", prompt);
    Sentry.logger.info("analyze journal prompt", {
      journal_analyze_prompt: prompt,
      log_source: "analyze_journal_api",
    });
    const aiResponse = await openai.chat.completions.create({
      model: "gpt-4o",
      temperature: 0.3,
      messages: [{ role: "system", content: prompt }],
      response_format: { type: "json_object" }, // 👈 force JSON
    });
    Sentry.logger.info("analyze journal response", {
      log_source: "analyze_journal_api",
      response: aiResponse,
    });
    console.log("OpenAI response:", aiResponse);
    const result = extractJsonFromText(
      aiResponse.choices[0].message.content || ""
    );

    Sentry.logger.info("analyze journal parsed result", {
      log_source: "analyze_journal_api",
      parsed_response: result,
    });
    // Get token usage from OpenAI response
    const tokens_used =
      (aiResponse.usage?.prompt_tokens || 0) +
      (aiResponse.usage?.completion_tokens || 0);

    return NextResponse.json({ ...result, tokens_used });
  } catch (error: unknown) {
    console.error(error);
    return NextResponse.json(
      {
        error: "OpenAI error",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}

// Helper: Extract JSON from text
function extractJsonFromText(text: string): Record<string, unknown> {
  try {
    const match = text.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
    return match ? JSON5.parse(match[0]) : {};
  } catch (err) {
    console.warn("Failed to parse JSON:", err);
    return {};
  }
}
