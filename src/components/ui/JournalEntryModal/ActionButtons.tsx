import React from "react";

interface ActionButtonsProps {
  // onAddComment: () => void;
  onFlagEntry: () => void;
  className?: string;
}

export const ActionButtons: React.FC<ActionButtonsProps> = ({
  // onAddComment,
  onFlagEntry,
  className = "",
}) => {
  return (
    <div className={`flex items-center justify-end gap-3 ${className}`}>
      {/* <button
        onClick={onAddComment}
        className="inline-flex gap-2 px-4 py-4 text-[22px] font-medium text-white bg-[#7591B0] border border-transparent rounded-lg w-full justify-center items-center">
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
          />
        </svg>
        Add Comment
      </button> */}
      <button
        onClick={onFlagEntry}
        className="inline-flex items-center gap-2 px-4 py-4 text-[22px] w-[204px] font-medium text-[#000000] bg-[#F9FAFB] border border-[#D9D9D9] rounded-lg ">
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 2H21l-3 6 3 6h-8.5l-1-2H5a2 2 0 00-2 2zm9-13.5V9"
          />
        </svg>
        Flag Entry
      </button>
    </div>
  );
};
