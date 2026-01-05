import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/utils/supabase/client";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import { isEntryFlaggedById } from "@/utils/helper";

dayjs.extend(utc);
dayjs.extend(timezone);

export interface JournalEntry {
  id: string;
  date: string;
  content: string;
  tone: string;
  quality: number;
  prompt: string;
  aiReflection: string;
  isFlagged: boolean;
  created_at: string;
  privateNotesCount?: number;
}

// Helper function to validate UUID
const isValidUUID = (str: string): boolean => {
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(str);
};

export const useClientJournalEntries = (
  clientId?: string,
  timezone?: string,
  limit: number = 10
) => {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEntries = useCallback(async () => {
    if (!clientId) {
      setLoading(false);
      return;
    }

    if (!isValidUUID(clientId)) {
      setError("Invalid client ID format");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const supabase = createClient();

      // 1️⃣ Fetch user's journal entries
      const { data: userEntries, error: userError } = await supabase
        .from("daily_journaling")
        .select(
          `
        id,
        created_at,
        entry_content:prompt,
        ai_insights,
        parent_id
      `
        )
        .eq("user_id", clientId)
        .eq("type", "USER")
        .eq("entry_tag", "DAILY_PROMPT")
        .not("parent_id", "is", null)
        .order("created_at", { ascending: false })
        .limit(limit);

      if (userError) throw userError;

      if (!userEntries?.length) {
        setEntries([]);
        return;
      }

      // 2️⃣ Fetch AI prompts for those entries
      const aiPromptIds = userEntries.map((e) => e?.parent_id).filter(Boolean);
      const { data: aiPrompts, error: aiError } = await supabase
        .from("daily_journaling")
        .select("id, prompt")
        .in("id", aiPromptIds);

      if (aiError) throw aiError;

      const promptMap = new Map(aiPrompts?.map((p) => [p.id, p.prompt]) || []);

      // 3️⃣ Fetch private notes for these entries (for count)
      const entryIds = userEntries.map((e) => e.id);
      const { data: privateNotes, error: privateNotesError } = await supabase
        .from("therapist_private_notes")
        .select("journal_entry_id")
        .in("journal_entry_id", entryIds);

      if (privateNotesError) throw privateNotesError;

      // Count notes per entry
      const privateNoteCountMap = new Map<string, number>();
      privateNotes?.forEach((note) => {
        const id = note.journal_entry_id;
        privateNoteCountMap.set(id, (privateNoteCountMap.get(id) || 0) + 1);
      });

      // 4️⃣ Process and format entries
      const formattedEntries: JournalEntry[] = await Promise.all(
        userEntries.map(async (entry) => {
          let tone = "Neutral";
          let quality = 7;
          let aiReflection = "";

          try {
            if (entry.ai_insights) {
              const insights = JSON.parse(entry.ai_insights);
              tone = insights?.tone_label || "Neutral";
              quality = insights?.tone_score
                ? Math.round(insights.tone_score)
                : 7;
              aiReflection =
                insights?.reflection?.short ||
                insights?.reflection?.moderate ||
                insights?.reflection?.detailed ||
                "";
            }
          } catch (parseError) {
            console.warn("Error parsing AI insights:", parseError);
          }

          const entryDate = timezone
            ? dayjs(entry.created_at).tz(timezone)
            : dayjs(entry.created_at);

          const flagged = await isEntryFlaggedById(entry.id);
          const privateNoteCount = privateNoteCountMap.get(entry.id) || 0;

          return {
            id: entry.id,
            date: entryDate.format("YYYY-MM-DD"),
            content: entry.entry_content || "",
            tone: tone.charAt(0).toUpperCase() + tone.slice(1).toLowerCase(),
            quality,
            aiReflection,
            prompt: promptMap.get(entry.parent_id) || "This entry was a free-written reflection.",
            isFlagged: flagged,
            privateNotesCount: privateNoteCount, // ✅ Added private note count
            created_at: entry.created_at,
          };
        })
      );

      console.log("Formated Entries", formattedEntries);
      setEntries(formattedEntries);
    } catch (err) {
      console.error("Error fetching client journal entries:", err);
      setError(err instanceof Error ? err.message : "Failed to fetch entries");
    } finally {
      setLoading(false);
    }
  }, [clientId, timezone, limit]);

  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  // Add refetch function
  const refetch = useCallback(() => {
    fetchEntries();
  }, [fetchEntries]);

  return {
    entries,
    loading,
    error,
    refetch, // Add this refetch function
  };
};
