"use client";

import React, { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { useToast } from "@/components/ui";

interface PrivateNote {
  id: string;
  note: string;
  created_at: string;
  updated_at: string;
}

interface PrivateNoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  journalEntryId: string;
  therapistId: string;
  entryDate: string;
  clientName: string;
}

export const PrivateNoteModal: React.FC<PrivateNoteModalProps> = ({
  isOpen,
  onClose,
  journalEntryId,
  therapistId,
  // entryDate,
  // clientName,
}) => {
  const [noteText, setNoteText] = useState("");
  const [existingNotes, setExistingNotes] = useState<PrivateNote[]>([]);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState<{
    isOpen: boolean;
    noteId: string | null;
  }>({ isOpen: false, noteId: null });
  const { showToast } = useToast();
  const supabase = createClient();

  // Load existing notes when modal opens
  useEffect(() => {
    const loadExistingNotes = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from("therapist_private_notes")
          .select("id, note, created_at, updated_at")
          .eq("therapist_id", therapistId)
          .eq("journal_entry_id", journalEntryId)
          .order("created_at", { ascending: false });

        if (error) {
          console.error("Error loading notes:", error);
          return;
        }

        if (data) {
          setExistingNotes(data);
        }
      } catch (error) {
        console.error("Error loading existing notes:", error);
      } finally {
        setLoading(false);
      }
    };

    if (isOpen && journalEntryId && therapistId) {
      loadExistingNotes();
    }
  }, [isOpen, journalEntryId, therapistId, supabase]);

  const handleSaveNote = async () => {
    if (!noteText.trim()) {
      showToast({
        type: "error",
        title: "Error",
        message: "Please enter a note before saving.",
      });
      return;
    }

    setSaving(true);
    try {
      const { data, error } = await supabase
        .from("therapist_private_notes")
        .insert({
          therapist_id: therapistId,
          journal_entry_id: journalEntryId,
          note: noteText.trim(),
          is_private: true,
          visible_to_ai: false,
        })
        .select();

      if (error) {
        console.error("Error saving note:", error);
        showToast({
          type: "error",
          title: "Error",
          message: "Failed to save note. Please try again.",
        });
        return;
      }

      showToast({
        type: "success",
        title: "Success",
        message: "Private note saved successfully!",
      });

      // Reload notes to show the newly added note
      if (data && data[0]) {
        setExistingNotes((prev) => [data[0], ...prev]);
      }

      // Clear the text area for next note
      setNoteText("");
    } catch (error) {
      console.error("Error saving note:", error);
      showToast({
        type: "error",
        title: "Error",
        message: "An unexpected error occurred. Please try again.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleClose = () => {
    setNoteText("");
    setExistingNotes([]);
    onClose();
  };

  const handleDeletePrivateNote = async (noteId: string) => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from("therapist_private_notes")
        .delete()
        .eq("id", noteId);
      if (error) {
        console.error("Error deleting note:", error);
        showToast({
          type: "error",
          title: "Error",
          message: "Failed to delete note. Please try again.",
        });
        return;
      }

      showToast({
        type: "success",
        title: "Success",
        message: "Private note deleted successfully!",
      });

      // Remove the deleted note from state
      setExistingNotes((prev) => prev.filter((note) => note.id !== noteId));
      setDeleteConfirmation({ isOpen: false, noteId: null });

    } catch (error) {
      console.error("Error deleting note:", error);
      showToast({
        type: "error",
        title: "Error",
        message: "An unexpected error occurred. Please try again.",
      });
    } finally {
      setSaving(false);
    }
  };

  const openDeleteConfirmation = (noteId: string) => {
    setDeleteConfirmation({ isOpen: true, noteId });
  };

  const closeDeleteConfirmation = () => {
    setDeleteConfirmation({ isOpen: false, noteId: null });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-md flex items-center justify-center overflow-y-auto py-8">
      <div className="bg-white rounded-lg p-6 max-w-[90%] w-full mx-4 min-h-[60vh] max-h-[calc(100vh-4rem)] overflow-y-auto">
        {/* Header */}
        <div>
          <button
            onClick={handleClose}
            className="cursor-pointer flex gap-2 justify-center items-center text-[#626784] font-[500] text-[18px]">
            <svg
              width="14"
              height="15"
              viewBox="0 0 14 15"
              fill="none"
              xmlns="http://www.w3.org/2000/svg">
              <path
                d="M0.292893 8.07112C-0.0976315 7.6806 -0.0976315 7.04743 0.292893 6.65691L6.65685 0.292946C7.04738 -0.0975785 7.68054 -0.0975785 8.07107 0.292946C8.46159 0.68347 8.46159 1.31664 8.07107 1.70716L2.41421 7.36401L8.07107 13.0209C8.46159 13.4114 8.46159 14.0446 8.07107 14.4351C7.68054 14.8256 7.04738 14.8256 6.65685 14.4351L0.292893 8.07112ZM1 7.36401V6.36401H14V7.36401V8.36401H1V7.36401Z"
                fill="#626784"
              />
            </svg>
            Back to Entries
          </button>
        </div>
        <div className="flex items-center justify-between mb-6 mt-[30px]">
          <div className="flex flex-col items-start gap-[16px]">
            <h2 className="text-[24px] font-[700] text-[#273445] flex gap-2 justify-center items-center">
              <svg
                width="40"
                height="40"
                viewBox="0 0 40 40"
                fill="none"
                xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M20.0001 21.6667C19.5581 21.6667 19.1341 21.8423 18.8216 22.1549C18.509 22.4674 18.3334 22.8913 18.3334 23.3334V28.3334C18.3334 28.7754 18.509 29.1993 18.8216 29.5119C19.1341 29.8244 19.5581 30 20.0001 30C20.4421 30 20.866 29.8244 21.1786 29.5119C21.4912 29.1993 21.6667 28.7754 21.6667 28.3334V23.3334C21.6667 22.8913 21.4912 22.4674 21.1786 22.1549C20.866 21.8423 20.4421 21.6667 20.0001 21.6667ZM28.3334 15V11.6667C28.3334 9.45657 27.4554 7.33695 25.8926 5.77415C24.3298 4.21135 22.2102 3.33337 20.0001 3.33337C17.7899 3.33337 15.6703 4.21135 14.1075 5.77415C12.5447 7.33695 11.6667 9.45657 11.6667 11.6667V15C10.3407 15 9.0689 15.5268 8.13121 16.4645C7.19353 17.4022 6.66675 18.674 6.66675 20V31.6667C6.66675 32.9928 7.19353 34.2646 8.13121 35.2022C9.0689 36.1399 10.3407 36.6667 11.6667 36.6667H28.3334C29.6595 36.6667 30.9313 36.1399 31.8689 35.2022C32.8066 34.2646 33.3334 32.9928 33.3334 31.6667V20C33.3334 18.674 32.8066 17.4022 31.8689 16.4645C30.9313 15.5268 29.6595 15 28.3334 15ZM15.0001 11.6667C15.0001 10.3406 15.5269 9.06886 16.4645 8.13117C17.4022 7.19349 18.674 6.66671 20.0001 6.66671C21.3262 6.66671 22.5979 7.19349 23.5356 8.13117C24.4733 9.06886 25.0001 10.3406 25.0001 11.6667V15H15.0001V11.6667ZM30.0001 31.6667C30.0001 32.1087 29.8245 32.5327 29.5119 32.8452C29.1994 33.1578 28.7754 33.3334 28.3334 33.3334H11.6667C11.2247 33.3334 10.8008 33.1578 10.4882 32.8452C10.1757 32.5327 10.0001 32.1087 10.0001 31.6667V20C10.0001 19.558 10.1757 19.1341 10.4882 18.8215C10.8008 18.509 11.2247 18.3334 11.6667 18.3334H28.3334C28.7754 18.3334 29.1994 18.509 29.5119 18.8215C29.8245 19.1341 30.0001 19.558 30.0001 20V31.6667Z"
                  fill="#7591B0"
                />
              </svg>
              Private Note
            </h2>
            <p className="text-[#626784] text-[12px] font-[500]">
              This note is completely private and only visible to you.
            </p>
            {/* <p className="text-[14px] text-[#626784] mt-1">
              {clientName} • {new Date(entryDate).toLocaleDateString()}
            </p> */}
          </div>
          {/* <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 cursor-pointer">
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button> */}
        </div>

        {/* Note Content */}
        <div className="mt-[47px] border border-[#D9D9D9] p-[26px] rounded-lg">
          <h1 className="text-[#000000] font-[500] text-[24px]">
            Your Private Thoughts
          </h1>
          <div>
            {/* <label className="block text-[16px] font-[500] text-[#273445] mb-2">
              Add New Private Note
            </label>
            <p className="text-[12px] text-[#626784] mb-3">
              Add a new private note about this journal entry. You can add
              multiple notes over time.
            </p> */}

            {loading ? (
              <div className="w-full h-40 bg-gray-100 rounded-lg flex items-center justify-center">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#7591B0]"></div>
              </div>
            ) : (
              <textarea
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Enter your private note about this journal entry…"
                className="w-full h-95 p-4 rounded-lg resize-none text-[#626784] text[20px] font-[400] bg-[#F6FBF8] focus:border-[#7591B0] focus:outline-none transition-colors"
                disabled={saving}
              />
            )}
          </div>

          {/* Existing Notes Section */}
          {existingNotes.length > 0 && (
            <div className="border-t border-gray-200 pt-4">
              <h3 className="text-[16px] font-[500] text-[#273445] mb-3">
                Previous Notes ({existingNotes.length})
              </h3>
              <div className="max-h-60 overflow-y-auto space-y-3">
                {existingNotes.map((note) => (
                  <div
                    key={note.id}
                    className="bg-gray-50 border border-gray-200 rounded-lg p-3 flex justify-between items-center gap-3">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[12px] text-[#626784] font-medium">
                          {new Date(note.created_at).toLocaleDateString(
                            "en-US",
                            {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            }
                          )}
                        </span>
                        {note.updated_at !== note.created_at && (
                          <span className="text-[10px] text-[#626784] italic">
                            (edited)
                          </span>
                        )}
                      </div>
                      <p className="text-[14px] text-[#273445] whitespace-pre-wrap">
                        {note.note}
                      </p>
                    </div>
                    <div>
                      <button
                        onClick={() => openDeleteConfirmation(note.id)}
                        className="bg-[#7591B0] p-2 rounded-lg hover:bg-[#8ab8ec] transition-colors cursor-pointer">
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 14 14"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg">
                          <g clipPath="url(#clip0_2080_5463)">
                            <path
                              d="M12.6875 2.1875H9.1875V1.75C9.18712 1.40202 9.04871 1.0684 8.80266 0.822344C8.5566 0.576286 8.22298 0.437882 7.875 0.4375H6.125C5.77702 0.437882 5.4434 0.576286 5.19734 0.822344C4.95129 1.0684 4.81288 1.40202 4.8125 1.75V2.1875H1.3125C1.19647 2.1875 1.08519 2.23359 1.00314 2.31564C0.921094 2.39769 0.875 2.50897 0.875 2.625C0.875 2.74103 0.921094 2.85231 1.00314 2.93436C1.08519 3.01641 1.19647 3.0625 1.3125 3.0625H2.2225L2.99714 12.3589C3.02619 12.6864 3.17634 12.9912 3.41822 13.2138C3.66009 13.4363 3.9763 13.5607 4.305 13.5625H9.695C10.0237 13.5608 10.34 13.4364 10.582 13.2138C10.8239 12.9912 10.9741 12.6864 11.0031 12.3589L11.7775 3.0625H12.6875C12.8035 3.0625 12.9148 3.01641 12.9969 2.93436C13.0789 2.85231 13.125 2.74103 13.125 2.625C13.125 2.50897 13.0789 2.39769 12.9969 2.31564C12.9148 2.23359 12.8035 2.1875 12.6875 2.1875ZM5.6875 1.75C5.68765 1.63401 5.73379 1.52282 5.81581 1.44081C5.89782 1.35879 6.00901 1.31265 6.125 1.3125H7.875C7.99099 1.31265 8.10218 1.35879 8.18419 1.44081C8.26621 1.52282 8.31235 1.63401 8.3125 1.75V2.1875H5.6875V1.75ZM10.1309 12.2863C10.1212 12.3954 10.0712 12.497 9.99054 12.5712C9.90993 12.6454 9.80455 12.6869 9.695 12.6875H4.305C4.19543 12.6869 4.09001 12.6455 4.00938 12.5713C3.92875 12.4971 3.8787 12.3955 3.86903 12.2863L3.10052 3.0625H10.8995L10.1309 12.2863Z"
                              fill="white"
                            />
                            <path
                              d="M5.6875 4.8125C5.57147 4.8125 5.46019 4.85859 5.37814 4.94064C5.29609 5.02269 5.25 5.13397 5.25 5.25V10.5C5.25 10.616 5.29609 10.7273 5.37814 10.8094C5.46019 10.8914 5.57147 10.9375 5.6875 10.9375C5.80353 10.9375 5.91481 10.8914 5.99686 10.8094C6.07891 10.7273 6.125 10.616 6.125 10.5V5.25C6.125 5.13397 6.07891 5.02269 5.99686 4.94064C5.91481 4.85859 5.80353 4.8125 5.6875 4.8125ZM8.3125 4.8125C8.19647 4.8125 8.08519 4.85859 8.00314 4.94064C7.92109 5.02269 7.875 5.13397 7.875 5.25V10.5C7.875 10.616 7.92109 10.7273 8.00314 10.8094C8.08519 10.8914 8.19647 10.9375 8.3125 10.9375C8.42853 10.9375 8.53981 10.8914 8.62186 10.8094C8.70391 10.7273 8.75 10.616 8.75 10.5V5.25C8.75 5.13397 8.70391 5.02269 8.62186 4.94064C8.53981 4.85859 8.42853 4.8125 8.3125 4.8125Z"
                              fill="white"
                            />
                          </g>
                          <defs>
                            <clipPath id="clip0_2080_5463">
                              <rect width="14" height="14" fill="white" />
                            </clipPath>
                          </defs>
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* <div className="text-[12px] text-[#626784] bg-yellow-50 border border-yellow-200 rounded-lg p-3">
            <div className="flex items-start gap-2">
              <svg
                className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.464 0L4.732 13.5c-.77.833.192 2.5 1.732 2.5z"
                />
              </svg>
              <div>
                <strong>Confidential:</strong> All notes are private and will
                only be stored in your therapist account. The client cannot see
                these notes and they are hidden from AI processing.
              </div>
            </div>
          </div> */}
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end space-x-3 mt-6">
          <button
            onClick={handleClose}
            disabled={saving}
            className="px-4 py-2 border border-[#D9D9D9] text-[#000000] rounded-lg hover:bg-gray-50 transition-colors flex justify-center items-center gap-2 bg-[#F9FAFB]">
            <svg
              width="10"
              height="10"
              viewBox="0 0 10 10"
              fill="none"
              xmlns="http://www.w3.org/2000/svg">
              <path
                d="M6.16667 5L9.75 1.41667C10.0833 1.08333 10.0833 0.583333 9.75 0.25C9.41667 -0.0833333 8.91667 -0.0833333 8.58333 0.25L5 3.83333L1.41667 0.25C1.08333 -0.0833333 0.583334 -0.0833333 0.25 0.25C-0.0833332 0.583333 -0.0833332 1.08333 0.25 1.41667L3.83333 5L0.25 8.58333C0.0833335 8.75 0 8.91667 0 9.16667C0 9.66667 0.333333 10 0.833333 10C1.08333 10 1.25 9.91667 1.41667 9.75L5 6.16667L8.58333 9.75C8.75 9.91667 8.91667 10 9.16667 10C9.41667 10 9.58333 9.91667 9.75 9.75C10.0833 9.41667 10.0833 8.91667 9.75 8.58333L6.16667 5Z"
                fill="black"
              />
            </svg>
            Exit
          </button>
          <button
            onClick={handleSaveNote}
            disabled={saving || !noteText.trim()}
            className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${
              saving || !noteText.trim()
                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                : "bg-[#7591B0] text-white hover:bg-[#8ab8ec] cursor-pointer"
            }`}>
            {saving ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Saving...
              </>
            ) : (
              <>
                <svg
                  width="17"
                  height="18"
                  viewBox="0 0 17 18"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M15.3344 3.82626L12.4244 0.915013C12.1348 0.623958 11.7904 0.393224 11.411 0.236165C11.0317 0.0791059 10.6249 -0.00116 10.2144 1.26659e-05H1.875C1.37772 1.26659e-05 0.900806 0.197557 0.549175 0.549188C0.197544 0.900818 0 1.37773 0 1.87501V15.625C0 16.1223 0.197544 16.5992 0.549175 16.9508C0.900806 17.3025 1.37772 17.5 1.875 17.5H14.375C14.8723 17.5 15.3492 17.3025 15.7008 16.9508C16.0525 16.5992 16.25 16.1223 16.25 15.625V6.03564C16.251 5.62513 16.1706 5.21849 16.0134 4.83926C15.8563 4.46002 15.6255 4.11572 15.3344 3.82626ZM5 16.25V11.25C5 11.0843 5.06585 10.9253 5.18306 10.8081C5.30027 10.6909 5.45924 10.625 5.625 10.625H10.625C10.7908 10.625 10.9497 10.6909 11.0669 10.8081C11.1842 10.9253 11.25 11.0843 11.25 11.25V16.25H5ZM15 15.625C15 15.7908 14.9342 15.9497 14.8169 16.067C14.6997 16.1842 14.5408 16.25 14.375 16.25H12.5V11.25C12.5 10.7527 12.3025 10.2758 11.9508 9.92419C11.5992 9.57256 11.1223 9.37501 10.625 9.37501H5.625C5.12772 9.37501 4.65081 9.57256 4.29917 9.92419C3.94754 10.2758 3.75 10.7527 3.75 11.25V16.25H1.875C1.70924 16.25 1.55027 16.1842 1.43306 16.067C1.31585 15.9497 1.25 15.7908 1.25 15.625V1.87501C1.25 1.70925 1.31585 1.55028 1.43306 1.43307C1.55027 1.31586 1.70924 1.25001 1.875 1.25001H10.2144C10.4607 1.24932 10.7048 1.29746 10.9324 1.39165C11.1601 1.48584 11.3668 1.62421 11.5406 1.79876L14.4506 4.71001C14.8013 5.06222 14.9987 5.53863 15 6.03564V15.625Z"
                    fill="white"
                  />
                  <path
                    d="M11.25 6.25H5C4.83424 6.25 4.67527 6.18415 4.55806 6.06694C4.44085 5.94973 4.375 5.79076 4.375 5.625C4.375 5.45924 4.44085 5.30027 4.55806 5.18306C4.67527 5.06585 4.83424 5 5 5H11.25C11.4158 5 11.5747 5.06585 11.6919 5.18306C11.8092 5.30027 11.875 5.45924 11.875 5.625C11.875 5.79076 11.8092 5.94973 11.6919 6.06694C11.5747 6.18415 11.4158 6.25 11.25 6.25Z"
                    fill="white"
                  />
                </svg>
                Save Note
              </>
            )}
          </button>
        </div>
      </div>
      {deleteConfirmation.isOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 shadow-xl">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-red-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1-1.732-1-2.464 0L4.343 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Delete Private Note
                </h3>
                <p className="text-sm text-gray-600 mb-6">
                  Are you sure you want to delete this note? This action cannot
                  be undone.
                </p>
                <div className="flex justify-end gap-3">
                  <button
                    onClick={closeDeleteConfirmation}
                    disabled={saving}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                    Cancel
                  </button>
                  <button
                    onClick={() =>
                      deleteConfirmation.noteId &&
                      handleDeletePrivateNote(deleteConfirmation.noteId)
                    }
                    disabled={saving}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2">
                    {saving ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        Deleting...
                      </>
                    ) : (
                      "Delete Note"
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
