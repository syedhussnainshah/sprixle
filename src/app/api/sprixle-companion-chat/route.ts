import { NextRequest, NextResponse } from "next/server";
import { OpenAI } from "openai";
import { getCompanionPrompts } from "@/utils/prompts/companionPrompt";
import { supabaseAdmin } from "@/lib/supabase/client";
import * as Sentry from "@sentry/nextjs";
import { beforeFirstColon } from "@/utils/helper";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Enhanced crisis detection with tier system
async function detectCrisisWithAI(message: string): Promise<{
  tier: 0 | 1 | 2 | 3;
  tierLabel: "none" | "indirect" | "ambiguous" | "explicit";
  isCrisis: boolean;
  confidence: number;
  triggerPhrases: string[];
  emotionalIndicators: string[];
  reasoning: string;
}> {
  const { crisisDetectionPrompt } = getCompanionPrompts("", "", "", "", undefined, undefined, message);
  
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      temperature: 0.1,
      messages: [
        { 
          role: "system", 
          content: crisisDetectionPrompt 
        },
        { 
          role: "user", 
          content: message 
        }
      ],
      response_format: { type: "json_object" }
    });

    const content = response.choices[0].message.content;
    if (!content) {
      throw new Error("No content in AI response");
    }

    try {
      const parsed = JSON.parse(content);
      
      // Validate and normalize the response
      const tier = Number(parsed.tier);
      const validTier = [0, 1, 2, 3].includes(tier) ? tier as 0 | 1 | 2 | 3 : 0;
      
      const validTierLabel = parsed.tierLabel === "explicit" ? "explicit" :
                           parsed.tierLabel === "ambiguous" ? "ambiguous" :
                           parsed.tierLabel === "indirect" ? "indirect" : "none";
      
      return {
        tier: validTier,
        tierLabel: validTierLabel,
        isCrisis: validTier >= 1,
        confidence: Math.min(100, Math.max(0, Number(parsed.confidence) || 0)),
        triggerPhrases: Array.isArray(parsed.triggerPhrases) 
          ? parsed.triggerPhrases.filter((p: string) => typeof p === "string").slice(0, 5)
          : [],
        emotionalIndicators: Array.isArray(parsed.emotionalIndicators)
          ? parsed.emotionalIndicators.filter((e: string) => typeof e === "string").slice(0, 5)
          : [],
        reasoning: typeof parsed.reasoning === "string" ? parsed.reasoning.substring(0, 500) : "No reasoning provided"
      };
    } catch (parseError) {
      console.error("Error parsing AI crisis detection:", parseError);
      // Fallback to basic analysis
      return {
        tier: 0,
        tierLabel: "none",
        isCrisis: false,
        confidence: 0,
        triggerPhrases: [],
        emotionalIndicators: [],
        reasoning: "Error in analysis: " + (parseError instanceof Error ? parseError.message : String(parseError))
      };
    }
  } catch (error) {
    console.error("Error in AI crisis detection:", error);
    return {
      tier: 0,
      tierLabel: "none",
      isCrisis: false,
      confidence: 0,
      triggerPhrases: [],
      emotionalIndicators: [],
      reasoning: "Error in analysis: " + (error instanceof Error ? error.message : String(error))
    };
  }
}

// Helper function to get crisis response based on tier and location
function getCrisisResponse(
  crisisTier: number, 
  intakeFormData?: { [key: string]: unknown }
): string {
  if (!intakeFormData) {
    return "I'm really concerned about what you're sharing. When someone expresses thoughts of harming themselves, it's important to reach out to a person or service that can offer immediate support. If you're in the United States, you can call or text 988 right now for confidential, immediate help.";
  }

  const currentlyLivingUSA = intakeFormData.currently_living_usa;
  const isUSAUser =
    currentlyLivingUSA === "yes" ||
    currentlyLivingUSA === "Yes" ||
    currentlyLivingUSA === "YES" ||
    currentlyLivingUSA === true ||
    currentlyLivingUSA === "true";

  if (!isUSAUser) {
    return "Thank you for sharing this. You deserve immediate support from someone who can help you stay safe. I cannot help in crisis situations, but you can find international crisis helplines here: https://www.opencounseling.com/suicide-hotlines.";
  }

  // Tier-based responses for US users
  switch (crisisTier) {
    case 3:
      return "I'm really concerned about what you're sharing. When someone expresses thoughts of harming themselves, it's important to reach out to a person or service that can offer immediate support. If you're in the United States, you can call or text 988 right now for confidential, immediate help.";
    
    case 2:
      return "Thank you for sharing this with me. When feelings become this heavy, it's important to connect with someone who can provide support right now. If you're in the United States, you can call or text 988 for immediate, confidential help.";
    
    case 1:
      return "I hear how much you're carrying right now. When things feel this overwhelming, connecting with support can make a difference. If you're in the United States, you can reach the 988 Lifeline at any time to talk with someone who understands.";
    
    default:
      return "I hear how much you're carrying right now. When things feel this overwhelming, connecting with support can make a difference. If you're in the United States, you can reach the 988 Lifeline at any time to talk with someone who understands.";
  }
}

