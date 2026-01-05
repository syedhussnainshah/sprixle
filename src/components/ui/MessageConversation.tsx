"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import {
  getConversationMessages,
  markMessagesAsRead,
  sendMessage,
} from "@/utils/helper";

interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

interface MessageConversationProps {
  clientId: string;
  clientName: string;
  isOpen: boolean;
  onClose: () => void;
}

export const MessageConversation: React.FC<MessageConversationProps> = ({
  clientId,
  clientName,
  isOpen,
  onClose,
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  // Load messages when modal opens
  useEffect(() => {
    /**
     * Loads the conversation messages for the current user and client.
     * Sets the loading state while fetching messages.
     * Updates the messages state with the fetched conversation.
     * Marks unread messages as read if they were sent to the current user.
     * Handles errors during the fetch process and ensures loading state is reset.
     *
     * @async
     * @function
     */
    const loadMessages = async () => {
      if (!user?.id) return;

      setLoading(true);
      try {
        const conversation = await getConversationMessages(user.id, clientId);
        setMessages(conversation as Message[]);

        // Mark messages as read if they were sent to the therapist
        const unreadMessageIds = conversation
          .filter((msg: Message) => msg.receiver_id === user.id && !msg.is_read)
          .map((msg: Message) => msg.id);

        if (unreadMessageIds.length > 0) {
          await markMessagesAsRead(unreadMessageIds, user.id);
        }
      } catch (error) {
        console.error("Error loading messages:", error);
      } finally {
        setLoading(false);
      }
    };

    if (isOpen && user?.id && clientId) {
      loadMessages();
    }
  }, [isOpen, user?.id, clientId]);

  /**
   * Handles sending a new message in the conversation.
   *
   * - Validates the message and user before sending.
   * - Sets the sending state to prevent duplicate sends.
   * - Calls `sendMessage` to send the message to the server.
   * - On success, clears the input and reloads the conversation messages.
   * - Handles and logs errors if sending fails.
   *
   * @async
   * @returns {Promise<void>} Resolves when the message is sent and messages are reloaded.
   */
  const handleSendMessage = async () => {
    if (!newMessage.trim() || !user?.id || sending) return;

    setSending(true);
    try {
      const result = await sendMessage(
        user.id, // therapistId
        clientId, // clientId
        user.id, // senderId (therapist)
        clientId, // receiverId (client)
        newMessage
      );

      if (result.success) {
        setNewMessage("");
        // Reload messages by refetching them
        const conversation = await getConversationMessages(user.id, clientId);
        setMessages(conversation as Message[]);
      } else {
        console.error("Failed to send message:", result.error);
      }
    } catch (error) {
      console.error("Error sending message:", error);
    } finally {
      setSending(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full mx-4 h-[600px] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold">
            Conversation with {clientName}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700">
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

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {loading ? (
            <div className="flex justify-center items-center h-full">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex justify-center items-center h-full text-gray-500">
              No messages yet. Start the conversation!
            </div>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${
                  message.sender_id === user?.id
                    ? "justify-end"
                    : "justify-start"
                }`}>
                <div
                  className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                    message.sender_id === user?.id
                      ? "bg-[#7591B0] text-white"
                      : "bg-gray-200 text-gray-900"
                  }`}>
                  <p className="text-sm">{message.message}</p>
                  <p className="text-xs opacity-75 mt-1">
                    {new Date(message.created_at).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Input */}
        <div className="p-4 border-t">
          <div className="flex space-x-2">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
              placeholder="Type your message..."
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7591B0] focus:border-[#7591B0]"
              disabled={sending}
            />
            <button
              onClick={handleSendMessage}
              disabled={!newMessage.trim() || sending}
              className="px-4 py-2 bg-[#7591B0] text-white rounded-lg hover:bg-[#8ab8ec] disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
              {sending ? "..." : "Send"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
