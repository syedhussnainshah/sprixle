import React from "react";

interface AIReflectionBoxProps {
  aiReflection: string;
  className?: string;
}

export const AIReflectionBox: React.FC<AIReflectionBoxProps> = ({
  aiReflection,
  className = "",
}) => {
  return (
    <div className={`bg-[#F6FBF8] rounded-lg p-4 ${className}`}>
      <div className="flex items-start gap-3">
        <div>
          <h4 className="text-[22px] font-[600] text-[#29BE66] mb-2">
            Sprixle Reflection:
          </h4>
          <p className="text-[#626784] text-[22px] font-[400] leading-relaxed">
            {aiReflection}
          </p>
        </div>
      </div>
    </div>
  );
};
