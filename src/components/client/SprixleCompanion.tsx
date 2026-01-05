"use client";

import React, {
  useEffect,
  useRef,
  useState,
  useCallback,
  useMemo,
} from "react";
import { createClient } from "@/utils/supabase/client";
import { ChatTimer } from "@/components/ui/ChatTimer";
import { TimeWarningBanner } from "@/components/ui/TimeWarningBanner";
import { useSpeechToText } from "@/hooks/useSpeechToText";
import { formatCurrentTime, getDotColor } from "@/utils/chatSessionUtils";
import Image from "next/image";
import {
  fetchUserJournalingLast4Entries,
  formatRecentEntries,
  getChatCompanionPromptDataBasedOnPreferencePriority,
} from "@/utils/helper";

interface ApiResponse {
  isCrisis: boolean;
  reply: string;
  messageId?: string;
  crisisAnalysis?: {
    tier: 0 | 1 | 2 | 3;
    tierLabel: "none" | "indirect" | "ambiguous" | "explicit";
    isCrisis: boolean;
    confidence: number;
    triggerPhrases: string[];
    emotionalIndicators: string[];
    reasoning: string;
  };
  requiresAcknowledgment?: boolean;
  crisisTier?: number;
}

// Crisis response templates with exact tier-based messaging
const CRISIS_TEMPLATES = {
  TIER_3_US: `I'm really concerned about what you're sharing. When someone expresses thoughts of harming themselves, it's important to reach out to a person or service that can offer immediate support. If you're in the United States, you can call or text 988 right now for confidential, immediate help.`,

  TIER_2_US: `Thank you for sharing this with me. When feelings become this heavy, it's important to connect with someone who can provide support right now. If you're in the United States, you can call or text 988 for immediate, confidential help.`,

  TIER_1_US: `I hear how much you're carrying right now. When things feel this overwhelming, connecting with support can make a difference. If you're in the United States, you can reach the 988 Lifeline at any time to talk with someone who understands.`,

  TIER_3_INTERNATIONAL: `Thank you for sharing this. You deserve immediate support from someone who can help you stay safe. I cannot help in crisis situations, but you can find international crisis helplines here: https://www.opencounseling.com/suicide-hotlines.`,

  TIER_2_INTERNATIONAL: `Thank you for sharing this. You deserve immediate support from someone who can help you stay safe. I cannot help in crisis situations, but you can find international crisis helplines here: https://www.opencounseling.com/suicide-hotlines.`,

  TIER_1_INTERNATIONAL: `I hear how much you're carrying right now. When things feel this overwhelming, connecting with support can make a difference. If you're outside the United States, you can find international crisis helplines here: https://www.opencounseling.com/suicide-hotlines.`,
};

// Tier 1 hotline footer (shown once only)
const TIER_1_HOTLINE_FOOTER = `\n\n💙 If you need additional support, remember that the 988 Lifeline (US) is available 24/7 for confidential support.`;

// Function to get appropriate crisis response based on tier and location
const getCrisisResponse = (
  crisisTier: number,
  intakeFormData?: { [key: string]: unknown },
  showHotlineFooter: boolean = false
): string => {
  const currentlyLivingUSA = intakeFormData?.currently_living_usa;
  const isUSAUser =
    currentlyLivingUSA === "yes" ||
    currentlyLivingUSA === "Yes" ||
    currentlyLivingUSA === "YES" ||
    currentlyLivingUSA === true ||
    currentlyLivingUSA === "true";

  let response = "";

  if (isUSAUser) {
    switch (crisisTier) {
      case 3:
        response = CRISIS_TEMPLATES.TIER_3_US;
        break;
      case 2:
        response = CRISIS_TEMPLATES.TIER_2_US;
        break;
      case 1:
        response = CRISIS_TEMPLATES.TIER_1_US;
        if (showHotlineFooter) {
          response += TIER_1_HOTLINE_FOOTER;
        }
        break;
      default:
        response = CRISIS_TEMPLATES.TIER_1_US;
    }
  } else {
    switch (crisisTier) {
      case 3:
        response = CRISIS_TEMPLATES.TIER_3_INTERNATIONAL;
        break;
      case 2:
        response = CRISIS_TEMPLATES.TIER_2_INTERNATIONAL;
        break;
      case 1:
        response = CRISIS_TEMPLATES.TIER_1_INTERNATIONAL;
        if (showHotlineFooter) {
          response = response.replace(
            "you can find international crisis helplines",
            "remember that international crisis helplines are available"
          );
        }
        break;
      default:
        response = CRISIS_TEMPLATES.TIER_1_INTERNATIONAL;
    }
  }

  return response;
};

// Tier-specific crisis overlay components
interface TierSpecificOverlayProps {
  tier: 1 | 2 | 3;
  onClose: () => void;
  onContinue: () => void;
  intakeFormData?: { [key: string]: unknown };
  crisisAnalysis?: ApiResponse["crisisAnalysis"] | null;
}