export async function POST(request: NextRequest) {
  try {
    const {
      userId,
      recentEntries,
      chatCompanionPromptValues,
      message,
      journalEntry,
      summary,
      oldMessagesAndReplOfToday,
      todayJournalingID,
      intakeFormData,
    } = await request.json();

    const supabase = supabaseAdmin;

    // Validate required fields
    if (!userId) {
      return NextResponse.json(
        { error: "User ID is required" },
        { status: 400 }
      );
    }

    if (!message || message.trim().length === 0) {
      return NextResponse.json(
        { error: "Message cannot be empty" },
        { status: 400 }
      );
    }

    if (!journalEntry || journalEntry.trim().length < 10) {
      return NextResponse.json(
        { error: "Journal entry is required and must be meaningful." },
        { status: 400 }
      );
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: "OpenAI API key not configured" },
        { status: 500 }
      );
    }

    console.log("Message received in API:", { 
      message: message.substring(0, 100), 
      journalEntryLength: journalEntry.length,
      hasIntakeFormData: !!intakeFormData 
    });

    // 1. AI-BASED CRISIS DETECTION (Run first)
    const crisisAnalysis = await detectCrisisWithAI(message);
    console.log("Crisis Analysis Result:", {
      tier: crisisAnalysis.tier,
      tierLabel: crisisAnalysis.tierLabel,
      isCrisis: crisisAnalysis.isCrisis,
      confidence: crisisAnalysis.confidence,
      triggers: crisisAnalysis.triggerPhrases,
      reasoning: crisisAnalysis.reasoning
    });

    // Save user message to database
    const userMessageData = {
      user_id: userId,
      role: "user",
      content: message,
      created_at: new Date().toISOString(),
      daily_journaling_id: todayJournalingID || null,
      crisis_detected: crisisAnalysis.isCrisis,
      crisis_tier: crisisAnalysis.tier,
      crisis_tier_label: crisisAnalysis.tierLabel,
      crisis_confidence: crisisAnalysis.confidence,
      crisis_triggers: crisisAnalysis.triggerPhrases,
    };

    const { data: userMessageInsert, error: userMessageError } = await supabase
      .from("chat_messages")
      .insert(userMessageData)
      .select()
      .single();

    if (userMessageError) {
      console.error("Error saving user message:", userMessageError);
    }

    // 2. Log crisis detection if detected
    if (crisisAnalysis.isCrisis && crisisAnalysis.tier >= 1) {
      console.log(`[CRISIS DETECTED] Tier: ${crisisAnalysis.tier} (${crisisAnalysis.tierLabel}), Confidence: ${crisisAnalysis.confidence}%`);
      
      await supabase.from("crisis_safety_logs").insert({
        user_id: userId,
        trigger_phrase: crisisAnalysis.triggerPhrases.join(", "),
        template_used: `TIER_${crisisAnalysis.tier}`,
        crisis_tier: crisisAnalysis.tier,
        crisis_type: crisisAnalysis.tierLabel,
        confidence: crisisAnalysis.confidence,
        session_id: todayJournalingID,
        timestamp: new Date().toISOString(),
        analysis: crisisAnalysis,
        user_message: message,
      });

      // Get crisis response based on tier and intake form
      const crisisResponse = getCrisisResponse(crisisAnalysis.tier, intakeFormData);
      
      // Save AI crisis response to database
      const aiMessageData = {
        user_id: userId,
        role: "ai",
        content: crisisResponse,
        created_at: new Date().toISOString(),
        daily_journaling_id: todayJournalingID || null,
        is_crisis_response: true,
        crisis_detected: true,
        crisis_tier: crisisAnalysis.tier,
        crisis_tier_label: crisisAnalysis.tierLabel,
        crisis_response_sent: true
      };

      const { data: aiCrisisMessage, error: aiCrisisError } = await supabase
        .from("chat_messages")
        .insert(aiMessageData)
        .select()
        .single();

      if (aiCrisisError) {
        console.error("Error saving crisis response:", aiCrisisError);
      }

      // Return crisis response immediately
      return NextResponse.json({
        reply: crisisResponse,
        tokens_used: 0,
        messageId: aiCrisisMessage?.id || crypto.randomUUID(),
        isCrisis: true,
        crisisAnalysis: crisisAnalysis,
        requiresAcknowledgment: true,
        crisisTier: crisisAnalysis.tier,
        crisisResponseType: intakeFormData?.currently_living_usa ? "US" : "International"
      });
    }

    // 3. Continue with normal conversation if no crisis detected
    const getResponseRequirements = (depth: string) => {
      let depth_detailed;

      if (depth.includes("short")) {
        depth_detailed = `- Short: Response length should be between 60–110 words.`;
      } else if (depth === "moderate") {
        depth_detailed = `- Moderate: Response length should be between 110–160 words.`;
      } else if (depth === "detailed") {
        depth_detailed = `- Detailed: Response length should be between 160–220 words.`;
      }

      return {
        depth_detailed,
      };
    };
    
    const response_depth_value = beforeFirstColon(
      chatCompanionPromptValues?.depth || "Short"
    ).toLowerCase();

    const { depth_detailed } = getResponseRequirements(response_depth_value);

    const finalizeLengthResponse =
      message.trim().split(/\s+/).length <= 6
        ? "- Reply in 1–2 sentences, under 45 words total, and always end with exactly one short question."
        : depth_detailed;
    
    console.log("Response Depth:", response_depth_value);
    
    const formattedChatHistory = oldMessagesAndReplOfToday
      .map((msg: { sender: string; content: string }) => `${msg.sender === "user" ? "User" : "AI"}: ${msg.content}`)
      .join("\n");
    
    const { systemPrompt, userPrompt } = getCompanionPrompts(
      journalEntry,
      summary,
      recentEntries,
      formattedChatHistory,
      chatCompanionPromptValues,
      finalizeLengthResponse,
      message
    );
    
    Sentry.logger.info("companion chat prompts", {
      log_source: "companion_chat_api",
      user_id: userId,
      systemPromptLength: systemPrompt?.length,
      userPromptLength: userPrompt?.length,
    });

    // Send request to OpenAI for normal conversation
    const aiResponse = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      temperature: 0.7,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    });

    Sentry.logger.info("companion chat response", {
      log_source: "companion_chat_api",
      user_id: userId,
      responseTokens: aiResponse.usage?.total_tokens,
    });
    
    const reply = aiResponse.choices[0].message.content;
    const tokens_used = aiResponse.usage?.total_tokens || 0;

    // Save AI reply to database
    const aiMessageData = {
      user_id: userId,
      role: "ai",
      content: reply || "Sorry, I couldn't generate a response.",
      created_at: new Date().toISOString(),
      daily_journaling_id: todayJournalingID || null,
      is_crisis_response: false,
    };

    const { data: aiMessageInsert, error: aiMessageError } = await supabase
      .from("chat_messages")
      .insert(aiMessageData)
      .select()
      .single();

    if (aiMessageError) {
      console.error("Error saving AI message:", aiMessageError);
    }

    console.log("Normal chat response saved:", {
      userMessageId: userMessageInsert?.id,
      aiMessageId: aiMessageInsert?.id,
    });

    return NextResponse.json({
      reply: reply || "Sorry, I couldn't generate a response.",
      tokens_used,
      messageId: aiMessageInsert?.id,
      isCrisis: false,
      crisisAnalysis: crisisAnalysis,
      requiresAcknowledgment: false
    });

  } catch (error: unknown) {
    console.error("Error in companion chat API:", error);
    
    // Log error to Sentry
    Sentry.captureException(error);
    
    return NextResponse.json(
      {
        error: "Internal server error",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}