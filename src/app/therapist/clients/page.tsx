"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { DashboardLayout } from "@/components";
import { JournalEntryModal } from "@/components/ui/JournalEntryModal";
import { PrivateNoteModal } from "@/components/ui/PrivateNoteModal";
import { useToast } from "@/components/ui";
import {
  useClientJournalEntries,
  type JournalEntry,
} from "@/hooks/useClientJournalEntries";
import { useClientProfile } from "@/hooks/useClientProfile";
import { getClientActivityData } from "@/utils/helper";
import { createClient } from "@/utils/supabase/client";
import type { ToneDataPoint, AiInsights, Emotion } from "@/types/dashboard";
import { useAuth } from "@/contexts/AuthContext";
import TabContent from "@/components/therapist/client/TabContent";
import { Header } from "@/components/therapist/client/Header";
import { ClientStatCards } from "@/components/therapist/client/ClientStatCards";
import { Tabs } from "@/components/therapist/client/Tabs";
import { ProcessingLoader } from "@/components/ui/Loader";

// Helper function to validate UUID
const isValidUUID = (str: string): boolean => {
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(str);
};

const TONE_COLORS: Record<string, string> = {
  hopeful: "bg-[#1A98D8] text-[#FFFFFF]",
  reflective: "bg-[#1DAC57] text-[#FFFFFF]",
  anxious: "bg-[#D98710] text-[#FFFFFF]",
  positive: "bg-[#1DAC57] text-white",
  grateful: "bg-purple-100 text-purple-800",
  negative: "bg-[#EF4444] text-white",
  neutral: "bg-[#F1F1F2] text-gray-800",
};

interface SupabaseJournalingRow {
  created_at: string;
  ai_insights: string | AiInsights | null;
}

interface JournalActivity {
  [key: string]: number; // date -> activity level (0-4)
}

