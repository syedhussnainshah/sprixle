"use client";

import Image from "next/image";
import React, { useState } from "react";

const EMOTION_EMOJIS = ["😊", "😌", "😔", "😢", "😡", "😬", "💪", "😇", "✨"] as const;
const MIN_INTENSITY = 1;
const MAX_INTENSITY = 10;
const DEFAULT_INTENSITY = 5;

interface CBTFormData {
  situation: string;
  automaticThought: string;
  emotion: string;
  intensity: number;
  evidenceFor: string;
  evidenceAgainst: string;
  balancedThought: string;
  shareWithClient: "off" | "on";
}

const CBTDashboard = () => {
  const [selectedEmoji, setSelectedEmoji] = useState<string>("");
  const [intensity, setIntensity] = useState<number>(DEFAULT_INTENSITY);
  const [formData, setFormData] = useState<CBTFormData>({
    situation: "",
    automaticThought: "",
    emotion: "",
    intensity: DEFAULT_INTENSITY,
    evidenceFor: "",
    evidenceAgainst: "",
    balancedThought: "",
    shareWithClient: "off",
  });

  const handleInputChange = (
    field: keyof CBTFormData,
    value: string | number
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleIntensityChange = (value: number) => {
    setIntensity(value);
    handleInputChange("intensity", value);
  };

  const handleEmojiSelect = (emoji: string) => {
    setSelectedEmoji(emoji);
    handleInputChange("emotion", emoji);
  };

  const handleSave = () => {
    // TODO: Implement save functionality
    console.log("Saving CBT log:", formData);
  };

  return (
    <div className="w-full flex flex-col items-center">
      <div className="w-full min-h-[816px] bg-white border border-[#F5F5F5] rounded-[22px] shadow-sm p-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <div className="w-[58px] h-[58px] rounded-[13px] bg-[#EDECF1] flex items-center justify-center">
            <Image
              src="/images/brain.svg"
              alt="CBT Thought Log"
              width={44}
              height={44}
            />
          </div>
          <div>
            <h1 className="font-['Inter'] font-bold text-[22px] text-[#273445] tracking-[-0.002em]">
              CBT Thought Log
            </h1>
            <p className="font-['Inter'] font-medium text-[16px] tracking-[-0.005em] text-[#7D818B]">
              Record and reframe your automatic thoughts
            </p>
          </div>
        </div>

        <hr className="border-[2px] border-t border-[#F5F5F5] mb-3" />

        {/* Fields */}
        <div className="flex flex-col gap-5">
          {/* Situation */}
          <div>
            <label
              htmlFor="situation"
              className="font-['Inter'] font-semibold text-[16px] text-[#273445] tracking-[-0.003em] block mb-2"
            >
              Situation
            </label>
            <input
              id="situation"
              type="text"
              placeholder="What happened? Where were you?"
              value={formData.situation}
              onChange={(e) => handleInputChange("situation", e.target.value)}
              className="w-full h-[39px] bg-[#F5F5F5] rounded-[10px] placeholder-[#626784] px-4 text-[#1D2026] focus:outline-none focus:border-[#7591B0] transition-colors"
            />
          </div>

          {/* Automatic Thought */}
          <div>
            <label
              htmlFor="automaticThought"
              className="font-['Inter'] font-semibold text-[16px] text-[#273445] tracking-[-0.003em] block mb-2"
            >
              Automatic Thought
            </label>
            <textarea
              id="automaticThought"
              placeholder="What went through your mind?"
              value={formData.automaticThought}
              onChange={(e) => handleInputChange("automaticThought", e.target.value)}
              className="w-full h-[76px] bg-[#F5F5F5] rounded-[10px] placeholder-[#626784] px-4 py-2 text-[#1D2026] focus:outline-none focus:border-[#7591B0] transition-colors resize-none"
            />
          </div>

          {/* Emotion */}
          <div>
            <label className="font-['Inter'] font-semibold text-[16px] text-[#273445] tracking-[-0.003em] block mb-2">
              Emotion
            </label>
            <div className="flex gap-2 mb-4" role="group" aria-label="Select emotion">
              {EMOTION_EMOJIS.map((emoji, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleEmojiSelect(emoji)}
                  className={`w-[39.2px] h-[39.2px] flex items-center justify-center rounded-[10.89px] transition-all cursor-pointer ${
                    selectedEmoji === emoji
                      ? "bg-[#F7F9FD] border-[#D1DFD6] border-[0.54]"
                      : "border-transparent hover:bg-[#F7F9FD]/60"
                  }`}
                  aria-label={`Select ${emoji} emotion`}
                  aria-pressed={selectedEmoji === emoji}
                >
                  <span className="text-[22px]" role="img" aria-label={emoji}>
                    {emoji}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Intensity Slider */}
          <div className="w-full flex flex-col">
            <label
              htmlFor="intensity"
              className="font-['Inter'] font-semibold text-[16px] text-[#273445] tracking-[-0.004em] mb-2"
            >
              Intensity: {intensity}/{MAX_INTENSITY}
            </label>
            <input
              id="intensity"
              type="range"
              min={MIN_INTENSITY}
              max={MAX_INTENSITY}
              value={intensity}
              onChange={(e) => handleIntensityChange(Number(e.target.value))}
              className="w-full h-[8px] appearance-none rounded-[40px] bg-[#D9D9D9] cursor-pointer"
              style={{
                background: `linear-gradient(to right, #B999E4 ${
                  (intensity / MAX_INTENSITY) * 100
                }%, #D9D9D9 ${(intensity / MAX_INTENSITY) * 100}%)`,
              }}
              aria-label="Emotion intensity"
            />
          </div>

          {/* Evidence */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="evidenceFor"
                className="font-['Inter'] font-semibold text-[16px] text-[#273445] tracking-[-0.003em] block mb-2"
              >
                Evidence For
              </label>
              <textarea
                id="evidenceFor"
                placeholder="What supports this thought?"
                value={formData.evidenceFor}
                onChange={(e) => handleInputChange("evidenceFor", e.target.value)}
                className="w-full h-[91px] bg-[#F5F5F5] rounded-[10px] placeholder-[#626784] px-4 py-2 text-[#1D2026]"
              />
            </div>
            <div>
              <label
                htmlFor="evidenceAgainst"
                className="font-['Inter'] font-semibold text-[16px] text-[#273445] tracking-[-0.003em] block mb-2"
              >
                Evidence Against
              </label>
              <textarea
                id="evidenceAgainst"
                placeholder="What contradicts this thought?"
                value={formData.evidenceAgainst}
                onChange={(e) => handleInputChange("evidenceAgainst", e.target.value)}
                className="w-full h-[91px] bg-[#F5F5F5] rounded-[10px] placeholder-[#626784] px-4 py-2 text-[#1D2026]"
              />
            </div>
          </div>

          {/* Balanced Thought */}
          <div>
            <label
              htmlFor="balancedThought"
              className="font-['Inter'] font-semibold text-[16px] text-[#273445] tracking-[-0.003em] block mb-2"
            >
              Balanced Thought
            </label>
            <textarea
              id="balancedThought"
              placeholder="What's a more balanced way to think about this"
              value={formData.balancedThought}
              onChange={(e) => handleInputChange("balancedThought", e.target.value)}
              className="w-full h-[76px] bg-[#F5F5F5] rounded-[10px] placeholder-[#626784] px-4 py-2 text-[#1D2026]"
            />
          </div>

          {/* Share with Client */}
          <div>
            <label
              htmlFor="shareWithClient"
              className="font-['Inter'] font-semibold text-[16px] text-[#273445] tracking-[-0.003em] block mb-2"
            >
              Share this note with client?
            </label>

            <select
              id="shareWithClient"
              value={formData.shareWithClient}
              onChange={(e) => handleInputChange("shareWithClient", e.target.value)}
              className="w-1/2 h-[44px] bg-[#F5F5F5] rounded-[10px] px-4 text-[#1D2026] focus:outline-none"
            >
              <option value="off">Off</option>
              <option value="on">On</option>
            </select>
          </div>

          {/* Save Button */}
          <button
            type="button"
            onClick={handleSave}
            className="mt-2 flex items-center justify-center gap-2 bg-[#7591B0] text-white text-[14px] font-medium tracking-[-0.004em] py-3 rounded-[10px] hover:bg-[#6581A0]"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M9.36138 10.8144L9.05025 11.8854C8.73605 12.967 8.57898 13.5078 8.33705 13.6448C8.12812 13.7631 7.87252 13.7631 7.66358 13.6448C7.42165 13.5078 7.26458 12.967 6.95038 11.8854L6.63927 10.8144C6.51979 10.4031 6.46006 10.1975 6.34828 10.0285C6.24936 9.8789 6.12126 9.75076 5.97168 9.65183C5.80268 9.5401 5.59703 9.48036 5.18573 9.3609L4.11472 9.04976C3.03312 8.73556 2.49232 8.5785 2.35532 8.33656C2.23703 8.12763 2.23703 7.87203 2.35532 7.66309C2.49232 7.42116 3.03312 7.2641 4.11472 6.9499L5.18572 6.63878C5.59702 6.51931 5.80268 6.45957 5.97168 6.34779C6.12126 6.24887 6.24936 6.12078 6.34828 5.9712C6.46006 5.8022 6.51979 5.59654 6.63927 5.18524L6.95038 4.11423C7.26458 3.03263 7.42165 2.49183 7.66358 2.35483C7.87252 2.23654 8.12812 2.23654 8.33705 2.35483C8.57898 2.49183 8.73605 3.03263 9.05025 4.11423L9.36138 5.18524C9.48085 5.59654 9.54058 5.8022 9.65232 5.9712C9.75125 6.12078 9.87938 6.24887 10.029 6.34779C10.198 6.45957 10.4036 6.5193 10.8149 6.63878L11.8859 6.9499C12.9675 7.2641 13.5083 7.42116 13.6453 7.66309C13.7636 7.87203 13.7636 8.12763 13.6453 8.33656C13.5083 8.5785 12.9675 8.73556 11.8859 9.04976L10.8149 9.3609C10.4036 9.48036 10.198 9.5401 10.029 9.65183C9.87938 9.75076 9.75125 9.8789 9.65232 10.0285C9.54058 10.1975 9.48085 10.4031 9.36138 10.8144Z"
                stroke="white"
                strokeWidth="1.5"
              />
              <path
                d="M3.6148 3.96641L3.34045 4.80253C3.28525 4.97077 3.04727 4.97077 2.99207 4.80253L2.71771 3.96641C2.66317 3.80019 2.53281 3.66983 2.3666 3.61529L1.53047 3.34094C1.36224 3.28574 1.36224 3.04775 1.53047 2.99255L2.3666 2.7182C2.53281 2.66366 2.66317 2.5333 2.71771 2.36709L2.99207 1.53096C3.04727 1.36273 3.28525 1.36273 3.34045 1.53096L3.6148 2.36709C3.66935 2.5333 3.79971 2.66366 3.96592 2.7182L4.80204 2.99255C4.97028 3.04775 4.97028 3.28574 4.80204 3.34094L3.96592 3.61529C3.79971 3.66983 3.66935 3.80019 3.6148 3.96641Z"
                fill="white"
              />
              <path
                d="M13.2818 13.6329L13.0074 14.469C12.9522 14.6372 12.7142 14.6372 12.659 14.469L12.3847 13.6329C12.3302 13.4667 12.1998 13.3363 12.0336 13.2818L11.1974 13.0074C11.0292 12.9522 11.0292 12.7142 11.1974 12.659L12.0336 12.3847C12.1998 12.3302 12.3302 12.1998 12.3847 12.0336L12.659 11.1974C12.7142 11.0292 12.9522 11.0292 13.0074 11.1974L13.2818 12.0336C13.3363 12.1998 13.4667 12.3302 13.6329 12.3847L14.469 12.659C14.6372 12.7142 14.6372 12.9522 14.469 13.0074L13.6329 13.2818C13.4667 13.3363 13.3363 13.4667 13.2818 13.6329Z"
                fill="white"
              />
            </svg>
            Save CBT Log
          </button>
        </div>
      </div>
    </div>
  );
};

export default CBTDashboard;
