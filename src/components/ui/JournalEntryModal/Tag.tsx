import React from "react";

interface TagProps {
  children: React.ReactNode;
  variant?: "mood" | "quality" | "default";
  className?: string;
}

export const Tag: React.FC<TagProps> = ({
  children,
  variant = "default",
  className = "",
}) => {
  const baseClasses =
    "inline-flex items-center px-3 py-1 rounded-full text-sm font-medium";

  const variantClasses = {
    mood: "bg-[#1A98D8] text-[#FFFFFF] text-[18px] font-[700]",
    quality: "text-[#0C0E17] text-[18px] font-[500] border-[#E3E3E3] border",
    default: "bg-gray-100 text-gray-800",
  };

  return (
    <span className={`${baseClasses} ${variantClasses[variant]} ${className}`}>
      {children}
    </span>
  );
};
