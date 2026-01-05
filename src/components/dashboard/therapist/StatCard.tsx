import React, { useState } from "react";
import { StatCardProps, STAT_CARD_COLORS } from "@/types/dashboard";
import Image from "next/image";

export default function StatCard({
  title,
  value,
  valueColor,
  icon,
  subtitleIcon,
  subtitle,
  subtitleColor,
  tooltipMessage,
}: StatCardProps) {
  const colorClasses = STAT_CARD_COLORS[valueColor];
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-[#D9D9D9] hover:shadow-md transition-shadow w-full md:max-w-[48%] lg:max-w-[24%]">
      <div className="flex items-center gap-1.5 mb-1">
        <p className={`text-sm font-medium text-[#7591B0]`}>{title}</p>
        {tooltipMessage && (
          <div className="relative flex-shrink-0">
            <button
              type="button"
              onMouseEnter={() => setShowTooltip(true)}
              onMouseLeave={() => setShowTooltip(false)}
              className="flex items-center justify-center w-4 h-4 rounded-full bg-[#273445] hover:bg-[#3a4a5a] transition-colors focus:outline-none"
              aria-label="Show information">
              <span className="text-white text-[10px] font-bold leading-none">i</span>
            </button>
            {showTooltip && (
              <div
                onMouseEnter={() => setShowTooltip(true)}
                onMouseLeave={() => setShowTooltip(false)}
                className="absolute left-1/2 -translate-x-1/2 top-6 z-50 w-[280px] sm:w-[280px] bg-white rounded-lg p-3 shadow-lg border border-[#E5E5E5]">
                <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-white border-l border-t border-[#E5E5E5] transform rotate-45"></div>
                <p className="font-['Inter'] font-normal text-[13px] sm:text-[14px] text-[#273445] leading-relaxed">
                  {tooltipMessage}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
      <div className="flex items-center justify-between mb-1">
        <p className={`text-2xl font-semibold ${colorClasses.text}`}>{value}</p>
        <div
          className={`w-[47px] h-[47px] p-2 rounded-lg ${colorClasses.icon} flex items-center justify-center`}
        >
          <Image src={icon} alt="icons" width={20} height={20} />
        </div>
      </div>

      <div className="flex items-center space-x-1 ">
        <div>
          <Image src={subtitleIcon} alt="subtitleIcon" />
        </div>
        <p className={`text-xs ${subtitleColor}`}>{subtitle}</p>
      </div>
    </div>
  );
}
