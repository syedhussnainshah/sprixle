"use client";

import React, { useState } from "react";
import Image from "next/image";
import { createClient } from "@/utils/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/components/ui";

interface MessageReplyModalProps {
  isOpen: boolean;
  onClose: () => void;
  replied: () => void;
  clientId: string;
  clientName: string;
  clientInitials: string;
  clientAvatar?: string;
  clientMessage?: string;
}

export const MessageReplyModal: React.FC<MessageReplyModalProps> = ({
  isOpen,
  onClose,
  replied,
  clientId,
  clientName,
  clientInitials,
  clientAvatar,
  clientMessage = "Hey! I wanted to discuss the challenging day at work.",
}) => {
  const [reply, setReply] = useState("");
  const [sending, setSending] = useState(false);
  const { user } = useAuth();
  const { showToast } = useToast();
  const supabase = createClient();

  const handleSendReply = async () => {
    if (!reply.trim() || !user?.id || sending) return;

    setSending(true);
    try {
      const { data, error } = await supabase
        .from("therapist_client_messages")
        .insert({
          therapist_id: user.id,
          client_id: clientId,
          sender_id: user.id, // Therapist is sending
          receiver_id: clientId, // Client is receiving
          message: reply.trim(),
          is_read: false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) {
        console.error("Error sending reply:", error);
        showToast({
          type: "error",
          title: "Error",
          message: "Failed to send reply. Please try again.",
        });
        return;
      }

      console.log("Reply sent successfully:", data);
      setReply("");
      await readAllMessages();
      replied();
      showToast({
        type: "success",
        title: "Reply Sent",
        message: "Your reply has been sent successfully!",
      });

      // Close modal after successful send
      onClose();
    } catch (error) {
      console.error("Error sending reply:", error);
      showToast({
        type: "error",
        title: "Error",
        message: "An unexpected error occurred. Please try again.",
      });
    } finally {
      setSending(false);
    }
  };

  const readAllMessages = async () => {
    try {
      const { error } = await supabase
        .from("therapist_client_messages")
        .update({ is_read: true })
        .eq("sender_id", clientId)
        .eq("receiver_id", user?.id)
        .eq("is_read", false);

      if (error) {
        console.error("Error marking messages as read:", error);
      } else {
        console.log("All messages marked as read");
      }
    } catch (error) {
      console.error("Error marking messages as read:", error);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendReply();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex flex-col w-[95%] max-w-[1165px] h-[90vh] max-h-[780px] bg-white border border-[#D9D9D9] rounded-[23px] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4">
          <button
            onClick={onClose}
            className="flex items-center text-[#3C5978] hover:text-[#2b4762] transition-colors text-sm font-medium">
            <svg
              className="w-5 h-5 mr-1"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Back to Recent Message
          </button>
          <button
            onClick={onClose}
            className="text-gray-400 cursor-pointer hover:text-gray-600 transition">
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Client Info */}
        <div className="flex items-center px-5 py-2">
          <div className="relative mr-3">
            {clientAvatar ? (
              <Image
                src={clientAvatar}
                alt={clientName}
                width={67}
                height={67}
                className="w-[67px] h-[67px] rounded-full object-cover"
              />
            ) : (
              <div className="w-[47px] h-[47px]  bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-sm font-medium text-blue-600">
                  {clientInitials}
                </span>
              </div>
            )}
            <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-green-400 border-2 border-white rounded-full"></div>
          </div>
          <div>
            <h3 className="font-[600] text-[32px] text-[#273445]">
              Reply to {clientName}
            </h3>
            <p className="text-sm text-[#626784]">Client</p>
          </div>
        </div>

        {/* Client Message */}
        <div className="border-[#D9D9D9] bg-[#F7F9FC] border px-5 py-5">
          <span className="text-[26px] text-[#273445] font-[600]">
            Client message:
          </span>{" "}
          <p className="text-[26px] text-[#626784] font-[400] leading-relaxed mb-4">
            {clientMessage}
          </p>
        </div>
        <div className="px-5 py-5">
          {/* Reply Box */}
          <div>
            <textarea
              id="reply"
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type your reply here..."
              rows={4}
              maxLength={5000}
              disabled={sending}
              className="w-full min-h-[291px] bg-[#F6FBF8] rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-[#7591B0] focus:outline-none resize-none disabled:opacity-50 disabled:cursor-not-allowed"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="px-6 py-4 border-t border-gray-200 flex justify-between space-x-3">
          <div className="flex items-center justify-between mt-2">
            <p className="text-xs text-gray-500">{reply.length}/5000</p>
            <p className="text-xs text-gray-400">
              Press Enter to send, Shift+Enter for new line
            </p>
          </div>
          <div className="flex space-x-3">
            <button
              onClick={onClose}
              disabled={sending}
              className="px-4 py-2 rounded-lg min-w-[35px] cursor-pointer border border-[#D9D9D9] text-sm font-medium text-[#000000] hover:bg-[#F9FAFB] transition disabled:opacity-50 disabled:cursor-not-allowed">
              Cancel
            </button>
            <button
              onClick={handleSendReply}
              disabled={!reply.trim() || sending}
              className={`px-5 py-2 h-[61px] rounded-lg text-[24px] font-medium flex items-center justify-center gap-2 ${
                reply.trim() && !sending
                  ? "bg-[#7591B0] text-white cursor-pointer hover:bg-[#5A7FB5]"
                  : "bg-gray-300 text-gray-500 cursor-not-allowed"
              } transition-all`}>
              {sending ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Sending...
                </>
              ) : (
                <>
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 20 20"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M12.375 19.2999C12.1185 19.2984 11.8672 19.2279 11.6473 19.096C11.4274 18.9641 11.247 18.7755 11.125 18.5499L7.68747 12.3874C7.67033 12.354 7.6444 12.3259 7.61247 12.3062L1.44997 8.88744C1.20563 8.75029 1.00626 8.54527 0.875976 8.29719C0.745695 8.04912 0.690084 7.7686 0.71587 7.48959C0.741656 7.21057 0.847734 6.945 1.02127 6.725C1.19481 6.505 1.42838 6.33999 1.69372 6.24994L17.0375 1.12494C17.2935 1.03855 17.5685 1.02541 17.8316 1.087C18.0947 1.1486 18.3353 1.28247 18.5264 1.47352C18.7174 1.66458 18.8513 1.90522 18.9129 2.1683C18.9745 2.43138 18.9614 2.70643 18.875 2.96244L13.75 18.3062C13.6622 18.5757 13.4967 18.8132 13.2743 18.9889C13.0519 19.1646 12.7825 19.2707 12.5 19.2937L12.375 19.2999ZM17.4312 2.30619L2.09372 7.42494C2.05551 7.4361 2.0215 7.4584 1.99604 7.489C1.97058 7.51959 1.95483 7.55709 1.95081 7.59669C1.94678 7.63629 1.95466 7.67619 1.97344 7.71128C1.99222 7.74638 2.02104 7.77507 2.05622 7.79369L8.21872 11.2187C8.4552 11.3498 8.6501 11.5447 8.78122 11.7812L12.2062 17.9437C12.2238 17.979 12.2518 18.0082 12.2865 18.0271C12.3211 18.0461 12.3607 18.0541 12.4 18.0499C12.4397 18.0478 12.4779 18.0334 12.5092 18.0088C12.5405 17.9842 12.5635 17.9506 12.575 17.9124L17.6937 2.56244C17.7064 2.52693 17.7084 2.4885 17.6995 2.45186C17.6906 2.41523 17.6712 2.38198 17.6437 2.35619C17.6175 2.32935 17.5843 2.31042 17.5478 2.30158C17.5113 2.29274 17.4731 2.29434 17.4375 2.30619H17.4312Z"
                      fill="white"
                    />
                    <path
                      d="M17.6397 1.4743L7.65625 11.4578L8.54013 12.3416L18.5236 2.35818L17.6397 1.4743Z"
                      fill="white"
                    />
                  </svg>
                  Send Reply
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
