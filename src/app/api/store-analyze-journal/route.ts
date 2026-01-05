import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function POST(request: NextRequest) {
  const supabase = createClient();

  try {
    const { journalText, analysis, userId } = await request.json();

    // Validate input
    if (
      !journalText ||
      typeof journalText !== "string" ||
      journalText.trim().length < 10
    ) {
      return NextResponse.json(
        { error: "Invalid or missing journal text." },
        { status: 400 }
      );
    }

    if (!analysis || typeof analysis !== "object") {
      return NextResponse.json(
        { error: "Invalid or missing analysis data." },
        { status: 400 }
      );
    }

    const { tone = {}, tags = [], reflection = "" } = analysis;

    // Prepare insert payload
    const payload = {
      user_id: userId || null,
      content: journalText.trim(),
      type: "open",
      created_at: new Date().toISOString(),
      tone_score: tone,
      mood_tags: tags,
      ai_reflection: reflection,
      joy: tone.joy || 0,
      sadness: tone.sadness || 0,
      anger: tone.anger || 0,
      anxiety: tone.anxiety || 0,
    };

    // Insert into Supabase
    const { data, error } = await (await supabase)
      .from("journal_entries")
      .insert(payload)
      .select("id, created_at")
      .single();

    if (error) {
      console.error("Supabase insert error:", error);
      return NextResponse.json(
        { error: "Failed to store journal analysis", details: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, data });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unexpected error";
    console.error("Unhandled error:", err);
    return NextResponse.json(
      { error: "Unexpected server error", details: message },
      { status: 500 }
    );
  }
}