const ClientProfile = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();
  const { user } = useAuth();
  const { showToast } = useToast();

  // State
  const [activeTab, setActiveTab] = useState("overview");
  const [feedbackText, setFeedbackText] = useState("");
  const [sendingFeedback, setSendingFeedback] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<JournalEntry | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activityData, setActivityData] = useState<JournalActivity>({});
  const [chartData, setChartData] = useState<ToneDataPoint[]>([]);
  const [flaggingEntry, setFlaggingEntry] = useState(false);
  const [isFlagged, setIsFlagged] = useState(false);
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
  const [selectedEntryForNote, setSelectedEntryForNote] =
    useState<JournalEntry | null>(null);

  // Get client ID from URL params - DON'T use fallback for UUID
  const clientId = searchParams.get("id");

  // Use dynamic client profile hook
  const {
    clientData,
    loading: loadingClient,
    error: clientError,
    refetch: refetchClientData,
  } = useClientProfile(clientId || undefined);

  const {
    entries: journalEntries,
    loading: entriesLoading,
    error: entriesError,
    refetch: refetchJournalEntries,
  } = useClientJournalEntries(clientId || undefined, clientData?.timezone, 10);

  const isValidClientId = useMemo(
    () => clientId && isValidUUID(clientId),
    [clientId]
  );

  // Effects
  useEffect(() => {
    if (!isValidClientId) {
      router.push("/therapist/dashboard");
    }
  }, [isValidClientId, router]);

  useEffect(() => {
    const fetchActivity = async () => {
      if (!clientId || !clientData?.timezone) return;

      try {
        const activity = await getClientActivityData(
          clientId,
          clientData.timezone
        );
        setActivityData(activity);
      } catch (error) {
        console.error("Error fetching activity data:", error);
      }
    };

    fetchActivity();
  }, [clientId, clientData?.timezone]);

  // Event handlers
  const handleEntryClick = useCallback(
    async (entry: JournalEntry) => {
      setSelectedEntry(entry);

      if (user?.id) {
        try {
          const { data: flagData } = await supabase
            .from("therapist_client_journaling_action")
            .select("flagged")
            .eq("therapist_id", user.id)
            .eq("daily_journaling_id", entry.id)
            .eq("flagged", true)
            .single();

          setIsFlagged(!!flagData?.flagged);
        } catch (error) {
          console.warn("Error checking flag status:", error);
          setIsFlagged(false);
        }
      }
      setIsModalOpen(true);
    },
    [user?.id, supabase]
  );

  /**
   * Close the client modal and reset related UI state.
   *
   * This callback:
   * - sets the modal open flag to false,
   * - clears the currently selected entry, and
   * - resets the flagged state to false.
   *
   * Memoized with an empty dependency array so it provides a stable reference
   * (ensure the state setters used are stable, e.g. from React's useState).
   *
   * @returns void
   */
  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    setSelectedEntry(null);
    setIsFlagged(false);
  }, []);

  // const handleAddComment = useCallback(() => {
  //   setIsModalOpen(false);
  // }, []);

  const handleAddPrivateNote = useCallback(
    (entry: JournalEntry, event: React.MouseEvent) => {
      event.stopPropagation();
      setSelectedEntryForNote(entry);
      setIsNoteModalOpen(true);
    },
    []
  );

  const handleCloseNoteModal = useCallback(() => {
    setIsNoteModalOpen(false);
    setSelectedEntryForNote(null);
  }, []);

  /**
   * Handle flagging or unflagging the currently selected journaling entry for a client by the authenticated therapist.
   *
   * This asynchronous callback:
   * - Validates that a selected entry, authenticated user, and client ID are available.
   * - Sets a local "flagging"/loading state while the operation is in progress.
   * - If the entry is currently flagged (isFlagged === true):
   *   - Deletes the corresponding record from the "therapist_client_journaling_action" table
   *     where therapist_id = user.id and daily_journaling_id = selectedEntry.id.
   *   - Updates local state to reflect the unflagged status and shows a success toast.
   * - If the entry is not currently flagged:
   *   - Checks if a flag record already exists (ignoring PostgREST "no rows" code PGRST116).
   *   - If already flagged, updates local state and shows an info toast (no DB write).
   *   - Otherwise, upserts a flag record (therapist_id, client_id, daily_journaling_id) with flagged = true
   *     using onConflict: "therapist_id,daily_journaling_id" to avoid duplicate records.
   *   - Updates local state to reflect the flagged status and shows a success toast.
   * - Handles Supabase errors by logging and showing an error toast.
   * - Ensures the loading state is cleared in the finally block regardless of success/failure.
   *
   * Side effects:
   * - Performs network requests to Supabase to read/insert/delete records in the
   *   "therapist_client_journaling_action" table.
   * - Calls UI helpers: setFlaggingEntry, setIsFlagged, and showToast.
   *
   * Concurrency/consistency notes:
   * - Uses POST/DELETE/upsert semantics on the server; upsert uses a composite conflict key
   *   to reduce the risk of duplicate flag records.
   * - Caller should ensure the provided dependencies are stable for useCallback to avoid
   *   unnecessary re-creations.
   *
   * @returns Promise<void> that resolves when the flag/unflag operation completes (or fails).
   */
  const handleFlagEntry = useCallback(async () => {
    if (!selectedEntry?.id || !user?.id || !clientId) {
      console.error("Missing required data for flagging entry");
      return;
    }

    setFlaggingEntry(true);

    try {
      if (isFlagged) {
        const { error } = await supabase
          .from("therapist_client_journaling_action")
          .delete()
          .eq("therapist_id", user.id)
          .eq("daily_journaling_id", selectedEntry.id);

        if (error) throw error;

        setIsFlagged(false);
        showToast({
          type: "success",
          title: "Success",
          message: "Flag removed successfully!",
        });
      } else {
        const { data: existingFlag, error: checkError } = await supabase
          .from("therapist_client_journaling_action")
          .select("flagged")
          .eq("therapist_id", user.id)
          .eq("daily_journaling_id", selectedEntry.id)
          .eq("flagged", true)
          .single();

        if (checkError && checkError.code !== "PGRST116") throw checkError;

        if (existingFlag?.flagged) {
          showToast({
            type: "info",
            title: "Already Flagged",
            message: "This entry is already flagged.",
          });
          setIsFlagged(true);
          return;
        }

        const { error } = await supabase
          .from("therapist_client_journaling_action")
          .upsert(
            {
              therapist_id: user.id,
              client_id: clientId,
              daily_journaling_id: selectedEntry.id,
              flagged: true,
              updated_at: new Date().toISOString(),
            },
            { onConflict: "therapist_id,daily_journaling_id" }
          )
          .select();

        if (error) throw error;

        setIsFlagged(true);
        showToast({
          type: "success",
          title: "Success",
          message: "Entry has been flagged successfully!",
        });
      }

      // REFETCH JOURNAL ENTRIES TO UPDATE BORDER COLORS
      await refetchJournalEntries();
    } catch (error) {
      console.error("Error with flag operation:", error);
      showToast({
        type: "error",
        title: "Error",
        message: "Failed to update flag. Please try again.",
      });
    } finally {
      setFlaggingEntry(false);
    }
  }, [
    selectedEntry?.id,
    user?.id,
    clientId,
    supabase,
    showToast,
    isFlagged,
    refetchJournalEntries, // Add this dependency
  ]);

  /**
   * Asynchronous callback that validates and sends therapist feedback for a client.
   *
   * Behavior:
   * - Verifies that feedbackText contains non-whitespace characters and that clientId and the authenticated user id exist.
   * - Sets a "sending" state flag while the operation is in progress.
   * - Inserts a record into the "therapist_messages" table via Supabase with the following fields:
   *   - therapist_id: current user id
   *   - client_id: provided clientId
   *   - message: trimmed feedbackText
   *   - message_type: "feedback"
   *   - created_at: ISO timestamp
   * - On successful insert, clears the feedbackText and displays a success toast.
   * - On failure, logs the error and displays an error toast.
   * - Always clears the "sending" state flag in a finally block.
   *
   * Notes:
   * - All errors are caught and handled locally (they are logged and surfaced to the user via toast); the promise does not rethrow.
   * - This function closes over external state and utilities: feedbackText, clientId, user?.id, supabase, showToast,
   *   setSendingFeedback, and setFeedbackText.
   *
   * @async
   * @returns {Promise<void>} Resolves when the send attempt completes (success or handled failure).
   */
  const handleSendMessageToClient = useCallback(async () => {
    if (!feedbackText.trim() || !clientId || !user?.id) return;

    setSendingFeedback(true);
    try {
      const { error } = await supabase
        .from("therapist_client_messages")
        .insert({
          therapist_id: user.id,
          client_id: clientId,
          sender_id: user.id,
          receiver_id: clientId,
          message: feedbackText.trim(),
          is_read: false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) throw error;

      setFeedbackText("");
      showToast({
        type: "success",
        title: "Success",
        message: "Message sent successfully!",
      });
    } catch (error) {
      console.error("Error sending message:", error);
      showToast({
        type: "error",
        title: "Error",
        message: "Failed to send message. Please try again.",
      });
    } finally {
      setSendingFeedback(false);
    }
  }, [feedbackText, clientId, user?.id, supabase, showToast]);

  const getToneBadgeColor = useCallback((tone: string): string => {
    return TONE_COLORS[tone.toLowerCase()] || "bg-gray-100 text-gray-800";
  }, []);

  const normalizeChartData = useCallback(
    (data: ToneDataPoint[]): ToneDataPoint[] => {
      const allEmotions = Array.from(
        new Set(
          data.flatMap((entry) =>
            Object.keys(entry).filter((k) => k !== "date")
          )
        )
      );

      return data.map((entry) => {
        const normalized: ToneDataPoint = { date: entry.date };
        allEmotions.forEach((emotion) => {
          normalized[emotion] = (entry[emotion] as number) ?? 0;
        });
        return normalized;
      });
    },
    []
  );

  useEffect(() => {
    const fetchToneData = async () => {
      if (!clientId) return;

      const { data, error } = await supabase
        .from("daily_journaling")
        .select("created_at, ai_insights")
        .eq("user_id", clientId)
        .eq("type", "USER")
        .eq("entry_tag", "DAILY_PROMPT")
        .order("created_at", { ascending: false })
        .limit(7);

      if (error) {
        console.error("Error fetching journaling data:", error);
        return;
      }

      const formatted: ToneDataPoint[] = (
        (data as SupabaseJournalingRow[]) ?? []
      )
        .map((entry) => {
          let insights: AiInsights | null = null;

          try {
            insights =
              typeof entry.ai_insights === "string"
                ? JSON.parse(entry.ai_insights)
                : entry.ai_insights;
          } catch (err) {
            console.warn("Failed to parse ai_insights:", err);
            return null;
          }

          if (!insights?.emotions) return null;

          const chartEntry: ToneDataPoint = {
            date: new Date(entry.created_at).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            }),
          };

          insights.emotions.forEach((e: Emotion) => {
            chartEntry[e.name] = e.percentage;
          });

          return chartEntry;
        })
        .filter((d): d is ToneDataPoint => d !== null)
        .reverse();

      const normalized = normalizeChartData(formatted);
      setChartData(normalized);
    };

    fetchToneData();
  }, [clientId, supabase, normalizeChartData]);

  // Early returns
  if (!isValidClientId) return null;

  if (loadingClient) return <LoadingState />;
  if (clientError)
    return <ErrorState error={clientError} onRetry={refetchClientData} />;
  if (!clientData) return <NoDataState />;

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-[#F7F9FC] px-6 py-8">
        <>
          {/* Header */}
          <div className="">
            <Header clientData={clientData} />
          </div>

          {/* Stats Cards */}
          <div className="mt-[20px]">
            <ClientStatCards clientData={clientData} />

            {/* Tabs */}
            <Tabs activeTab={activeTab} onTabChange={setActiveTab} />

            <div className="mt-[10px]">
              {/* Tab Content */}
              <TabContent
                activeTab={activeTab}
                journalEntries={journalEntries}
                entriesLoading={entriesLoading}
                entriesError={entriesError}
                activityData={activityData}
                chartData={chartData}
                feedbackText={feedbackText}
                onFeedbackChange={setFeedbackText}
                onSendMessage={handleSendMessageToClient}
                sendingFeedback={sendingFeedback}
                onEntryClick={handleEntryClick}
                onAddPrivateNote={handleAddPrivateNote}
                getToneBadgeColor={getToneBadgeColor}
              />
            </div>
          </div>
        </>
      </div>

      {/* Journal Entry Modal */}
      {selectedEntry && (
        <JournalEntryModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          date={selectedEntry.date}
          moodTag={selectedEntry.tone}
          qualityScore={selectedEntry.quality}
          prompt={selectedEntry.prompt}
          entryText={selectedEntry.content}
          aiReflection={selectedEntry.aiReflection}
          // onAddComment={handleAddComment}
          onFlagEntry={handleFlagEntry}
          flagging={flaggingEntry}
          isFlagged={isFlagged}
          showFlaggedButton={true}
        />
      )}

      {/* Private Note Modal */}
      {selectedEntryForNote && (
        <PrivateNoteModal
          isOpen={isNoteModalOpen}
          onClose={handleCloseNoteModal}
          journalEntryId={selectedEntryForNote.id}
          therapistId={user?.id || ""}
          entryDate={selectedEntryForNote.date}
          clientName={clientData?.name || "Client"}
        />
      )}
    </DashboardLayout>
  );
};

const LoadingState = () => (
  <div className="animate-pulse">
    <ProcessingLoader />
  </div>
);

const ErrorState = ({
  error,
  onRetry,
}: {
  error: string;
  onRetry: () => void;
}) => (
  <div className="text-center py-8">
    <p className="text-red-600 mb-2">Error loading client data</p>
    <p className="text-gray-600 mb-4">{error}</p>
    <div className="space-x-2">
      <button
        onClick={onRetry}
        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
        Retry
      </button>
      <button
        onClick={() => window.history.back()}
        className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700">
        Back to Dashboard
      </button>
    </div>
  </div>
);

const NoDataState = () => (
  <div className="text-center py-8">
    {/* <p className="text-gray-600">No client data available</p>
    <button
      onClick={() => window.history.back()}
      className="mt-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
      Back to Dashboard
    </button> */}
  </div>
);

export default ClientProfile;
