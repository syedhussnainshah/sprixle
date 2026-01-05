import React from "react";

interface PromptBoxProps {
  prompt: string;
  className?: string;
}

export const PromptBox: React.FC<PromptBoxProps> = ({ 
  prompt, 
  className = "" 
}) => {
  return (
    <div className={`bg-[#FBFBFC] rounded-lg p-4 ${className}`}>
      <div className="flex items-start gap-3">
        <div>
          <h4 className="text-[22px] font-[600] text-[#1093D5] mb-1">Prompt:</h4>
          <p className="text-[#626784] text-[20px] font-[400] italic">{prompt}</p>
        </div>
      </div>
    </div>
  );
};