import React from "react";
import { ClientData, TONE_COLORS } from "@/types/dashboard";
import arrowTrendingUp from "../../../../public/images/svg/arrow-trending-up.svg";
import arrowTrendingDown from "../../../../public/images/svg/arrow-trending-down.svg";
import orangeAlert from "../../../../public/images/svg/orange-alert.svg";
import greenCircleTick from "../../../../public/images/svg/green-circle-tick.svg";
import mediumClock from "../../../../public/images/svg/medium-clock.svg";
import greenChat from "../../../../public/images/svg/green-chat.svg";
import smallBlackCalender from "../../../../public/images/svg/small-black-calendar.svg";
import smallOrangeAlert from "../../../../public/images/svg/small-orange-alert.svg";
import Image from "next/image";

interface ClientOverviewCardProps {
  client: ClientData;
  onMessage: (clientId: string) => void;
  onSchedule: (clientId: string) => void;
  onClick: () => void;
  loading?: boolean;
}

export default function ClientOverviewCard({
  client,
  onMessage,
  onSchedule,
  onClick,
  loading = false,
}: ClientOverviewCardProps) {
  const [showQualityTooltip, setShowQualityTooltip] = React.useState(false);
  const qualityTooltipRef = React.useRef<HTMLDivElement>(null);

  const getToneColor = (tone: string) => {
    return TONE_COLORS[tone as keyof typeof TONE_COLORS] || "#6b7280";
  };

  const getToneLabel = (tone: string) => {
    return tone.charAt(0).toUpperCase() + tone.slice(1);
  };

  const renderTrendIcon = () => {
    if (client.trend === "neutral") return null;

    const Icon = client.trend === "up" ? arrowTrendingUp : arrowTrendingDown;

    return <Image src={Icon} alt="Trend Icon" />;
  };

  // Close tooltip when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        qualityTooltipRef.current &&
        !qualityTooltipRef.current.contains(event.target as Node)
      ) {
        setShowQualityTooltip(false);
      }
    };

    if (showQualityTooltip) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showQualityTooltip]);

  return (
    <div
      className={`bg-white p-6 rounded-lg shadow-sm border border-[#D9D9D9] hover:shadow-md transition-all duration-200 cursor-pointer relative ${
        loading ? "opacity-75 pointer-events-none" : ""
      }`}
      onClick={loading ? undefined : onClick}>
      {/* Loading overlay for individual card */}
      {loading && (
        <div className="absolute inset-0 bg-white bg-opacity-75 rounded-lg flex items-center justify-center z-10">
          <div className="flex flex-col items-center">
            <div className="w-8 h-8 border-2 border-[#7591B0] border-opacity-20 rounded-full animate-spin">
              <div className="absolute top-0 left-0 w-8 h-8 border-2 border-transparent border-t-[#7591B0] rounded-full animate-spin"></div>
            </div>
            <span className="text-xs text-[#7591B0] mt-2 font-medium">
              Loading...
            </span>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
            {client.avatar ? (
              <Image
                src={client.avatar}
                alt={client.name}
                className="w-12 h-12 rounded-full object-cover"
              />
            ) : (
              <span className="text-sm font-medium text-blue-600">
                {client.initials}
              </span>
            )}
          </div>
          <div>
            <h3 className="text-base font-semibold text-[#273445]">
              {client.name}
            </h3>
            <p className="text-sm text-[#7591B0] font-semibold">
              {client.username}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {client.requiresAttention && (
            <Image src={orangeAlert} alt="icons" width={20} height={20} />
          )}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-semibold text-[#7591B0]">
            Weekly Entries
          </span>
          <span className="text-base text-[#273445] font-semibold flex items-center gap-1">
            {client.weeklyEntries.current}/{client.weeklyEntries.total}
            <span>
              <Image src={greenCircleTick} alt="green circle tick" />
            </span>
          </span>
        </div>
        <div className="w-full bg-[#F1F2F4] rounded-full h-2 overflow-hidden">
          <div
            className="bg-[#7591B0] h-2 rounded-full transition-all duration-300"
            style={{
              width: `${
                (client.weeklyEntries.current / client.weeklyEntries.total) *
                100
              }%`,
            }}></div>
        </div>
      </div>

      {/* Current Tone & Quality */}
      {/* <div className="grid grid-cols-2 gap-4 mb-4"> */}
      <div className="flex justify-between items-center">
        <div className="flex justify-between items-center  gap-1">
          <p className="text-sm text-[#7591B0] font-semibold mb-1">
            Current Tone:
          </p>
          <span
            style={{ color: getToneColor(client.currentTone) }}
            className="text-[10px] font-semibold border rounded-xl border-[#E7E9EF] px-2 py-1">
            {getToneLabel(client.currentTone)}
          </span>
        </div>
        <div className="flex items-center space-x-1">
          {renderTrendIcon()}
          <span className="text-[#626784] text-xs font-medium">trend</span>
        </div>
      </div>

      {/* Last Entry */}
      <div className="my-2 flex justify-between items-center gap-6">
        <div className="flex items-center gap-1.5 whitespace-nowrap">
          <Image
            src={mediumClock}
            alt="icons"
            width={16}
            height={16}
            className="flex-shrink-0"
          />
          <p className="text-[11px] text-[#626784] leading-tight">
            Last entry: <span>{client.lastEntry}</span>
          </p>
        </div>
        <div
          className="flex items-center gap-1.5 relative"
          ref={qualityTooltipRef}>
          <button
            type="button"
            onMouseEnter={() => setShowQualityTooltip(true)}
            onMouseLeave={() => setShowQualityTooltip(false)}
            className="flex items-center justify-center w-4 h-4 rounded-full bg-[#273445] hover:bg-[#3a4a5a] transition-colors focus:outline-none flex-shrink-0 self-center"
            aria-label="Show Entry Quality information">
            <span className="text-white text-[10px] font-bold leading-none">
              i
            </span>
          </button>
          <p className="text-[11px] text-[#626784] whitespace-nowrap leading-tight m-0">
            Entry Quality: {client.quality}/10
          </p>
          {showQualityTooltip && (
            <div className="absolute right-0 top-6 z-50 w-[280px] sm:w-[300px] bg-white rounded-lg p-3 shadow-lg border border-[#E5E5E5]">
              <div className="absolute -top-1.5 right-3 w-3 h-3 bg-white border-l border-t border-[#E5E5E5] transform rotate-45"></div>
              <p className="font-['Inter'] font-normal text-[13px] sm:text-[14px] text-[#273445] leading-relaxed">
                Entry Quality reflects reflection depth and completeness, not
                clinical progress.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex space-x-2">
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (!loading) onMessage(client.id);
          }}
          disabled={loading}
          className={`flex-1 flex items-center justify-center space-x-2 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
            loading
              ? "bg-gray-100 text-gray-400 cursor-not-allowed"
              : "bg-[#7591B0] text-white hover:bg-[#8ab8ec]"
          }`}>
          <Image
            src={greenChat}
            alt="icons"
            className={loading ? "opacity-50" : ""}
          />
          <span>Message</span>
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (!loading) onSchedule(client.id);
          }}
          disabled={loading}
          className={`flex-1 flex items-center justify-center space-x-2 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
            loading
              ? "border border-gray-200 text-gray-400 cursor-not-allowed"
              : "border border-[#7591B0] text-[#7591B0] hover:bg-[#7591B0] hover:text-white"
          }`}>
          <Image
            src={smallBlackCalender}
            alt="icons"
            className={loading ? "opacity-50" : ""}
          />
          <span>Schedule</span>
        </button>
      </div>

      {/* Warning for tone shift */}
      {client.toneShift && (
        <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <div className="flex items-center space-x-2">
            <Image src={smallOrangeAlert} alt="icons" />

            <p className="text-xs font-medium text-[#ED9B24]">
              Requires attention - tone shift detected
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
