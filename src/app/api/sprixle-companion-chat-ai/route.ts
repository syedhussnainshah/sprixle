import { NextRequest, NextResponse } from "next/server";
import { OpenAI } from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const { message, journalEntry, summary, oldMessagesAndReplOfToday } =
      await request.json();
    console.log(" oldMessagesAndReplOfToday:", oldMessagesAndReplOfToday);
    if (!journalEntry || journalEntry.trim().length < 10) {
      return NextResponse.json(
        { error: "Journal entry is required and must be meaningful." },
        { status: 400 }
      );
    }

    if (!message || message.trim().length === 0) {
      return NextResponse.json(
        { error: "Message cannot be empty" },
        { status: 400 }
      );
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: "OpenAI API key not configured" },
        { status: 500 }
      );
    }

    // Build context for AI: user’s journal + optional summary/insight
    const context = `
      The user has written the following journal entry today:
      """${journalEntry}"""

      Additional insight/summary provided:
      """${summary || "No additional insight"}"""

      You are the user’s friendly AI companion. 
      Always keep your replies grounded in the journal entry and summary. 
      Do not bring in outside topics unrelated to this context. 
      Respond naturally and conversationally like a supportive friend.
    `;

    const aiResponse = await openai.chat.completions.create({
      model: "gpt-4o",
      temperature: 0.7,
      messages: [
        { role: "system", content: context },
        { role: "user", content: message },
      ],
    });

    const reply = aiResponse.choices[0].message.content;

    return NextResponse.json({
      reply,
      tokens_used:
        (aiResponse.usage?.prompt_tokens || 0) +
        (aiResponse.usage?.completion_tokens || 0),
    });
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
