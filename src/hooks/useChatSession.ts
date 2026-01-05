import { useState, useEffect, useCallback } from "react";
import { CHAT_CONSTANTS, updateChatTimestamps } from "@/utils/chatSessionUtils";

interface UseChatSessionProps {
  sessionActive: boolean;
  todayPromptRowId?: string;
  userId?: string;
  onEndChat?: () => void;
  onTimeUpdate?: (timeRemaining: number) => void;
}

export const useChatSession = ({
  sessionActive,
  todayPromptRowId,
  userId,
  onEndChat,
  onTimeUpdate,
}: UseChatSessionProps) => {
  const [timeRemaining, setTimeRemaining] = useState(CHAT_CONSTANTS.TEST_DURATION);
  const [warningStates, setWarningStates] = useState({
    fiveMinute: false,
    twoMinute: false,
    thirtySecond: false,
  });

  const startSession = useCallback(async () => {
    if (!todayPromptRowId || !userId) return;
    
    try {
      await updateChatTimestamps(todayPromptRowId, userId, "start");
      setTimeRemaining(CHAT_CONSTANTS.TEST_DURATION);
    } catch (error) {
      console.error("Error starting chat session:", error);
    }
  }, [todayPromptRowId, userId]);

  const endSession = useCallback(async () => {
    if (!todayPromptRowId || !userId) return;
    
    try {
      const result = await updateChatTimestamps(todayPromptRowId, userId, "end");
      if (!result.error) {
        console.log("Chat ended and duration updated:", result.data);
      }
      onEndChat?.();
    } catch (error) {
      console.error("Error ending chat session:", error);
    }
  }, [todayPromptRowId, userId, onEndChat]);

  // Timer countdown effect
  useEffect(() => {
    if (!sessionActive || timeRemaining <= 0) return;

    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        const newTime = prev - 1;
        onTimeUpdate?.(newTime);

        if (newTime <= 0) {
          endSession();
          return 0;
        }

        return newTime;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [sessionActive, timeRemaining, onTimeUpdate, endSession]);

  // Warning states management
  useEffect(() => {
    const { WARNING_TIMES } = CHAT_CONSTANTS;

    setWarningStates((prev) => ({
      fiveMinute: timeRemaining <= WARNING_TIMES.FIVE_MINUTES || prev.fiveMinute,
      twoMinute: timeRemaining <= WARNING_TIMES.TWO_MINUTES || prev.twoMinute,
      thirtySecond: timeRemaining <= WARNING_TIMES.THIRTY_SECONDS || prev.thirtySecond,
    }));
  }, [timeRemaining]);

  return {
    timeRemaining,
    warningStates,
    startSession,
    endSession,
    isExpired: timeRemaining <= 0,
  };
};