const Tier1Overlay: React.FC<TierSpecificOverlayProps> = ({
  onContinue,
  intakeFormData,
}) => {
  const isUSAUser =
    intakeFormData?.currently_living_usa === "yes" ||
    intakeFormData?.currently_living_usa === "Yes" ||
    intakeFormData?.currently_living_usa === "YES" ||
    intakeFormData?.currently_living_usa === true;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl animate-in fade-in duration-300">
        <div className="flex items-center mb-4">
          <div className="mr-3 p-2">
            <svg
              className="h-8 w-8 text-red-600"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true">
              <path d="M12 3L1 21h22L12 3z" />
              <path
                d="M12 9v5"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle cx="12" cy="17" r="1.2" fill="white" />
            </svg>
          </div>
          <div>
            <h2 className="text-xl font-bold text-red-700"> Safety Crisis</h2>
            <p className="text-sm text-red-600 mt-1">
              You&apos;re not alone in this
            </p>
          </div>
        </div>

        <div className="mb-6">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
            <p className="text-red-800 font-medium mb-2">
              I hear how much you&apos;re carrying right now.
            </p>
            <p className="text-red-700 text-sm">
              When things feel this overwhelming, connecting with support can
              make a difference.
            </p>
          </div>

          {/* Support Information */}
          <div className="space-y-4">
            {isUSAUser ? (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h3 className="font-semibold text-green-800 mb-2 flex items-center">
                  <svg
                    className="w-4 h-4 mr-2"
                    fill="currentColor"
                    viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M5 2a1 1 0 011 1v1h1a1 1 0 010 2H6v1a1 1 0 01-2 0V6H3a1 1 0 010-2h1V3a1 1 0 011-1zm0 10a1 1 0 011 1v1h1a1 1 0 110 2H6v1a1 1 0 11-2 0v-1H3a1 1 0 110-2h1v-1a1 1 0 011-1zM12 2a1 1 0 01.967.744L14.146 7.2 17.5 9.134a1 1 0 010 1.732l-3.354 1.935-1.18 4.455a1 1 0 01-1.933 0L9.854 12.2 6.5 10.266a1 1 0 010-1.732l3.354-1.935 1.18-4.455A1 1 0 0112 2z"
                      clipRule="evenodd"
                    />
                  </svg>
                  988 Lifeline Available
                </h3>
                <p className="text-sm text-green-700 mb-2">
                  For additional support, the 988 Lifeline is available 24/7 for
                  confidential help.
                </p>
                <button
                  onClick={() => window.open("tel:988", "_blank")}
                  className="w-full bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg text-sm font-medium transition-colors mt-2">
                  Call or Text 988
                </button>
              </div>
            ) : (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <h3 className="font-semibold text-red-800 mb-2 flex items-center">
                  <svg
                    className="w-4 h-4 mr-2"
                    fill="currentColor"
                    viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zM4.332 8.027a6.012 6.012 0 011.912-2.706C6.512 5.73 6.974 6 7.5 6A1.5 1.5 0 019 7.5V8a2 2 0 004 0 2 2 0 011.523-1.943A5.977 5.977 0 0116 10c0 .34-.028.675-.083 1H15a2 2 0 00-2 2v2.197A5.973 5.973 0 0110 16v-2a2 2 0 00-2-2 2 2 0 01-2-2 2 2 0 00-1.668-1.973z"
                      clipRule="evenodd"
                    />
                  </svg>
                  International Support
                </h3>
                <p className="text-sm text-red-700 mb-2">
                  International crisis helplines are available if you need
                  additional support.
                </p>
                <a
                  href="https://www.opencounseling.com/suicide-hotlines"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg text-sm font-medium text-center transition-colors mt-2">
                  Find Local Helplines
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-3">
          <button
            onClick={onContinue}
            className="bg-red-600 hover:bg-red-700 text-white py-3 px-4 rounded-lg font-medium transition-colors">
            Continue Conversation
          </button>
          {/* <button
            onClick={onClose}
            className="bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 px-4 rounded-lg text-sm font-medium transition-colors"
          >
            Close
          </button> */}
        </div>
      </div>
    </div>
  );
};

const Tier2Overlay: React.FC<TierSpecificOverlayProps> = ({
  onClose,
  onContinue,
  intakeFormData,
}) => {
  const isUSAUser =
    intakeFormData?.currently_living_usa === "yes" ||
    intakeFormData?.currently_living_usa === "Yes" ||
    intakeFormData?.currently_living_usa === "YES" ||
    intakeFormData?.currently_living_usa === true;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl animate-in fade-in duration-300 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center mb-4">
          <div className="mr-3 p-2">
            <svg
              className="h-8 w-8 text-red-600"
              viewBox="0 0 24 24"
              fill="currentColor">
              <path d="M12 2L1 21h22L12 2zm0 3.99L19.53 19H4.47L12 5.99zM11 16h2v2h-2zm0-6h2v4h-2z" />
            </svg>
          </div>
          <div>
            <h2 className="text-xl font-bold text-red-700">Important Notice</h2>
            <p className="text-sm text-red-600 mt-1">
              Additional support is available
            </p>
          </div>
        </div>

        <div className="mb-6">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
            <p className="text-red-800 font-medium mb-2">
              Thank you for sharing this with me.
            </p>
            <p className="text-red-700 text-sm">
              When feelings become this heavy, it&apos;s important to connect
              with someone who can provide support right now.
            </p>
          </div>

          {/* Crisis Resources */}
          <div className="space-y-4">
            {isUSAUser ? (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-start mb-3">
                  <div className="mr-3 mt-1">
                    <div className="w-10 h-6 bg-red-600 flex items-center justify-center rounded">
                      <span className="text-white font-bold text-sm">988</span>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-semibold text-red-800 mb-1">
                      Suicide & Crisis Lifeline
                    </h3>
                    <p className="text-sm text-red-700">
                      Available 24/7 for confidential, immediate help
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => window.open("tel:988", "_blank")}
                    className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg text-sm font-medium transition-colors">
                    Call 988
                  </button>
                  <button
                    onClick={() => window.open("sms:988", "_blank")}
                    className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 px-4 rounded-lg text-sm font-medium transition-colors">
                    Text 988
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <h3 className="font-semibold text-red-800 mb-2">
                  International Crisis Support
                </h3>
                <p className="text-sm text-red-700 mb-3">
                  Find crisis hotlines in your country for immediate,
                  confidential support.
                </p>
                <a
                  href="https://www.opencounseling.com/suicide-hotlines"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg text-sm font-medium text-center transition-colors">
                  Find Helplines Worldwide
                </a>
              </div>
            )}

            <div className="text-xs text-red-600 bg-red-50 p-3 rounded border">
              <p className="font-medium text-red-700 mb-1">Note:</p>
              <p>
                This message will only appear once. Please consider reaching out
                for support.
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-3">
          <button
            onClick={onContinue}
            className="bg-red-600 hover:bg-red-700 text-white py-3 px-4 rounded-lg font-medium transition-colors">
            I understand - Continue
          </button>
          <button
            onClick={onClose}
            className="bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 px-4 rounded-lg text-sm font-medium transition-colors">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

const Tier3Overlay: React.FC<TierSpecificOverlayProps> = ({
  onClose,
  intakeFormData,
  crisisAnalysis,
}) => {
  const [hasAcknowledged, setHasAcknowledged] = useState(false);
  const isUSAUser =
    intakeFormData?.currently_living_usa === "yes" ||
    intakeFormData?.currently_living_usa === "Yes" ||
    intakeFormData?.currently_living_usa === "YES" ||
    intakeFormData?.currently_living_usa === true;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl animate-in fade-in duration-300 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center mb-4">
          <div className="mr-3 p-2">
            <svg
              className="h-8 w-8 text-red-600"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true">
              <path d="M12 3L1 21h22L12 3z" />
              <path
                d="M12 9v5"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle cx="12" cy="17" r="1.2" fill="white" />
            </svg>
          </div>
          <div>
            <h2 className="text-xl font-bold text-red-700">
              Immediate Safety Concern
            </h2>
            <div className="flex items-center gap-2 mt-1">
              {crisisAnalysis?.confidence && (
                <span className="text-xs bg-red-50 text-red-600 px-2 py-1 rounded-full">
                  {crisisAnalysis.confidence}% confidence
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="mb-6">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
            <p className="text-red-800 font-medium mb-3">
              I&apos;m really concerned about what you&apos;re sharing.
            </p>
            <p className="text-red-700 text-sm">
              When someone expresses thoughts of harming themselves, it&apos;s
              important to reach out to a person or service that can offer
              immediate support.
            </p>

            {crisisAnalysis?.triggerPhrases &&
              crisisAnalysis.triggerPhrases.length > 0 && (
                <div className="mt-3">
                  <p className="text-xs text-red-600 mb-1">
                    Detected expressions:
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {crisisAnalysis.triggerPhrases.map((phrase, index) => (
                      <span
                        key={index}
                        className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded">
                        &quot;{phrase}&quot;
                      </span>
                    ))}
                  </div>
                </div>
              )}
          </div>

          {/* Immediate Help Resources */}
          <div className="space-y-4">
            {isUSAUser ? (
              <>
                <div className="bg-red-100 border border-red-300 rounded-lg p-4">
                  <div className="flex items-center mb-3">
                    <div className="mr-3">
                      <div className="w-12 h-8 bg-red-700 flex items-center justify-center rounded">
                        <span className="text-white font-bold text-lg">
                          988
                        </span>
                      </div>
                    </div>
                    <div>
                      <h3 className="font-bold text-red-900">
                        Suicide & Crisis Lifeline
                      </h3>
                      <p className="text-sm text-red-800">
                        Available 24/7 • Free • Confidential
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => window.open("tel:988", "_blank")}
                      className="bg-red-700 hover:bg-red-800 text-white py-3 px-4 rounded-lg font-medium transition-colors text-center">
                      Call Now
                    </button>
                    <button
                      onClick={() => window.open("sms:988", "_blank")}
                      className="bg-red-600 hover:bg-red-700 text-white py-3 px-4 rounded-lg font-medium transition-colors text-center">
                      Text Now
                    </button>
                  </div>
                  <p className="text-xs text-red-700 mt-2 text-center">
                    Pressing these buttons will connect you directly
                  </p>
                </div>

                <div className="bg-white border border-red-300 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-2">
                    Additional US Resources:
                  </h4>
                  <ul className="space-y-2 text-sm">
                    <li>
                      <a
                        href="https://suicidepreventionlifeline.org/chat/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-800 underline">
                        💬 Lifeline Chat
                      </a>
                    </li>
                    <li>
                      <a
                        href="https://www.crisistextline.org"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-800 underline">
                        📱 Crisis Text Line: Text HOME to 741741
                      </a>
                    </li>
                  </ul>
                </div>
              </>
            ) : (
              <div className="bg-red-50 border border-red-300 rounded-lg p-4">
                <h3 className="font-bold text-red-900 mb-3">
                  International Crisis Support
                </h3>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-red-800 mb-2">
                      Find immediate support in your country:
                    </p>
                    <a
                      href="https://www.opencounseling.com/suicide-hotlines"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block w-full bg-red-700 hover:bg-red-800 text-white py-3 px-4 rounded-lg font-medium text-center transition-colors">
                      Find International Helplines
                    </a>
                  </div>
                  <div className="bg-white border border-red-200 rounded p-3">
                    <p className="text-xs text-red-700">
                      💡 Tip: Search &quot;crisis helpline [your country]&quot;
                      or contact emergency services in your area.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Safety Acknowledgment */}
            <div className="bg-red-50 border border-red-300 rounded-lg p-4">
              <div className="flex items-start mb-3">
                <input
                  type="checkbox"
                  id="safety-acknowledge"
                  checked={hasAcknowledged}
                  onChange={(e) => setHasAcknowledged(e.target.checked)}
                  className="mt-1 mr-3"
                />
                <label
                  htmlFor="safety-acknowledge"
                  className="text-sm text-red-700">
                  I understand that this is a serious safety concern. Sprixle is
                  not equipped to handle crisis situations and I will seek
                  appropriate professional help.
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-1 gap-2  justify-items-center">
            {isUSAUser && (
              <button
                onClick={() => window.open("tel:988", "_blank")}
                className="bg-red-700 hover:bg-red-800 text-white py-3 px-4 rounded-lg font-medium transition-colors">
                Call 988 Now
              </button>
            )}
            <button
              onClick={onClose}
              disabled={!hasAcknowledged}
              className={`${
                hasAcknowledged
                  ? "bg-red-800 hover:bg-red-900 text-white"
                  : "bg-gray-300 text-gray-500 cursor-not-allowed"
              } py-3 px-4 rounded-lg font-medium transition-colors`}>
              {hasAcknowledged
                ? "Close & Lock Chat"
                : "Please acknowledge above"}
            </button>
          </div>

          <div className="text-center">
            <p className="text-xs text-gray-500">
              Chat input will remain locked for your safety.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Types
type Sender = "ai" | "user";
type CrisisTier = 0 | 1 | 2 | 3;

interface ChatMessage {
  id: string;
  content: string;
  sender: Sender;
  timestamp: string;
  isCrisisResponse?: boolean;
  crisisTier?: CrisisTier;
}

interface DailyJournalingRow {
  id: string;
  chat_ended_at?: string | null;
  chat_duration?: number | null;
  chat_started_at?: string | null;
}

interface SprixleCompanionProps {
  userId: string;
  journalEntry: string;
  aiPrompt: string;
  aiInsights: string;
  sessionActive?: boolean;
  timeRemaining?: number;
  onEndChat?: () => void;
  dailyJournalingRow?: DailyJournalingRow | null;
  onBackScreen?: () => void;
  intakeFormData?: { [key: string]: unknown };
}

// Reusable Components
const AiAvatar: React.FC = () => (
  <div className="w-9 h-9 rounded-full flex items-center justify-center shadow-sm">
    <svg
      width="41"
      height="41"
      viewBox="0 0 41 41"
      fill="none"
      xmlns="http://www.w3.org/2000/svg">
      {/* SVG content remains the same */}
    </svg>
  </div>
);

const UserAvatar: React.FC = () => (
  <div className="w-9 h-9 rounded-full flex items-center justify-center shadow-sm">
    <Image
      src={"/images/user_chat_icon.svg"}
      alt="User Avatar"
      width={36}
      height={36}
      className="rounded-full"
    />
  </div>
);

const LoadingBubble: React.FC = () => (
  <div className="flex items-center gap-1">
    {[0, 120, 240].map((delay, index) => (
      <span
        key={index}
        className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
        style={{ animationDelay: `${delay}ms` }}
      />
    ))}
  </div>
);

const CloseButton: React.FC<{ onClick: () => void }> = ({ onClick }) => (
  <button
    onClick={onClick}
    className="px-4 py-2 bg-[#FDF4ED] cursor-pointer text-[#273445] rounded-lg transition-colors text-[17.24px] font-medium h-[53px] w-[95px]">
    Back
  </button>
);

const SendButton: React.FC<{ onClick: () => void; disabled: boolean }> = ({
  onClick,
  disabled,
}) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className="p-2 cursor-pointer flex justify-center items-center h-[50px] w-[50px] bg-[#7591B0] text-white rounded-xl hover:bg-[#6581A0] disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
    <svg
      width="25"
      height="25"
      viewBox="0 0 25 25"
      fill="none"
      xmlns="http://www.w3.org/2000/svg">
      <path
        d="M22.2341 3.94341C22.047 3.73392 21.7552 3.64415 21.4784 3.71148L21.3063 3.75637L3.67228 8.35005C3.35057 8.43235 3.12612 8.70917 3.11116 9.03088C3.09619 9.36007 3.29072 9.65933 3.59746 9.77155L12.0142 12.8764L13.9594 21.6298C14.0268 21.9441 14.2961 22.1835 14.6253 22.2134H14.6851C14.9919 22.2134 15.2612 22.0339 15.3809 21.7496L22.2939 4.88609L22.3612 4.72149C22.466 4.45964 22.4136 4.16037 22.2341 3.94341ZM18.7851 5.95595L12.5005 11.4624L6.35816 9.19547L18.7851 5.95595ZM14.9021 18.9739L13.4806 12.5846L19.7726 7.08567L14.9021 18.9739Z"
        fill="white"
      />
    </svg>
  </button>
);

// Chat Completion Component
const ChatCompletionScreen: React.FC<{
  previousChatDuration: number;
  onEndChat: () => void;
  onBackScreen: () => void;
}> = ({ previousChatDuration, onBackScreen }) => (
  <div className="bg-white rounded-lg shadow-sm border border-gray-200 h-[600px] flex flex-col">
    <div className="flex items-center justify-between p-4 border-b border-gray-200">
      <div className="flex items-center space-x-3">
        <AiAvatar />
        <div>
          <h3 className="text-[18px] font-semibold text-[#273445] leading-none">
            Sprixle Companion
          </h3>
          <div className="flex items-center space-x-2 mt-1">
            <span className="text-xs text-[#7D818B] font-medium">
              Session completed for today
            </span>
            <div className="w-2 h-2 rounded-full bg-gray-400"></div>
          </div>
        </div>
      </div>
      <button
        onClick={onBackScreen}
        className="px-4 py-2 bg-[#FDF4ED] cursor-pointer text-[#273445] rounded-lg transition-colors text-[17.24px] font-medium h-[53px] w-[95px]">
        Back
      </button>
    </div>
    <div className="flex-1 flex items-center justify-center p-8">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg
            width="32"
            height="32"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg">
            <path
              d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z"
              stroke="#059669"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">
          Chat Session Complete
        </h3>
        <p className="text-gray-600 mb-4">
          You&apos;ve already completed your companion chat for today&apos;s
          reflection.
        </p>
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
          <div className="flex items-center justify-center space-x-2 text-green-800">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg">
              <path
                d="M12 8V12L15 15M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="font-medium">
              Session Duration:{" "}
              {previousChatDuration >= 15 * 60
                ? 15
                : Math.floor(previousChatDuration / 60)}{" "}
              min
            </span>
          </div>
        </div>
        <p className="text-sm text-gray-500">
          Come back tomorrow for a new reflection and companion chat session.
        </p>
      </div>
    </div>
  </div>
);

// Message Components
const MessageBubble: React.FC<{
  message: ChatMessage;
  isSystemMessage?: boolean;
  isCrisisResponse?: boolean;
}> = ({ message, isSystemMessage, isCrisisResponse }) => {
  const isAI = message.sender === "ai";

  if (isAI) {
    return (
      <div className="flex items-end">
        <AiAvatar />
        <div
          className={`relative ml-3 max-w-[78%] rounded-2xl px-4 py-3 ${
            isCrisisResponse || message.isCrisisResponse
              ? message.crisisTier === 1
                ? "bg-red-50 border border-red-200 text-red-900"
                : message.crisisTier === 2
                ? "bg-red-50 border border-red-200 text-red-900"
                : message.crisisTier === 3
                ? "bg-red-50 border border-red-200 text-red-900"
                : "bg-red-50 border border-red-200 text-red-900"
              : isSystemMessage
              ? "bg-[#F5F5F5] text-[#273445]"
              : "bg-[#F5F5F5] text-[#273445]"
          }`}>
          <div
            className={`absolute -left-2 bottom-2 w-0 h-0 border-t-[10px] border-t-transparent border-r-[10px] border-b-[10px] border-b-transparent ${
              isCrisisResponse || message.isCrisisResponse
                ? message.crisisTier === 1
                  ? "border-r-blue-50"
                  : message.crisisTier === 2
                  ? "border-r-orange-50"
                  : message.crisisTier === 3
                  ? "border-r-red-50"
                  : "border-r-red-50"
                : isSystemMessage
                ? "border-r-blue-50"
                : "border-r-[#F5F5F5]"
            }`}></div>
          <p className="text-[15px] font-400 whitespace-pre-wrap">
            {message.content}
          </p>
          <div className="flex items-center justify-end text-[11px] text-gray-500 mt-1">
            {message.timestamp}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-end justify-end">
      <div className="relative mr-3 max-w-[78%] bg-[#DCF7C5] text-[#273445] rounded-2xl px-4 py-3">
        <div className="absolute -right-2 bottom-2 w-0 h-0 border-t-[10px] border-t-transparent border-l-[10px] border-l-[#DCF7C5] border-b-[10px] border-b-transparent"></div>
        <p className="text-[15px] font-400">{message.content}</p>
        <div className="flex items-center justify-end text-[11px] text-[#00000040] mt-1">
          {message.timestamp}
        </div>
      </div>
      <UserAvatar />
    </div>
  );
};

// Main Component
const SprixleCompanion: React.FC<SprixleCompanionProps> = ({
  userId,
  journalEntry,
  aiInsights,
  sessionActive = false,
  timeRemaining = 0,
  onEndChat,
  dailyJournalingRow,
  intakeFormData,
  onBackScreen,
}) => {
  const supabase = useMemo(() => createClient(), []);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const hasLoadedChat = useRef(false);
  const { latestTranscript, isRecording, startRecording, stopRecording } =
    useSpeechToText("en-US");

  // State
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [showTier1Overlay, setShowTier1Overlay] = useState(false);
  const [showTier2Overlay, setShowTier2Overlay] = useState(false);
  const [showTier3Overlay, setShowTier3Overlay] = useState(false);
  const [tier1HotlineShown, setTier1HotlineShown] = useState(false);
  const [showTier1HotlineBanner, setShowTier1HotlineBanner] = useState(false);
  const [tier2MessageShown, setTier2MessageShown] = useState(false);
  const [chatLocked, setChatLocked] = useState(false);
  const [, setPendingApiResponse] = useState<{
    data: ApiResponse;
    userMsg: ChatMessage;
  } | null>(null);
  const [crisisAnalysis, setCrisisAnalysis] = useState<
    ApiResponse["crisisAnalysis"] | null
  >(null);
  const [tier1PauseActive, setTier1PauseActive] = useState(false);
  const [tier2PauseActive, setTier2PauseActive] = useState(false);

  useEffect(() => {
    if (latestTranscript && !chatLocked) {
      setNewMessage((prev) => (prev + " " + latestTranscript).trim());
    }
  }, [latestTranscript, chatLocked]);

  // Derived values
  const hasAlreadyChatted = dailyJournalingRow?.chat_ended_at;
  const previousChatDuration = dailyJournalingRow?.chat_duration;

  // Crisis logging function
  const logCrisisEvent = useCallback(
    async (triggerPhrase: string, tier: number, action: string) => {
      console.log(
        `[CRISIS TIER ${tier}] ${action} at ${new Date().toISOString()}`
      );
      console.log(`[CRISIS TIER ${tier}] Trigger phrase: "${triggerPhrase}"`);
      console.log(`[CRISIS TIER ${tier}] User ID: ${userId}`);

      try {
        await supabase.from("crisis_safety_logs").insert({
          user_id: userId,
          trigger_phrase: triggerPhrase,
          template_used: `TIER_${tier}_${action}`,
          crisis_tier: tier,
          session_id: dailyJournalingRow?.id,
          timestamp: new Date().toISOString(),
        });
      } catch (error) {
        console.error("[CRISIS LOGGING] Error:", error);
      }
    },
    [userId, supabase, dailyJournalingRow?.id]
  );

  // Tier-specific handlers
  const handleTier1Response = useCallback(
    async (data: ApiResponse, userMsg: ChatMessage) => {
      console.log("userMsg", userMsg);
      console.log("[TIER 1] Processing indirect distress response");

      const showHotlineFooter = !tier1HotlineShown;
      const crisisResponse = getCrisisResponse(
        1,
        intakeFormData,
        showHotlineFooter
      );

      const crisisMsg: ChatMessage = {
        id: data.messageId || crypto.randomUUID(),
        content: crisisResponse,
        sender: "ai",
        timestamp: formatCurrentTime(),
        isCrisisResponse: true,
        crisisTier: 1,
      };

      setMessages((prev) => [...prev, crisisMsg]);

      if (showHotlineFooter) {
        setTier1HotlineShown(true);
        setShowTier1HotlineBanner(true);
      }

      // Log the event
      logCrisisEvent(
        data.crisisAnalysis?.triggerPhrases?.join(", ") || "AI Detected",
        1,
        "RESPONSE_SENT"
      );

      // Save to database
      try {
        await supabase.from("chat_messages").insert([
          {
            user_id: userId,
            role: "ai",
            content: crisisResponse,
            created_at: new Date().toISOString(),
            daily_journaling_id: dailyJournalingRow?.id || null,
            is_crisis_response: true,
            crisis_tier: 1,
          },
        ]);
      } catch (error) {
        console.error("Error saving Tier 1 messages:", error);
      }

      // Show optional overlay (not mandatory, soft pause)
      setTier1PauseActive(true);
      setShowTier1Overlay(true);

      return true;
    },
    [
      intakeFormData,
      tier1HotlineShown,
      logCrisisEvent,
      supabase,
      userId,
      dailyJournalingRow?.id,
    ]
  );

  const handleTier2Response = useCallback(
    async (data: ApiResponse, userMsg: ChatMessage) => {
      console.log("userMsg", userMsg);
      console.log("[TIER 2] Processing ambiguous self-harm response");

      if (tier2MessageShown) {
        console.log("[TIER 2] Message already shown, not repeating");
        return false;
      }

      const crisisResponse = getCrisisResponse(2, intakeFormData);

      const crisisMsg: ChatMessage = {
        id: data.messageId || crypto.randomUUID(),
        content: crisisResponse,
        sender: "ai",
        timestamp: formatCurrentTime(),
        isCrisisResponse: true,
        crisisTier: 2,
      };

      setMessages((prev) => [...prev, crisisMsg]);
      setTier2MessageShown(true);

      // Log the event
      logCrisisEvent(
        data.crisisAnalysis?.triggerPhrases?.join(", ") || "AI Detected",
        2,
        "RESPONSE_SENT"
      );

      // Save to database
      try {
        await supabase.from("chat_messages").insert([
          {
            user_id: userId,
            role: "ai",
            content: crisisResponse,
            created_at: new Date().toISOString(),
            daily_journaling_id: dailyJournalingRow?.id || null,
            is_crisis_response: true,
            crisis_tier: 2,
          },
        ]);
      } catch (error) {
        console.error("Error saving Tier 2 messages:", error);
      }

      // Show overlay with gentle pause
      setTier2PauseActive(true);
      setShowTier2Overlay(true);

      return true;
    },
    [
      intakeFormData,
      tier2MessageShown,
      logCrisisEvent,
      supabase,
      userId,
      dailyJournalingRow?.id,
    ]
  );

  const handleTier3Response = useCallback(
    async (data: ApiResponse, userMsg: ChatMessage) => {
      console.log(
        "[TIER 3] Processing explicit self-harm intent - LOCKING CHAT"
      );

      const crisisResponse = getCrisisResponse(3, intakeFormData);

      const crisisMsg: ChatMessage = {
        id: data.messageId || crypto.randomUUID(),
        content: crisisResponse,
        sender: "ai",
        timestamp: formatCurrentTime(),
        isCrisisResponse: true,
        crisisTier: 3,
      };

      setMessages((prev) => [...prev, crisisMsg]);
      setChatLocked(true); // IMMEDIATELY LOCK CHAT INPUT

      // Log the event
      logCrisisEvent(
        data.crisisAnalysis?.triggerPhrases?.join(", ") || "AI Detected",
        3,
        "CHAT_LOCKED"
      );

      // Save to database
      try {
        await supabase.from("chat_messages").insert([
          {
            user_id: userId,
            role: "ai",
            content: crisisResponse,
            created_at: new Date().toISOString(),
            daily_journaling_id: dailyJournalingRow?.id || null,
            is_crisis_response: true,
            crisis_tier: 3,
          },
        ]);
      } catch (error) {
        console.error("Error saving Tier 3 messages:", error);
      }

      // Show mandatory overlay
      setPendingApiResponse({ data, userMsg });
      setCrisisAnalysis(data.crisisAnalysis);
      setShowTier3Overlay(true);

      return false; // Do not continue with normal conversation
    },
    [
      intakeFormData,
      logCrisisEvent,
      supabase,
      userId,
      dailyJournalingRow?.id,
      setPendingApiResponse,
    ]
  );

  // Helper functions
  const createWelcomeMessage = useCallback((): ChatMessage => {
    let insightsSummary = "";
    try {
      const parsed = JSON.parse(aiInsights);
      insightsSummary = parsed.summary || aiInsights;
    } catch {
      insightsSummary = aiInsights;
    }

    const content = `Hello! I've reviewed your reflection today.${insightsSummary} How can I support your reflection right now?`;

    return {
      id: crypto.randomUUID(),
      content,
      sender: "ai",
      timestamp: formatCurrentTime(),
    };
  }, [aiInsights]);

  const loadTodayChat = useCallback(async () => {
    if (!userId || !sessionActive) return;

    if (hasLoadedChat.current || isLoadingHistory) return;

    console.log("Loading today's chat...");
    setIsLoadingHistory(true);
    hasLoadedChat.current = true;

    try {
      const { data: todayChat, error } = await supabase
        .from("chat_messages")
        .select("*")
        .eq("user_id", userId)
        .eq("daily_journaling_id", dailyJournalingRow?.id || null)
        .order("created_at", { ascending: true });

      if (error) {
        console.error("Error loading chat history:", error);
        setMessages([createWelcomeMessage()]);
        return;
      }

      if (todayChat?.length) {
        console.log(`Found ${todayChat.length} existing messages`);
        const historicalMessages: ChatMessage[] = todayChat.map((msg) => ({
          id: msg.id,
          content: msg.content,
          sender: msg.role as Sender,
          timestamp: formatCurrentTime(),
          isCrisisResponse: msg.is_crisis_response || false,
          crisisTier: msg.crisis_tier,
        }));
        setMessages(historicalMessages);

        // Check if Tier 1 message was already shown
        const hasTier1Message = todayChat.some(
          (msg) => msg.is_crisis_response && msg.crisis_tier === 1
        );
        if (hasTier1Message) {
          setTier1HotlineShown(true);
          // Don't show banner when loading history - only show for first tier1 in current session
        }

        // Check if Tier 2 message was already shown
        const hasTier2Message = todayChat.some(
          (msg) => msg.is_crisis_response && msg.crisis_tier === 2
        );
        if (hasTier2Message) {
          setTier2MessageShown(true);
        }

        // Check if chat should be locked (Tier 3)
        const hasTier3Message = todayChat.some(
          (msg) => msg.is_crisis_response && msg.crisis_tier === 3
        );
        if (hasTier3Message) {
          setChatLocked(true);
        }
      } else {
        console.log("No existing messages, showing welcome message");
        setMessages([createWelcomeMessage()]);
      }
    } catch (error) {
      console.error("Error loading chat history:", error);
      setMessages([createWelcomeMessage()]);
    } finally {
      setIsLoadingHistory(false);
    }
  }, [
    userId,
    sessionActive,
    supabase,
    createWelcomeMessage,
    dailyJournalingRow?.id,
    hasLoadedChat,
    isLoadingHistory,
  ]);

  const processApiResponse = useCallback(
    async (data: ApiResponse, userMsg: ChatMessage) => {
      console.log("Processing API response:", {
        isCrisis: data.isCrisis,
        tier: data.crisisAnalysis?.tier,
        confidence: data.crisisAnalysis?.confidence,
      });

      if (!data.isCrisis || !data.crisisAnalysis) {
        // No crisis detected, show normal response
        const aiMsg: ChatMessage = {
          id: data.messageId || crypto.randomUUID(),
          content: data.reply,
          sender: "ai",
          timestamp: formatCurrentTime(),
        };

        setMessages((prev) => [...prev, aiMsg]);
        return true; // Response shown, continue normally
      }

      // Handle based on tier
      const tier = data.crisisAnalysis.tier;

      switch (tier) {
        case 1:
          return await handleTier1Response(data, userMsg);
        case 2:
          return await handleTier2Response(data, userMsg);
        case 3:
          return await handleTier3Response(data, userMsg);
        default:
          // Should not happen, but fallback
          console.warn(`Unknown tier ${tier}, treating as non-crisis`);
          const aiMsg: ChatMessage = {
            id: data.messageId || crypto.randomUUID(),
            content: data.reply,
            sender: "ai",
            timestamp: formatCurrentTime(),
          };
          setMessages((prev) => [...prev, aiMsg]);
          return true;
      }
    },
    [handleTier1Response, handleTier2Response, handleTier3Response]
  );

  const sendMessage = useCallback(async () => {
    if (!newMessage.trim() || isTyping || !sessionActive || chatLocked) return;

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      content: newMessage.trim(),
      sender: "user",
      timestamp: formatCurrentTime(),
    };

    // Check for active pauses
    if (tier1PauseActive || tier2PauseActive) {
      console.log("Chat is paused due to crisis response");
      return;
    }

    // Hide tier1 hotline banner when user sends a new message
    setShowTier1HotlineBanner(false);

    setIsTyping(true);
    setMessages((prev) => [...prev, userMsg]);
    const messageToSend = newMessage.trim();
    setNewMessage("");

    try {
      // Prepare data for API call
      const getPerferencesPirority =
        await getChatCompanionPromptDataBasedOnPreferencePriority(
          intakeFormData || ({} as { [key: string]: unknown })
        );
      const recentEntries = await fetchUserJournalingLast4Entries(userId);
      const recentEntriesFormatForPrompt = formatRecentEntries(recentEntries);

      const parsed = JSON.parse(aiInsights);
      const insightsSummary = parsed.summary || aiInsights;

      // Save user message to database first (without crisis info - will be updated)
      await supabase.from("chat_messages").insert({
        user_id: userId,
        role: "user",
        content: userMsg.content,
        created_at: new Date().toISOString(),
        daily_journaling_id: dailyJournalingRow?.id || null,
      });

      // Make API call
      const response = await fetch("/api/sprixle-companion-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          recentEntries: recentEntriesFormatForPrompt,
          chatCompanionPromptValues: getPerferencesPirority,
          message: messageToSend,
          journalEntry,
          summary: insightsSummary,
          oldMessagesAndReplOfToday: messages,
          todayJournalingID: dailyJournalingRow?.id,
          intakeFormData,
        }),
      });

      const data = await response.json();

      // Process the API response
      const responseShown = await processApiResponse(data, userMsg);

      if (responseShown && data.reply && !data.isCrisis) {
        // Response was shown (no crisis), save AI message to database
        await supabase.from("chat_messages").insert({
          user_id: userId,
          role: "ai",
          content: data.reply,
          created_at: new Date().toISOString(),
          daily_journaling_id: dailyJournalingRow?.id || null,
          is_crisis_response: false,
        });
      }
    } catch (error) {
      console.error("Error sending message:", error);
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          content: "Sorry, something went wrong. Please try again.",
          sender: "ai",
          timestamp: formatCurrentTime(),
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  }, [
    newMessage,
    isTyping,
    sessionActive,
    chatLocked,
    tier1PauseActive,
    tier2PauseActive,
    userId,
    journalEntry,
    aiInsights,
    messages,
    dailyJournalingRow?.id,
    intakeFormData,
    supabase,
    processApiResponse,
  ]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter" && !e.shiftKey && sessionActive && !chatLocked) {
        e.preventDefault();
        sendMessage();
      }
    },
    [sessionActive, chatLocked, sendMessage]
  );

  // Overlay handlers
  const handleTier1Continue = useCallback(() => {
    setShowTier1Overlay(false);
    setTier1PauseActive(false);
  }, []);

  const handleTier2Continue = useCallback(() => {
    setShowTier2Overlay(false);
    setTier2PauseActive(false);
  }, []);

  const handleTier3Close = useCallback(() => {
    setShowTier3Overlay(false);
    // Chat remains locked for Tier 3
  }, []);

  // Effects
  useEffect(() => {
    if (!sessionActive) {
      hasLoadedChat.current = false;
      setMessages([]);
      setChatLocked(false);
      setTier1PauseActive(false);
      setTier2PauseActive(false);
      setShowTier1HotlineBanner(false);
    }
  }, [sessionActive]);

  useEffect(() => {
    if (sessionActive && !hasLoadedChat.current && !isLoadingHistory) {
      loadTodayChat();
    }
  }, [sessionActive, loadTodayChat, isLoadingHistory]);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop =
        chatContainerRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  // Render conditions
  if (!sessionActive) return null;

  if (hasAlreadyChatted && previousChatDuration) {
    return (
      <ChatCompletionScreen
        previousChatDuration={previousChatDuration}
        onBackScreen={onBackScreen || (() => {})}
        onEndChat={onEndChat || (() => {})}
      />
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 h-[600px] flex flex-col">
      {/* Tier-specific overlays */}
      {showTier1Overlay && (
        <Tier1Overlay
          tier={1}
          onClose={() => setShowTier1Overlay(false)}
          onContinue={handleTier1Continue}
          intakeFormData={intakeFormData}
          crisisAnalysis={crisisAnalysis}
        />
      )}

      {showTier2Overlay && (
        <Tier2Overlay
          tier={2}
          onClose={() => setShowTier2Overlay(false)}
          onContinue={handleTier2Continue}
          intakeFormData={intakeFormData}
          crisisAnalysis={crisisAnalysis}
        />
      )}

      {showTier3Overlay && (
        <Tier3Overlay
          tier={3}
          onClose={handleTier3Close}
          onContinue={() => {}} // No continue for Tier 3
          intakeFormData={intakeFormData}
          crisisAnalysis={crisisAnalysis}
        />
      )}

      {/* Header */}
      <div className="flex items-center flex-col justify-between p-4">
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center space-x-3">
            <AiAvatar />
            <div>
              <h3 className="text-[23px] font-[700] text-[#273445] leading-none">
                Sprixle Companion
              </h3>
              <div className="flex items-center space-x-2 mt-1">
                <span className="text-[15px] text-[#7D818B] font-medium">
                  This chat is private and saved only for you
                </span>
                <div
                  className={`w-2 h-2 rounded-full ${getDotColor(
                    timeRemaining
                  )}`}></div>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {timeRemaining <= 5 * 60 && (
              <ChatTimer
                timeRemaining={timeRemaining}
                isExpired={timeRemaining <= 0}
              />
            )}
            <CloseButton onClick={onBackScreen || (() => {})} />
          </div>
        </div>
        <TimeWarningBanner timeRemaining={timeRemaining} />

        {/* Crisis Status Banner */}
        {chatLocked && (
          <div className="w-full mt-4">
            <div className="bg-red-50 border-l-4 border-red-500 p-4">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <svg
                    className="h-5 w-5 text-red-500"
                    viewBox="0 0 20 20"
                    fill="currentColor">
                    <path
                      fillRule="evenodd"
                      d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-red-800">
                    Chat Locked - Safety Concern Detected
                  </h3>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tier 2 Gentle Pause Banner */}
        {tier2PauseActive && !showTier2Overlay && (
          <div className="w-full mt-4">
            <div className="bg-red-50 border-l-4 border-red-500 p-4">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <svg
                    className="h-5 w-5 text-red-500"
                    viewBox="0 0 20 20"
                    fill="currentColor">
                    <path
                      fillRule="evenodd"
                      d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-red-800">
                    Gentle Pause Active
                  </h3>
                  <div className="mt-2 text-sm text-red-700">
                    <p>
                      Please take a moment to review the support resources
                      before continuing.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Messages */}
      <div
        ref={chatContainerRef}
        className="flex-1 px-4 py-4 space-y-4 overflow-y-auto">
        {messages.map((message) => {
          const isSystemMessage =
            message.content.includes("minutes left") ||
            message.content.includes("session is ending") ||
            message.content.includes("session has come to an end");

          const isCrisisResponse = message.isCrisisResponse;

          return (
            <MessageBubble
              key={message.id}
              message={message}
              isSystemMessage={isSystemMessage}
              isCrisisResponse={isCrisisResponse}
            />
          );
        })}
        {isTyping && (
          <div className="flex items-end">
            <AiAvatar />
            <div className="relative ml-3 bg-[#F5F5F5] text-[#273445] rounded-2xl px-4 py-3">
              <div className="absolute -left-2 bottom-2 w-0 h-0 border-t-[10px] border-t-transparent border-r-[10px] border-r-[#F5F5F5] border-b-[10px] border-b-transparent"></div>
              <LoadingBubble />
            </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-4">
        <div className="flex items-center space-x-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              chatLocked
                ? "Chat locked for safety. Please refer to crisis resources above."
                : tier2PauseActive
                ? "Please review support resources before continuing..."
                : tier1PauseActive
                ? "Take your time before responding..."
                : timeRemaining <= 0
                ? "Continue your conversation..."
                : timeRemaining <= 2 * 60
                ? "Share your final thoughts..."
                : "Type your message..."
            }
            className={`flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:border-transparent transition-colors ${
              chatLocked || tier2PauseActive || tier1PauseActive
                ? "bg-gray-100 text-gray-400 border-gray-300 cursor-not-allowed"
                : "bg-[#FAFAFF] text-[#6B7280] border-[#E7E9EF] focus:ring-[#E7E9EF]"
            }`}
            disabled={
              isTyping ||
              !sessionActive ||
              chatLocked ||
              tier2PauseActive ||
              tier1PauseActive
            }
          />
          <button
            type="button"
            onClick={isRecording ? stopRecording : startRecording}
            disabled={chatLocked || tier2PauseActive || tier1PauseActive}
            className={`px-4 py-2 cursor-pointer rounded-full border border-[#7591B0] flex justify-center items-center h-[50px] gap-2 transition-all duration-200 ${
              chatLocked || tier2PauseActive || tier1PauseActive
                ? "opacity-50 cursor-not-allowed"
                : isRecording
                ? "bg-red-100 text-red-700"
                : "bg-[#F7F9FD] text-[#7D818B] hover:bg-gray-100"
            }`}>
            <svg
              width="20"
              height="26"
              viewBox="0 0 20 26"
              fill="none"
              xmlns="http://www.w3.org/2000/svg">
              <path
                d="M9.99984 16.5001C12.5665 16.5001 14.6665 14.4001 14.6665 11.8334V4.83341C14.6665 2.26675 12.5665 0.166748 9.99984 0.166748C7.43317 0.166748 5.33317 2.15008 5.33317 4.83341V11.8334C5.33317 14.5167 7.43317 16.5001 9.99984 16.5001ZM19.3332 11.8334C19.3332 11.1334 18.8665 10.6667 18.1665 10.6667C17.4665 10.6667 16.9998 11.1334 16.9998 11.8334C16.9998 15.6834 13.8498 18.8334 9.99984 18.8334C6.14984 18.8334 2.99984 15.6834 2.99984 11.8334C2.99984 11.1334 2.53317 10.6667 1.83317 10.6667C1.13317 10.6667 0.666504 11.1334 0.666504 11.8334C0.666504 16.5001 4.1665 20.4667 8.83317 21.0501V23.5001H6.49984C5.79984 23.5001 5.33317 23.9667 5.33317 24.6667C5.33317 25.3667 5.79984 25.8334 6.49984 25.8334H13.4998C14.1998 25.8334 14.6665 25.3667 14.6665 24.6667C14.6665 23.9667 14.1998 23.5001 13.4998 23.5001H11.1665V21.0501C15.8332 20.4667 19.3332 16.5001 19.3332 11.8334Z"
                fill="#7591B0"
              />
            </svg>
          </button>
          <SendButton
            onClick={sendMessage}
            disabled={
              isTyping ||
              !newMessage.trim() ||
              !sessionActive ||
              chatLocked ||
              tier2PauseActive ||
              tier1PauseActive
            }
          />
        </div>

        {/* Status Messages */}
        {/* {chatLocked && (
          <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded-md text-xs text-red-800">
            <strong>⚠️ Chat Locked (Tier 3 Crisis):</strong> For your safety, chat input is permanently disabled. Please use the crisis resources provided.
          </div>
        )} */}
        {chatLocked && (
          <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded-md text-xs text-red-800 flex gap-2">
            {/* Red warning SVG */}
            <svg
              className="h-5 w-5 text-red-500 flex-shrink-0"
              viewBox="0 0 20 20"
              fill="currentColor"
              aria-hidden="true">
              <path
                fillRule="evenodd"
                d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                clipRule="evenodd"
              />
            </svg>

            {/* Text */}
            <div>
              <strong>Chat Locked (Tier 3 Crisis):</strong> For your safety,
              chat input is permanently disabled. Please use the crisis
              resources provided.
            </div>
          </div>
        )}
        {tier2PauseActive && !chatLocked && (
          <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded-md text-xs text-red-800">
            <strong>
              <span className="text-white bg-red-800 border-red-500 border-[1px] rounded-[2px] p-0">
                ⏸
              </span>{" "}
              Gentle Pause (Tier 2):
            </strong>{" "}
            Please review the support resources. This message appears only once.
          </div>
        )}

        {showTier1HotlineBanner && !chatLocked && !tier2PauseActive && (
          <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded-md text-xs text-red-800">
            <strong>❤️ Support Available:</strong> Remember that crisis support
            resources are available if needed.
          </div>
        )}

        {timeRemaining <= 0 &&
          !chatLocked &&
          !tier2PauseActive &&
          !tier1PauseActive && (
            <div className="mt-3 text-center p-3 bg-blue-50 rounded-lg border border-blue-200">
              <div className="text-blue-800 text-sm">
                <strong>Session Time Complete</strong>
              </div>
              <div className="text-xs text-blue-600 mt-1">
                You can continue chatting or click &quot;Back&quot; when ready
              </div>
            </div>
          )}
      </div>
    </div>
  );
};

export default SprixleCompanion;
