import React from "react";
import { CHAT_CONSTANTS } from "@/utils/chatSessionUtils";

interface TimeWarningBannerProps {
  timeRemaining: number;
}

export const TimeWarningBanner: React.FC<TimeWarningBannerProps> = ({
  timeRemaining,
}) => {
  const { WARNING_TIMES } = CHAT_CONSTANTS;

  if (
    timeRemaining <= WARNING_TIMES.FIVE_MINUTES &&
    timeRemaining > WARNING_TIMES.TWO_MINUTES
  ) {
    return (
      <div className="p-4 font-[400] text-[17px] text-red-700 rounded-sm bg-red-50 w-full mt-2">
        You have 5 minutes left. Is there anything specific you would like to
        focus on before we wrap up?
      </div>
    );
  }

  if (timeRemaining <= WARNING_TIMES.ONE_MINUTE && timeRemaining > 0) {
    return (
      <div className="p-4 font-[400] text-[17px] text-red-700 rounded-sm bg-red-50 w-full mt-2">
        Only 1 minute left. Is there anything you&apos;d like to add before we
        finish?
      </div>
    );
  }

  if (timeRemaining <= WARNING_TIMES.THIRTY_SECONDS && timeRemaining > 0) {
    return (
      <div className="p-4 font-[400] text-[17px] text-[#273445] rounded-sm bg-[#FFE5E5] w-full mt-2">
        Our session is ending in 30 seconds. Thank you for this meaningful
        conversation. Feel free to continue reflecting on your own!
      </div>
    );
  }

  return null;
};
