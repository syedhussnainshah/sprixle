import React from "react";
import { TONE_COLORS } from "@/types/dashboard";

interface JournalEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  date: string;
  moodTag: string;
  qualityScore: number;
  prompt: string;
  entryText: string;
  aiReflection: string;
  onFlagEntry?: () => void;
  flagging?: boolean;
  isFlagged?: boolean;
  showFlaggedButton?: boolean;
  size?: "sm" | "md" | "lg";
}

export function JournalEntryModal({
  isOpen,
  onClose,
  date,
  moodTag,
  qualityScore,
  prompt,
  entryText,
  aiReflection,
  onFlagEntry,
  flagging = false,
  isFlagged = false,
  showFlaggedButton = false,
  size = "lg",
}: JournalEntryModalProps) {
  if (!isOpen) return null;

  const sizeClasses = {
    sm: "max-w-2xl",
    md: "max-w-3xl",
    lg: "max-w-4xl",
  };

  const getMoodTagColor = (mood: string): string => {
    const moodLower = mood.toLowerCase();
    const key = moodLower as keyof typeof TONE_COLORS;
    return TONE_COLORS[key] ?? "bg-gray-500 text-white";
  };

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-md flex items-center justify-center z-50 p-4">
      <div
        className={`bg-white rounded-lg w-full ${sizeClasses[size]} max-h-[90vh] flex flex-col shadow-xl`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 flex-shrink-0">
          <h2 className="text-xl font-bold text-gray-900">
            Journal Entry - {new Date(date).toLocaleDateString()}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 cursor-pointer transition-colors p-1 rounded hover:bg-gray-100"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-6 space-y-6">
            {/* Tags */}
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`px-3 py-1.5 rounded-full text-sm font-medium ${getMoodTagColor(
                  moodTag
                )}`}
              >
                {moodTag}
              </span>
              <span className="px-3 py-1.5 text-sm text-gray-700 font-medium rounded-full border border-gray-300">
                Quality: {qualityScore}/10
              </span>
              {isFlagged && (
                <span className="px-3 py-1.5 text-sm text-red-600 font-medium rounded-full border border-red-200 bg-red-50">
                  🚩 Flagged
                </span>
              )}
            </div>

            {/* Prompt */}
            <section>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                Prompt:
              </h3>
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <p className="text-gray-700 italic leading-relaxed">{prompt}</p>
              </div>
            </section>

            {/* Entry */}
            <section>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                Entry:
              </h3>
              <div className="bg-white p-4 rounded-lg border border-gray-200">
                <p className="text-gray-800 leading-relaxed whitespace-pre-wrap">
                  {entryText}
                </p>
              </div>
            </section>

            {/* AI Reflection */}
            <section>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                Sprixle Reflection:
              </h3>
              <div className="bg-green-50 p-4 rounded-lg border border-green-100">
                <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                  {aiReflection}
                </p>
              </div>
            </section>
          </div>
        </div>

        {/* Actions */}
        {showFlaggedButton && (
          <div className="flex justify-end space-x-3 p-6 border-t border-gray-200 flex-shrink-0 bg-gray-50">
            <button
              onClick={onFlagEntry}
              disabled={flagging}
              className={`px-6 py-2.5 border rounded-lg transition-all flex items-center gap-2 font-medium disabled:opacity-50 disabled:cursor-not-allowed ${
                isFlagged
                  ? "border-green-500 text-green-600 hover:bg-green-50 hover:shadow-sm"
                  : "border-red-500 text-red-600 hover:bg-red-50 hover:shadow-sm"
              }`}
            >
              {flagging ? (
                <>
                  <div
                    className={`animate-spin rounded-full h-4 w-4 border-b-2 ${
                      isFlagged ? "border-green-500" : "border-red-500"
                    }`}
                  ></div>
                  {isFlagged ? "Unflagging..." : "Flagging..."}
                </>
              ) : (
                <>
                  {isFlagged ? (
                    <>
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      Remove Flag
                    </>
                  ) : (
                    <>
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 2H21l-3 6 3 6h-8.5l-1-2H5a2 2 0 00-2 2zm9-13.5V9"
                        />
                      </svg>
                      Flag Entry
                    </>
                  )}
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
