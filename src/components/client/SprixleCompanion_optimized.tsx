"use client";

import React, { useEffect, useRef, useState, useCallback, useMemo } from "react";
import { createClient } from "@/utils/supabase/client";
import { useUserTimeZone } from "@/hooks/useUserTimeZone";
import { ChatTimer } from "@/components/ui/ChatTimer";
import { TimeWarningBanner } from "@/components/ui/TimeWarningBanner";
import { formatCurrentTime, formatDuration, getDotColor } from "@/utils/chatSessionUtils";

// Types
type Sender = "ai" | "user";

interface ChatMessage {
  id: string;
  content: string;
  sender: Sender;
  timestamp: string;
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
}

// Reusable Components
const AiAvatar: React.FC = () => (
  <div className="w-9 h-9 rounded-full flex items-center justify-center shadow-sm">
    <svg width="41" height="41" viewBox="0 0 41 41" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g filter="url(#filter0_dddi_917_7268)">
        <g clipPath="url(#clip0_917_7268)">
          <rect x="3.64893" y="2.43237" width="33.5245" height="33.5245" rx="16.7622" fill="white" />
          <rect x="3.64893" y="2.43237" width="33.5245" height="33.5245" rx="16.7622" fill="url(#paint0_linear_917_7268)" fillOpacity="0.06" />
          <path d="M14.1302 17.5774C13.8462 17.808 13.4991 20.08 13.5173 20.5558C13.6751 24.652 16.8974 25.0465 19.5324 26.9204C21.0932 28.031 21.4063 29.9037 20.0822 31.3601C19.9123 31.547 19.6513 31.5822 19.5906 31.7776C22.7147 31.5301 25.5535 27.7227 23.8616 24.777C22.6176 22.6106 17.9752 20.9138 15.8415 19.3251C15.0126 18.7086 14.9859 18.467 14.4069 17.7315C14.3487 17.6575 14.3317 17.416 14.1314 17.5786L14.1302 17.5774Z" fill="#6E9CD0" />
        </g>
      </g>
      <defs>
        <filter id="filter0_dddi_917_7268" x="0.506005" y="0.337092" width="39.8103" height="39.8103" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
        </filter>
        <linearGradient id="paint0_linear_917_7268" x1="20.4112" y1="2.43237" x2="20.4112" y2="35.9569" gradientUnits="userSpaceOnUse">
          <stop stopColor="white" />
          <stop offset="1" stopColor="#0A0D12" />
        </linearGradient>
        <clipPath id="clip0_917_7268">
          <rect x="3.64893" y="2.43237" width="33.5245" height="33.5245" rx="16.7622" fill="white" />
        </clipPath>
      </defs>
    </svg>
  </div>
);

const LoadingBubble: React.FC = () => (
  <div className="flex items-center gap-1">
    {[0, 120, 240].map((delay, index) => (
      <span key={index} className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: `${delay}ms` }} />
    ))}
  </div>
);

const CloseButton: React.FC<{ onClick: () => void }> = ({ onClick }) => (
  <button onClick={onClick} className="px-4 py-2 text-white rounded-lg transition-colors text-sm font-medium">
    <svg width="11" height="12" viewBox="0 0 11 12" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M0.364746 0.9729L10.5539 10.7702" stroke="black" strokeWidth="0.783784" />
      <path d="M10.5537 0.776855L0.756412 10.966" stroke="black" strokeWidth="0.783784" />
    </svg>
  </button>
);

const SendButton: React.FC<{ onClick: () => void; disabled: boolean }> = ({ onClick, disabled }) => (
  <button onClick={onClick} disabled={disabled} className="p-2 cursor-pointer flex justify-center items-center h-[50px] w-[50px] bg-[#7591B0] text-white rounded-xl hover:bg-[#6581A0] disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
    <svg width="25" height="25" viewBox="0 0 25 25" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M22.2341 3.94341C22.047 3.73392 21.7552 3.64415 21.4784 3.71148L21.3063 3.75637L3.67228 8.35005C3.35057 8.43235 3.12612 8.70917 3.11116 9.03088C3.09619 9.36007 3.29072 9.65933 3.59746 9.77155L12.0142 12.8764L13.9594 21.6298C14.0268 21.9441 14.2961 22.1835 14.6253 22.2134H14.6851C14.9919 22.2134 15.2612 22.0339 15.3809 21.7496L22.2939 4.88609L22.3612 4.72149C22.466 4.45964 22.4136 4.16037 22.2341 3.94341ZM18.7851 5.95595L12.5005 11.4624L6.35816 9.19547L18.7851 5.95595ZM14.9021 18.9739L13.4806 12.5846L19.7726 7.08567L14.9021 18.9739Z" fill="white" />
    </svg>
  </button>
);

