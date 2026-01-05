import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import {
  getConversationMessages,
  getClientDataById,
  getClientLatestReflectionData,
  markReadAllClientMessages,
  saveMessageToClient,
} from "@/utils/helper";
import {
  TabType,
  ConversationMessage,
  ChatClientProfile,
  isChatClientData,
  getClientUserId,
  ChatLinkOptions,
} from "@/types/dashboard";

export const useMessageHandlers = () => {
  const router = useRouter();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>("clients");
  const [navigatingToClient, setNavigatingToClient] = useState<string | null>(
    null
  );
  const [showClientChat, setShowClientChat] = useState(false);
  const [clientChat, setClientChat] = useState<ConversationMessage[]>([]);
  const [activeChatClientProfile, setActiveChatClientProfile] =
    useState<ChatClientProfile>();
  const [chatLinkOptions, setChatLinkOptions] = useState<ChatLinkOptions>({
    journaling: { id: null, label: null },
    goal: { id: null, label: null },
  });
  const handleClientCardClick = useCallback(
    async (clientId: string) => {
      setNavigatingToClient(clientId);
      try {
        await new Promise((resolve) => setTimeout(resolve, 500));
        router.push(`/therapist/clients?id=${clientId}`);
      } catch (error) {
        console.error("Error navigating to client:", error);
        setNavigatingToClient(null);
      }
    },
    [router]
  );

  const handleMessageClick = useCallback(
    async (clientId: string) => {
      if (!user?.id) {
        console.error("No therapist ID available");
        return;
      }

      try {
        const [messages, clientData, clientLatestJournalingReflection] =
          await Promise.all([
            getConversationMessages(user.id, clientId),
            getClientDataById(clientId),
            getClientLatestReflectionData(clientId),
          ]);

        await markReadAllClientMessages(clientId, user.id);

        console.log(
          "clientLatestJournalingReflection",
          clientLatestJournalingReflection, clientLatestJournalingReflection?.id
        );
        console.log("clientData", clientData);

        // Set chat link options
        setChatLinkOptions({
          journaling: {
            id: clientLatestJournalingReflection?.id || null,
            label: clientLatestJournalingReflection?.prompt || null,
          },
          goal: {
            id: clientData?.intakeData?.id || null,
            label: clientData?.intakeData?.journaling_goals || null,
          },
        });

        setShowClientChat(true);
        setActiveChatClientProfile(clientData);
        setClientChat(messages);
      } catch (error) {
        console.error("Error fetching messages:", error);
      }
    },
    [user?.id]
  );

  const handleClientMessage = useCallback(
    (clientId: string) => {
      setActiveTab("messages");
      handleMessageClick(clientId);
    },
    [handleMessageClick]
  );

  const handleSendMessage = useCallback(
    async (
      message: string,
      isPrivate: boolean,
      selectedOption: string | null
    ): Promise<void> => {
      if (!user?.id || !activeChatClientProfile) {
        console.error("Missing required data");
        return;
      }

      try {
        const clientUserId = getClientUserId(activeChatClientProfile);
        if (!clientUserId) {
          console.error("No client user ID available");
          return;
        }

        let intakeId: string | undefined;
        let recentJournalingId: string | undefined;

        if (
          selectedOption === "journaling" &&
          isChatClientData(activeChatClientProfile)
        ) {
          intakeId = activeChatClientProfile.intakeData?.id as
            | string
            | undefined;
        } else if (selectedOption === "goal") {
          const latestReflection = await getClientLatestReflectionData(
            clientUserId
          );
          recentJournalingId = latestReflection?.id;
        }

        await saveMessageToClient(
          clientUserId, // Now guaranteed to be a string
          user.id,
          message,
          isPrivate,
          selectedOption ?? undefined,
          intakeId,
          recentJournalingId
        );

        // Refresh messages
        handleMessageClick(clientUserId);
      } catch (error) {
        console.error("Error sending message:", error);
      }
    },
    [user?.id, activeChatClientProfile, handleMessageClick]
  );

  const handleCreateGroupSession = useCallback(() => {
    console.log("Create new group session");
    // Implement group session creation
  }, []);

  return {
    activeTab,
    setActiveTab,
    navigatingToClient,
    showClientChat,
    clientChat,
    activeChatClientProfile,
    handleClientCardClick,
    handleClientMessage,
    handleMessageClick,
    handleSendMessage,
    handleCreateGroupSession,
    setShowClientChat,
    chatLinkOptions,
  };
};
