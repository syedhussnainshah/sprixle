import React from "react";

interface StatsCardProps {
  stats: {
    duration: string;
    messages: number;
    tone: string;
  };
  className?: string;
}

const StatsCard: React.FC<StatsCardProps> = ({ stats, className = "" }) => {
  const statItems = [
    {
      label: "Duration",
      value: stats.duration,
      icon: "⏱️",
    },
    {
      label: "Messages",
      value: stats.messages.toString(),
      icon: "💬",
    },
    {
      label: "Tone",
      value: stats.tone,
      icon: "🎭",
      badge: true,
    },
  ];

  return (
    <div
      className={`bg-white border border-[#D9D9D9] rounded-lg p-4 ${className}`}>
      <h3 className="text-[22px] font-semibold text-[#273445] mb-4">
        Session Stats
      </h3>

      <div className="space-y-3">
        {statItems.map((item, index) => (
          <div key={index} className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium text-[#7D818B]">
                {item.label}
              </span>
            </div>
            <div className="flex items-center">
              {item.badge && item.label === "Tone" ? (
                <span className="bg-[#6E9CD0] text-[#FFFFFF] text-xs font-[600] px-2 py-1 rounded-full">
                  {item.value}
                </span>
              ) : (
                <span className="text-sm font-[500] text-[#273445]">
                  {item.value}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StatsCard;