// Chat Completion Component
const ChatCompletionScreen: React.FC<{ previousChatDuration: number; onEndChat: () => void; }> = ({ previousChatDuration, onEndChat }) => (
  <div className="bg-white rounded-lg shadow-sm border border-gray-200 h-[600px] flex flex-col">
    <div className="flex items-center justify-between p-4 border-b border-gray-200">
      <div className="flex items-center space-x-3">
        <AiAvatar />
        <div>
          <h3 className="text-[18px] font-semibold text-[#273445] leading-none">Sprixle Companion</h3>
          <div className="flex items-center space-x-2 mt-1">
            <span className="text-xs text-[#7D818B] font-medium">Session completed for today</span>
            <div className="w-2 h-2 rounded-full bg-gray-400"></div>
          </div>
        </div>
      </div>
      <button onClick={onEndChat} className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors text-sm font-medium">
        Close
      </button>
    </div>
    <div className="flex-1 flex items-center justify-center p-8">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="#059669" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Chat Session Complete</h3>
        <p className="text-gray-600 mb-4">You&apos;ve already completed your companion chat for today&apos;s reflection.</p>
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
          <div className="flex items-center justify-center space-x-2 text-green-800">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 8V12L15 15M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="font-medium">Session Duration: {formatDuration(previousChatDuration)}</span>
          </div>
        </div>
        <p className="text-sm text-gray-500">Come back tomorrow for a new reflection and companion chat session.</p>
      </div>
    </div>
  </div>
);

