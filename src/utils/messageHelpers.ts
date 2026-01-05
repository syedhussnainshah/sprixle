import { createClient } from "@/utils/supabase/client";
import { generatePseudonym } from "@/utils/pseudonym";

/**
 * Get conversation messages between a therapist and client
 */
export const getConversationMessages = async (
  therapistId: string,
  clientId: string,
  limit: number = 50
) => {
  const supabase = createClient();

  try {
    const { data, error } = await supabase
      .from("therapist_client_messages")
      .select(
        `
        id,
        sender_id,
        receiver_id,
        message,
        is_read,
        created_at,
        updated_at
      `
      )
      .eq("therapist_id", therapistId)
      .eq("client_id", clientId)
      .order("created_at", { ascending: true })
      .limit(limit);

    if (error) {
      console.error("Error fetching conversation:", error);
      return [];
    }

    // Fetch sender information separately if needed
    const senderIds = [...new Set(data?.map((msg) => msg.sender_id) || [])];

    const { data: senderProfiles } = await supabase
      .from("user_profiles")
      .select("user_id, full_name, email, role")
      .in("user_id", senderIds);

    const { data: receiverProfiles } = await supabase
      .from("user_profiles")
      .select("user_id, full_name, email, role")
      .eq("user_id", therapistId);

    // Map sender info to messages
    const profileMap = new Map();
    senderProfiles?.forEach((profile) => {
      const pseudonym = generatePseudonym(profile.user_id);
      profileMap.set(profile.user_id, {
        ...profile,
        // Ensure conversations never expose real names in the UI
        full_name: pseudonym,
      });
    });

    const messagesWithSenderInfo = data?.map((message) => {
      const senderProfile =
        profileMap.get(message.sender_id) ||
        ({
          user_id: message.sender_id,
          full_name: generatePseudonym(message.sender_id),
          email: "unknown",
          role: "client",
        } as const);

      const pseudonymReceivers =
        receiverProfiles?.map((profile) => ({
          ...profile,
          full_name: generatePseudonym(profile.user_id),
        })) ?? null;

      return {
        ...message,
        sender: senderProfile,
        receiver: pseudonymReceivers,
      };
    });

    return messagesWithSenderInfo || [];
  } catch (error) {
    console.error("Error fetching conversation:", error);
    return [];
  }
};

/**
 * Get unread message count for a user (either therapist or client)
 */
export const getUnreadMessageCount = async (
  userId: string,
  conversationWith?: string
) => {
  const supabase = createClient();

  try {
    let query = supabase
      .from("therapist_client_messages")
      .select("id", { count: "exact", head: true })
      .eq("receiver_id", userId)
      .eq("is_read", false);

    if (conversationWith) {
      query = query.eq("sender_id", conversationWith);
    }

    const { count, error } = await query;

    if (error) {
      console.error("Error getting unread count:", error);
      return 0;
    }

    return count || 0;
  } catch (error) {
    console.error("Error getting unread count:", error);
    return 0;
  }
};

/**
 * Mark messages as read
 */
export const markMessagesAsRead = async (
  messageIds: string[],
  readerId: string
) => {
  const supabase = createClient();

  try {
    const { error } = await supabase
      .from("therapist_client_messages")
      .update({
        is_read: true,
        updated_at: new Date().toISOString(),
      })
      .eq("receiver_id", readerId)
      .in("id", messageIds);

    if (error) {
      console.error("Error marking messages as read:", error);
      return false;
    }

    return true;
  } catch (error) {
    console.error("Error marking messages as read:", error);
    return false;
  }
};

/**
 * Get recent conversations for a therapist dashboard
 */
export const getRecentConversations = async (therapistId: string) => {
  const supabase = createClient();

  try {
    // Get the latest message for each client
    const { data, error } = await supabase
      .from("therapist_client_messages")
      .select(
        `
        id,
        client_id,
        message,
        created_at,
        is_read,
        sender_id
      `
      )
      .eq("therapist_id", therapistId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching recent conversations:", error);
      return [];
    }

    // Group by client and get the latest message for each
    const conversationsMap = new Map();

    data?.forEach((message) => {
      const clientId = message.client_id;
      if (
        !conversationsMap.has(clientId) ||
        new Date(message.created_at) >
          new Date(conversationsMap.get(clientId).created_at)
      ) {
        conversationsMap.set(clientId, message);
      }
    });

    return Array.from(conversationsMap.values());
  } catch (error) {
    console.error("Error fetching recent conversations:", error);
    return [];
  }
};

/**
 * Send a message between therapist and client
 */
export const sendMessage = async (
  therapistId: string,
  clientId: string,
  senderId: string,
  receiverId: string,
  message: string
) => {
  const supabase = createClient();

  try {
    const { data, error } = await supabase
      .from("therapist_client_messages")
      .insert({
        therapist_id: therapistId,
        client_id: clientId,
        sender_id: senderId,
        receiver_id: receiverId,
        message: message.trim(),
        is_read: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      console.error("Error sending message:", error);
      return { success: false, error: error.message };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Error sending message:", error);
    return { success: false, error: "An unexpected error occurred" };
  }
};
