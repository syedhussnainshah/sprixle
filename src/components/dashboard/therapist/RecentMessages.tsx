import React from "react";
import { RecentMessagesProps, RecentMessage } from "@/types/dashboard";
// import { MessageReplyModal } from "@/components/ui";
import blackRightArrow from "../../../../public/images/svg/black-right-arrow.svg";
import Image from "next/image";

export default function RecentMessages({
  setClientChat,
  messages,
  onMessageClick,
  // onReplied,
}: RecentMessagesProps) {
  // const [selectedMessage, setSelectedMessage] = useState<RecentMessage | null>(
  //   null
  // );
  // const [isModalOpen, setIsModalOpen] = useState(false);

  const handleMessageClick = (message: RecentMessage) => {
    setClientChat(true);
    // setSelectedMessage(message);
    // setIsModalOpen(true);
    // Also call the original onMessageClick if needed
    onMessageClick(message.clientId);
  };

  // const handleCloseModal = () => {
  //   // setIsModalOpen(false);
  //   setSelectedMessage(null);
  // };

  // const handleReplied = () => {
  //   onReplied();
  //   // Optionally refresh messages or perform any action after a reply is sent
  //   console.log("Replied to message from client:", selectedMessage?.clientName);
  // };

  return (
    <>
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-[#273445]">
            Recent Messages
          </h3>
          <button className="text-sm text-[#7591B0] hover:text-[#8ab8ec] font-medium">
            View All
          </button>
        </div>

        {messages.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
            </div>
            <p className="text-gray-500 text-sm">No recent messages</p>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                onClick={() => handleMessageClick(message)}
                className="flex items-center space-x-4 p-4 bg-white border border-[#D9D9D9] rounded-lg hover:bg-gray-50 transition-colors cursor-pointer group">
                <div className="relative">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    {message.avatar ? (
                      <Image
                        src={message.avatar}
                        alt={message.clientName}
                        width={48}
                        height={48}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    ) : (
                      <span className="text-sm font-medium text-blue-600">
                        {message.clientInitials}
                      </span>
                    )}
                  </div>
                  {message.hasUnread && (
                    <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center">
                      <div className="w-2 h-2 bg-white rounded-full"></div>
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="text-sm font-medium text-[#273445] truncate">
                      {message.clientName}
                    </h4>
                    <span className="text-xs text-[#626784] flex-shrink-0 ml-2">
                      {message.lastEntry}
                    </span>
                  </div>
                  {message.lastMessage && (
                    <p className="text-xs text-[#626784] truncate">
                      {message.lastMessage}
                    </p>
                  )}
                </div>

                <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                  <Image
                    src={blackRightArrow}
                    alt="View message"
                    width={16}
                    height={16}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Message Reply Modal */}
      {/* {selectedMessage && (
        <MessageReplyModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          replied={handleReplied}
          clientId={selectedMessage.clientId}
          clientName={selectedMessage.clientName}
          clientInitials={selectedMessage.clientInitials}
          clientAvatar={selectedMessage.avatar}
          clientMessage={selectedMessage.lastMessage}
        />
      )} */}
    </>
  );
}
