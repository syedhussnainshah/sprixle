import React from "react";

interface EntryTextProps {
  entryText: string;
  className?: string;
}

export const EntryText: React.FC<EntryTextProps> = ({
  entryText,
  className = "",
}) => {
  return (
    <div className={`space-y-2 ${className}`}>
      <h4 className="text-[22px] font-medium text-[#000000]">Entry:</h4>
      <div className=" rounded-lg">
        <p className="text-[#000000] text-[22px] font-[500] leading-relaxed whitespace-pre-wrap">
          {entryText}
        </p>
      </div>
    </div>
  );
};
