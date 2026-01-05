"use client";

import React from "react";
import { Modal } from "./Modal";
import { Tag } from "./Tag";
import { PromptBox } from "./PromptBox";
import { EntryText } from "./EntryText";
import { AIReflectionBox } from "./AIReflectionBox";
import { ActionButtons } from "./ActionButtons";

interface JournalEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  date: string;
  moodTag: string;
  qualityScore: number;
  prompt: string;
  entryText: string;
  aiReflection: string;
  // onAddComment: () => void;
  onFlagEntry: () => void;
}

export const JournalEntryModal: React.FC<JournalEntryModalProps> = ({
  isOpen,
  onClose,
  date,
  moodTag,
  qualityScore,
  prompt,
  entryText,
  aiReflection,
  // onAddComment,
  onFlagEntry,
}) => {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-gray-200">
        <div>
          <h2 className="text-[34px] font-[700] text-[#273445]">
            Journal Entry - {formatDate(date)}
          </h2>
          <div className="flex items-center gap-3 mt-2">
            <Tag variant="mood">{moodTag}</Tag>
            <Tag variant="quality">Quality: {qualityScore}/10</Tag>
          </div>
        </div>

        <button
          onClick={onClose}
          className="p-2 text-gray-400 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 rounded-lg transition-colors"
          aria-label="Close modal">
          <svg
            width="14"
            height="14"
            viewBox="0 0 14 14"
            fill="none"
            xmlns="http://www.w3.org/2000/svg">
            <path d="M12.5 12.5L1.5 1.5" stroke="black" strokeWidth="2" />
            <path d="M1 12.5L12 1.5" stroke="black" strokeWidth="2" />
          </svg>
        </button>
      </div>

      {/* Content */}
      <div className="p-6 space-y-6 max-h-[calc(90vh-140px)] overflow-y-auto">
        {/* Prompt Section */}
        <PromptBox prompt={prompt} />

        {/* Entry Text Section */}
        <EntryText entryText={entryText} />

        {/* AI Reflection Section */}
        <AIReflectionBox aiReflection={aiReflection} />
      </div>

      {/* Footer */}
      <div className="">
        <ActionButtons 
        // onAddComment={onAddComment} 
        onFlagEntry={onFlagEntry} />
      </div>
    </Modal>
  );
};
