"use client";
import React, { useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { useToast, EmojiPickerModal } from "@/components/ui";
import Image from "next/image";
import { useAuth } from "@/contexts/AuthContext";

const EMOTIONAL_ENERGY_OPTIONS = [
  {
    option: "I feel stressed or anxious",
    svg: "/images/svg/client-dashboard/prompt-pre-checkin/black-small-bolt.svg",
  },
  {
    option: "I feel unsteady and overwhelmed",
    svg: "/images/svg/client-dashboard/prompt-pre-checkin/black-small-brain.svg",
  },
  {
    option: "I am navigating some heaviness",
    svg: "/images/svg/client-dashboard/prompt-pre-checkin/black-small-heart.svg",
  },
  {
    option: "I am in a neutral place, holding steady",
    svg: "/images/svg/client-dashboard/prompt-pre-checkin/black-small-line.svg",
  },
  {
    option: "I feel calm and clear",
    svg: "/images/svg/client-dashboard/prompt-pre-checkin/black-small-sun.svg",
  },
  {
    option: "I feel strong and resourced",
    svg: "/images/svg/client-dashboard/prompt-pre-checkin/black-small-tree.svg",
  },
  {
    option: "I feel hopeful and optimistic",
    svg: "/images/svg/client-dashboard/prompt-pre-checkin/black-small-star.svg",
  },
];

const SOMATIC_LOCATIONS = [
  "Chest tightness",
  "Throat tightness",
  "Jaw or teeth clench",
  "Head pressure",
  "Stomach knot",
  "Shoulder tension",
  "Heavy limbs",
  "Back tension",
  "Neck tension",
  "None or not sure",
];

const OPEN_PROMPTS = [
  "What's one word for how you feel right now?",
  "Where do you notice tension in your body?",
  "What color matches your mood?",
  "What do you need most today?",
];

function getRotatingPrompt(sessionId?: string) {
  if (!sessionId || sessionId.trim() === "") {
    return OPEN_PROMPTS[Math.floor(Math.random() * OPEN_PROMPTS.length)];
  }
  const idx =
    Math.abs(sessionId.split("").reduce((a, c) => a + c.charCodeAt(0), 0)) %
    OPEN_PROMPTS.length;
  return OPEN_PROMPTS[idx];
}

interface MoodCheckin {
  id: string;
  user_id: string;
  journal_id: string;
  pre_energy: string;
  pre_somatic: string[];
  pre_prompt?: string;
  pre_response?: string;
  post_energy?: string;
  post_somatic?: string[];
  post_response?: string;
  created_at: string;
}

interface MoodCheckinFlowProps {
  journalId: string;
  step: "pre" | "post";
  existingCheckin?: MoodCheckin | null;
  onComplete?: (checkin: MoodCheckin) => void;
}

const MoodCheckinFlow: React.FC<MoodCheckinFlowProps> = ({
  journalId,
  step,
  existingCheckin,
  onComplete,
}) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const supabase = createClient();

  const [loading, setLoading] = useState(false);
  const [showEmojiModal, setShowEmojiModal] = useState(false);

  // Pre states
  const [preEnergy, setPreEnergy] = useState(existingCheckin?.pre_energy || "");
  const [preSomatic, setPreSomatic] = useState<string[]>(
    existingCheckin?.pre_somatic || []
  );
  const [preEmoji, setPreEmoji] = useState("");
  const [prePrompt] = useState(getRotatingPrompt(journalId));
  const [preResponse, setPreResponse] = useState(
    existingCheckin?.pre_response || ""
  );

  // Post states
  const [postEnergy, setPostEnergy] = useState(
    existingCheckin?.post_energy || ""
  );
  const [postSomatic, setPostSomatic] = useState<string[]>(
    existingCheckin?.post_somatic || []
  );
  const [postEmoji, setPostEmoji] = useState("");
  const [postResponse, setPostResponse] = useState(
    existingCheckin?.post_response || ""
  );

  const isPre = step === "pre";
  const currentEnergy = isPre ? preEnergy : postEnergy;
  const currentSomatic = isPre ? preSomatic : postSomatic;
  const currentResponse = isPre ? preResponse : postResponse;
  const currentEmoji = isPre ? preEmoji : postEmoji;

  const setCurrentEnergy = isPre ? setPreEnergy : setPostEnergy;
  const setCurrentSomatic = isPre ? setPreSomatic : setPostSomatic;
  const setCurrentResponse = isPre ? setPreResponse : setPostResponse;
  const setCurrentEmoji = isPre ? setPreEmoji : setPostEmoji;

  const handleSomaticChange = (location: string) => {
    setCurrentSomatic((prev) =>
      prev.includes(location)
        ? prev.filter((s) => s !== location)
        : [...prev, location]
    );
  };

  const handleEmojiSelect = (emoji: string) => {
    setCurrentEmoji(emoji);
  };

  const handleSubmit = async () => {
    if (
      !user?.id ||
      !journalId ||
      !currentEnergy ||
      currentSomatic.length === 0 ||
      !currentResponse
    ) {
      showToast({
        type: "error",
        title: "Missing Data",
        message: "Please complete all required fields.",
      });
      return;
    }

    setLoading(true);

    try {
      console.log("isPre:", isPre);
      console.log("userId:", user.id);
      console.log("journalId:", journalId);
      console.log("preEnergy:", preEnergy);
      console.log("preSomatic:", preSomatic);
      console.log("prePrompt:", prePrompt);
      console.log("preResponse:", preResponse);
      console.log("preEmoji:", preEmoji);
      console.log("postEnergy:", postEnergy);
      console.log("postSomatic:", postSomatic);
      console.log("postResponse:", postResponse);
      console.log("postEmoji:", postEmoji);
      if (isPre) {
        // Create new mood check-in record
        console.log("Is Pre mood ");
        const { data, error } = await supabase
          .from("mood_checkins")
          .insert({
            user_id: user.id,
            journal_id: journalId,
            pre_energy: preEnergy,
            pre_somatic: preSomatic,
            pre_prompt: prePrompt,
            pre_response: preResponse,
            pre_emoji: preEmoji,
          })
          .select("*")
          .single();

        if (error) throw error;
        console.log("Complete CHECKIN QUERY", data);
        if (onComplete) onComplete(data);
        showToast({
          type: "success",
          title: "Pre Check-in Saved",
          message: "Ready to start journaling!",
        });
      } else {
        // Update existing record with post data
        console.log("Enter here mood checkins 01");

        if (!existingCheckin?.id) {
          throw new Error("No existing check-in found");
        }
        console.log("existingCheckin", existingCheckin?.id);

        console.log("Enter here mood checkins");
        const { data, error } = await supabase
          .from("mood_checkins")
          .update({
            post_energy: postEnergy,
            post_somatic: postSomatic,
            post_response: postResponse,
            post_emoji: postEmoji,
          })
          .eq("id", existingCheckin.id)
          .select("*")
          .single();
        console.log("RUn The Query", data);
        if (error) throw error;

        if (onComplete) onComplete(data);
        showToast({
          type: "success",
          title: "Post Check-out Complete",
          message: "Your mood reflection has been saved!",
        });
      }
      console.log("COnsole From Outside");
    } catch (error: unknown) {
      console.error("Error saving mood check-in:", error);
      showToast({
        type: "error",
        title: "Save Failed",
        message:
          error instanceof Error
            ? error.message
            : "Failed to save mood check-in",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg  shadow-sm border border-[#D1DFD6] p-6 w-full">
      <h2 className="text-xl text-[#273445] font-semibold text-center mb-2">
        {isPre
          ? "How are you feeling as you begin?"
          : "How are you feeling after reflecting?"}
      </h2>
      <h3 className="text-base text-[#7D818B] font-medium text-center mb-4">
        {isPre ? "Pre Mood Check-Ins" : "Post Mood Check-Outs"}
      </h3>

      {/* Emotional Energy Options */}
      <div className="mb-4">
        <label className="block font-medium mb-2 text-base text-[#000000]">
          Select what resonates most:
        </label>
        <div className="space-y-2 mb-6">
          {EMOTIONAL_ENERGY_OPTIONS.map((opt) => (
            <button
              key={opt.option}
              onClick={() => setCurrentEnergy(opt.option)}
              className={`flex w-full text-left cursor-pointer px-4 py-3 rounded-lg border border-[#D1DFD6] text-[#273445] text-base transition ${
                currentEnergy === opt.option
                  ? "bg-[#7591B0] text-white border-[#D1DFD6]"
                  : "bg-[#F7F9FD] border-[#D1DFD6]"
              }`}>
              <div className="flex gap-3 items-center ">
                <Image src={opt.svg} alt="svg icon" width={15} height={15} />
                {opt.option}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Open Text Response */}
      <div className="mb-6">
        <label className="block text-base font-medium mb-2 text-[#000000]">
          {isPre
            ? prePrompt
            : "Name what emotion or feeling feels most present for you now, after writing."}
        </label>
        <textarea
          value={currentResponse}
          onChange={(e) => setCurrentResponse(e.target.value)}
          placeholder="Take your time to reflect..."
          className="bg-[#F7F9FD] w-full p-3 border border-[#D1DFD6] rounded-lg focus:ring-2 focus:ring-[#7591B0] focus:border-transparent text-sm text-[#7D818B] placeholder:text-[#7D818B] transition"
          rows={3}
          disabled={loading}
        />
      </div>

      {/* Somatic Locations */}
      <div className="mb-6">
        <label className="block text-base font-medium mb-2 text-[#000000]">
          Where do you notice this in your body?
        </label>
        <div className="flex flex-wrap gap-2">
          {SOMATIC_LOCATIONS.map((location) => (
            <button
              key={location}
              type="button"
              onClick={() => handleSomaticChange(location)}
              className={`px-3 py-2 rounded-full cursor-pointer text-sm border border-[#E7E9EF] text-[#344256] ${
                currentSomatic.includes(location)
                  ? "bg-[#7591B0] text-white border-[#7591B0]"
                  : "border-[#E7E9EF] bg-[#E7E9EF] text-[#344256]"
              }`}
              disabled={loading}>
              {location}
            </button>
          ))}
        </div>
      </div>

      {/* Emoji Picker Button */}
      <div className="mb-4">
        <label className="block font-medium mb-2 text-base text-[#000000]">
          Select quick mood emoji (optional)
        </label>
        <button
          type="button"
          onClick={() => setShowEmojiModal(true)}
          className="flex items-center justify-between w-full cursor-pointer p-3 border border-[#E7E9EF] bg-[#F7F9FD] rounded-lg hover:bg-[#F0F4F8] transition-colors"
          disabled={loading}>
          <div className="flex items-center space-x-3">
            {currentEmoji ? (
              <>
                <span className="text-2xl">{currentEmoji}</span>
                <span className="text-sm text-[#273445]">Emoji selected</span>
              </>
            ) : (
              <span className="text-sm text-[#7D818B]">
                Choose an emoji to represent your mood
              </span>
            )}
          </div>
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="text-[#7D818B]">
            <path
              d="M6 12L10 8L6 4"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      {/* Emoji Picker Modal */}
      <EmojiPickerModal
        isOpen={showEmojiModal}
        onClose={() => setShowEmojiModal(false)}
        onEmojiSelect={handleEmojiSelect}
        selectedEmoji={currentEmoji}
      />

      <button
        onClick={handleSubmit}
        disabled={
          loading ||
          !currentEnergy ||
          currentSomatic.length === 0 ||
          !currentResponse
        }
        className="w-full cursor-pointer px-6 py-3 bg-[#7591B0] text-white rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
        {loading
          ? "Saving..."
          : isPre
          ? "Continue to Journaling"
          : "Complete Check-out"}
      </button>
    </div>
  );
};

export default MoodCheckinFlow;
