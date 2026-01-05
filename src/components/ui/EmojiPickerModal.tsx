"use client";
import React from "react";
import EmojiPicker, { Categories } from "emoji-picker-react";
import Modal from "./Modal";

interface EmojiPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onEmojiSelect: (emoji: string) => void;
  selectedEmoji?: string;
}

const EmojiPickerModal: React.FC<EmojiPickerModalProps> = ({
  isOpen,
  onClose,
  onEmojiSelect,
  selectedEmoji,
}) => {
  const handleEmojiClick = (emojiData: { emoji: string }) => {
    onEmojiSelect(emojiData.emoji);
    onClose();
  };

  const handleClearEmoji = () => {
    onEmojiSelect("");
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Choose Your Mood Emoji"
      className="max-w-sm"
      showCloseButton={true}
      closeOnBackdrop={true}>
      <div className="flex flex-col items-center p-4">
        {/* Current Selection */}
        {selectedEmoji && (
          <div className="mb-4 p-4 bg-gray-50 rounded-lg w-full text-center">
            <p className="text-sm text-gray-600 mb-2">Current selection:</p>
            <span className="text-4xl">{selectedEmoji}</span>
            <button
              onClick={handleClearEmoji}
              className="mt-2 text-sm text-red-600 hover:text-red-700 underline block mx-auto">
              Clear selection
            </button>
          </div>
        )}

        {/* Quick Mood Emojis */}
        <div className="mb-4 w-full">
          <p className="text-sm font-medium text-gray-700 mb-3 text-center">
            Quick mood selections:
          </p>
          <div className="grid grid-cols-4 gap-2">
            {["😊", "😔", "😌", "😤", "😰", "🤗", "😴", "🤔"].map((emoji) => (
              <button
                key={emoji}
                onClick={() => handleEmojiClick({ emoji })}
                className={`p-3 text-2xl rounded-lg border transition-all hover:bg-gray-50 ${
                  selectedEmoji === emoji
                    ? "border-[#7591B0] bg-blue-50"
                    : "border-gray-200"
                }`}>
                {emoji}
              </button>
            ))}
          </div>
        </div>

        {/* Emoji Picker */}
        <div className="w-full flex justify-center">
          <EmojiPicker
            categories={[
              { category: Categories.SUGGESTED, name: "Recently Used" },
              {
                category: Categories.SMILEYS_PEOPLE,
                name: "Faces & Emotions",
              },
            ]}
            height={350}
            // width={280}
            className="w-full"
            onEmojiClick={handleEmojiClick}
            searchDisabled={false}
            skinTonesDisabled={true}
            previewConfig={{
              defaultCaption: "Pick the perfect emoji for your mood!",
              defaultEmoji: "😊",
            }}
          />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 mt-4 w-full">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
            Cancel
          </button>
          {selectedEmoji && (
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 bg-[#7591B0] text-white rounded-lg hover:bg-[#6580a0] transition-colors">
              Use {selectedEmoji}
            </button>
          )}
        </div>
      </div>
    </Modal>
  );
};

export default EmojiPickerModal;
