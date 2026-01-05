import React from "react";

interface MessageProps {
  sender: "user" | "ai" | "system";
  content: string;
  timestamp: string;
  className?: string;
}

const Message: React.FC<MessageProps> = ({
  sender,
  content,
  timestamp,
  className = "",
}) => {
  if (sender === "system") {
    return (
      <div className={`flex justify-center mb-4 ${className}`}>
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg px-4 py-2 max-w-md">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 rounded-full bg-yellow-400"></div>
            <p className="text-sm text-yellow-800 font-medium">{content}</p>
            <span className="text-xs text-yellow-600 ml-auto">{timestamp}</span>
          </div>
        </div>
      </div>
    );
  }

  if (sender === "ai") {
    return (
      <div className={`flex items-start space-x-3 mb-4 ${className}`}>
        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M8 2L9.5 6.5L14 8L9.5 9.5L8 14L6.5 9.5L2 8L6.5 6.5L8 2Z" fill="#3B82F6"/>
          </svg>
        </div>
        <div className="flex-1">
          <div className="bg-gray-100 rounded-2xl rounded-tl-sm px-4 py-3 relative">
            <p className="text-sm text-gray-900 leading-relaxed">{content}</p>
          </div>
          <div className="flex items-center justify-start text-xs text-gray-500 mt-1">
            {timestamp}
          </div>
        </div>
      </div>
    );
  }

  // User message
  return (
    <div className={`flex items-start justify-end space-x-3 mb-4 ${className}`}>
      <div className="flex-1 max-w-md">
        <div className="bg-blue-500 rounded-2xl rounded-tr-sm px-4 py-3 relative">
          <div className="absolute -right-2 top-3 w-0 h-0 border-t-[8px] border-t-transparent border-l-[12px] border-l-blue-500 border-b-[8px] border-b-transparent"></div>
          <p className="text-sm text-white leading-relaxed">{content}</p>
        </div>
        <div className="flex items-center justify-end text-xs text-gray-500 mt-1">
          {timestamp}
        </div>
      </div>
      <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center flex-shrink-0">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path
            d="M8 8C9.10457 8 10 7.10457 10 6C10 4.89543 9.10457 4 8 4C6.89543 4 6 4.89543 6 6C6 7.10457 6.89543 8 8 8Z"
            fill="#6B7280"
          />
          <path
            d="M8 10C5.79086 10 4 11.7909 4 14H12C12 11.7909 10.2091 10 8 10Z"
            fill="#6B7280"
          />
        </svg>
      </div>
    </div>
  );
};

export default Message;