// Message Components
const MessageBubble: React.FC<{ message: ChatMessage; isSystemMessage?: boolean; }> = ({ message, isSystemMessage }) => {
  const isAI = message.sender === "ai";
  
  if (isAI) {
    return (
      <div className="flex items-end">
        <AiAvatar />
        <div className={`relative ml-3 max-w-[78%] rounded-2xl px-4 py-3 ${isSystemMessage ? "bg-blue-50 border border-blue-200 text-blue-900" : "bg-[#F5F5F5] text-[#273445]"}`}>
          <div className={`absolute -left-2 bottom-2 w-0 h-0 border-t-[10px] border-t-transparent border-r-[10px] border-b-[10px] border-b-transparent ${isSystemMessage ? "border-r-blue-50" : "border-r-[#F5F5F5]"}`}></div>
          <p className="text-[15px] font-400 whitespace-pre-wrap">{message.content}</p>
          <div className="flex items-center justify-end text-[11px] text-gray-500 mt-1">{message.timestamp}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-end justify-end">
      <div className="relative mr-3 max-w-[78%] bg-[#DCF7C5] text-[#273445] rounded-2xl px-4 py-3">
        <div className="absolute -right-2 bottom-2 w-0 h-0 border-t-[10px] border-t-transparent border-l-[10px] border-l-[#DCF7C5] border-b-[10px] border-b-transparent"></div>
        <p className="text-[15px] font-400">{message.content}</p>
        <div className="flex items-center justify-start text-[11px] text-[#00000040] mt-1">{message.timestamp}</div>
      </div>
    </div>
  );
};

// Main Component
const SprixleCompanion: React.FC<SprixleCompanionProps> = ({
  userId,
  aiPrompt,
  journalEntry,
  aiInsights,
  sessionActive = false,
  timeRemaining = 0,
  onEndChat,
  dailyJournalingRow,
}) => {
  const supabase = useMemo(() => createClient(), []);
  const { getUserTimeZone } = useUserTimeZone("YYYY-MM-DD");
  const chatContainerRef = useRef<HTMLDivElement>(null);

  // State
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  // Derived values
  const hasAlreadyChatted = dailyJournalingRow?.chat_ended_at;
  const previousChatDuration = dailyJournalingRow?.chat_duration;

  // Helper functions
  const createWelcomeMessage = useCallback((): ChatMessage => {
    let insightsSummary = "";
    try {
      const parsed = JSON.parse(aiInsights);
      insightsSummary = parsed.summary || aiInsights;
    } catch {
      insightsSummary = aiInsights;
    }

    const content = [
      "Hello! I've reviewed your reflection today.",
      aiPrompt ? `Your prompt was: "${aiPrompt}"` : "You chose free writing mode.",
      journalEntry ? `Your response: "${journalEntry.substring(0, 100)}${journalEntry.length > 100 ? "..." : ""}"` : "",
      insightsSummary ? `AI Insight: "${insightsSummary}"` : "",
      "\n\nHow can I support your reflection today?",
    ].filter(Boolean).join(" ");

    return {
      id: crypto.randomUUID(),
      content,
      sender: "ai",
      timestamp: formatCurrentTime(),
    };
  }, [aiPrompt, journalEntry, aiInsights]);

  const loadTodayChat = useCallback(async () => {
    if (!userId || !sessionActive) return;

    // Initialize with welcome message
    setMessages([createWelcomeMessage()]);

    // Load existing chat history
    try {
      const { data: todayChat } = await supabase
        .from("chat_messages")
        .select("*")
        .eq("user_id", userId)
        .gte("created_at", getUserTimeZone)
        .order("created_at", { ascending: true });

      if (todayChat?.length) {
        const historicalMessages: ChatMessage[] = todayChat.map((msg) => ({
          id: msg.id,
          content: msg.content,
          sender: msg.role as Sender,
          timestamp: formatCurrentTime(),
        }));

        setMessages(prev => [...prev, ...historicalMessages]);
      }
    } catch (error) {
      console.error("Error loading chat history:", error);
    }
  }, [userId, sessionActive, getUserTimeZone, supabase, createWelcomeMessage]);

  const sendMessage = useCallback(async () => {
    if (!newMessage.trim() || isTyping || !sessionActive) return;

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      content: newMessage.trim(),
      sender: "user",
      timestamp: formatCurrentTime(),
    };

    setMessages(prev => [...prev, userMsg]);
    const messageToSend = newMessage.trim();
    setNewMessage("");
    setIsTyping(true);

    try {
      const response = await fetch("/api/sprixle-companion-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          message: `${messageToSend} `,
          journalEntry,
          summary: aiInsights,
          oldMessagesAndReplOfToday: messages,
          timeRemaining,
          sessionActive,
        }),
      });

      const data = await response.json();

      setMessages(prev => [...prev, {
        id: data.messageId || crypto.randomUUID(),
        content: data.reply,
        sender: "ai",
        timestamp: formatCurrentTime(),
      }]);
    } catch (error) {
      console.error("Error sending message:", error);
      setMessages(prev => [...prev, {
        id: crypto.randomUUID(),
        content: "Sorry, something went wrong. Please try again.",
        sender: "ai",
        timestamp: formatCurrentTime(),
      }]);
    } finally {
      setIsTyping(false);
    }
  }, [newMessage, isTyping, sessionActive, timeRemaining, userId, journalEntry, aiInsights, messages]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey && sessionActive) {
      e.preventDefault();
      sendMessage();
    }
  }, [sessionActive, sendMessage]);

  // Effects
  useEffect(() => {
    if (sessionActive) loadTodayChat();
  }, [sessionActive, loadTodayChat]);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  // Render conditions
  if (!sessionActive) return null;

  if (hasAlreadyChatted && previousChatDuration) {
    return <ChatCompletionScreen previousChatDuration={previousChatDuration} onEndChat={onEndChat || (() => {})} />;
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 h-[600px] flex flex-col">
      {/* Header */}
      <div className="flex items-center flex-col justify-between p-4">
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center space-x-3">
            <AiAvatar />
            <div>
              <h3 className="text-[23px] font-[700] text-[#273445] leading-none">Sprixle Companion</h3>
              <div className="flex items-center space-x-2 mt-1">
                <span className="text-[15px] text-[#7D818B] font-medium">This chat is private and saved only for you</span>
                <div className={`w-2 h-2 rounded-full ${getDotColor(timeRemaining)}`}></div>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <ChatTimer timeRemaining={timeRemaining} isExpired={timeRemaining <= 0} />
            <CloseButton onClick={onEndChat || (() => {})} />
          </div>
        </div>
        <TimeWarningBanner timeRemaining={timeRemaining} />
      </div>

      {/* Messages */}
      <div ref={chatContainerRef} className="flex-1 px-4 py-4 space-y-4 overflow-y-auto">
        {messages.map((message) => {
          const isSystemMessage = message.content.includes("minutes left") || message.content.includes("session is ending") || message.content.includes("session has come to an end");
          return <MessageBubble key={message.id} message={message} isSystemMessage={isSystemMessage} />;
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

      {/* Input */}
      <div className="p-4">
        <div className="flex items-center space-x-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={timeRemaining <= 0 ? "Continue your conversation..." : timeRemaining <= 2 * 60 ? "Share your final thoughts..." : "Type your message..."}
            className="bg-[#FAFAFF] flex-1 px-4 py-2 border border-[#E7E9EF] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#E7E9EF] focus:border-transparent"
            disabled={isTyping || !sessionActive}
          />
          <SendButton onClick={sendMessage} disabled={isTyping || !newMessage.trim() || !sessionActive} />
        </div>
        {timeRemaining <= 0 && (
          <div className="mt-3 text-center p-3 bg-blue-50 rounded-lg border border-blue-200">
            <div className="text-blue-800 text-sm"><strong>Session Time Complete</strong></div>
            <div className="text-xs text-blue-600 mt-1">You can continue chatting or click &quot;End Chat&quot; when ready</div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SprixleCompanion;