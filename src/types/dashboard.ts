import type { ReactNode } from "react";
export interface DashboardStats {
  weeklyEntries: { value: number; change: number; trend: TrendType };
  avgReflectionQuality: { value: number; change: number; trend: TrendType };
  flaggedEntries: { value: number; requiresAttention: boolean };
  sessionPlanning: { value: number; upcomingSessions: number };
  engagement: { completionRate: number; trend: TrendType };
  toneData: ToneDataPoint[];
}
export type AssignmentStatus = "all" | "completed" | "scheduled" | "available";
export type AssignmentFilter = "all" | "completed" | "scheduled";

export type TrendType = "up" | "down" | "neutral";

export type TabType = "clients" | "insights" | "messages" | "group-sessions";

export interface HomeworkAssignment {
  id: string;
  title: string;
  description: string;
  icon: ReactNode;
  iconBgColor?: string;
  status: AssignmentStatus;
  category?: string;
}

export interface ClientData {
  id: string;
  name: string;
  username: string;
  email: string;
  initials: string;
  specialization: string;
  weeklyEntries: { current: number; total: number };
  currentTone: string;
  quality: number;
  lastEntry: string;
  trend: TrendType;
  status: "active" | "pending";
  avatar?: string;
  requiresAttention: boolean;
  toneShift?: string;
  profileData?: {
    user_id?: string;
    full_name?: string;
    [key: string]: unknown;
  };
}

export interface ChatLinkOption {
  id: string | null;
  label: string | null;
}

export interface ChatLinkOptions {
  journaling: ChatLinkOption;
  goal: ChatLinkOption;
}

export type ToneDataPoint = {
  date: string;
  hopeful?: number;
  anxious?: number;
  reflective?: number;
  frustrated?: number;
  calm?: number;
  motivated?: number;
  [tone: string]: number | string | undefined;
};

export interface EngagementMetrics {
  weeklyCompletionRate: number;
  monthlyTrend: "up" | "down" | "neutral";
}

export interface RecentMessage {
  id: string;
  clientId: string;
  clientName: string;
  clientInitials: string;
  avatar?: string;
  lastEntry: string; // time ago
  hasUnread?: boolean;
  lastMessage?: string; // Preview of last message
  messageTime?: string; // ISO string for sorting
}

export interface ConversationMessage {
  id?: string;
  sender?: {
    user_id?: string;
    full_name?: string;
    email?: string;
    role?: string;
  } | null;
  receiver?: Array<{
    user_id?: string;
    full_name?: string;
    email?: string;
    role?: string;
  }> | null;
  sender_id?: string;
  receiver_id?: string;
  message?: string;
  is_read?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ChatClientData {
  intakeData?: Record<string, unknown> | null;
  profileData: {
    user_id?: string;
    full_name?: string;
    [key: string]: unknown;
  };
}

export type ChatClientProfile = ClientData | ChatClientData;

export interface TabContentProps {
  activeTab: TabType;
  clients: ClientData[];
  dashboardStats: DashboardStats;
  recentMessages: RecentMessage[];
  showClientChat: boolean;
  clientChat: ConversationMessage[];
  activeChatClientProfile?: ChatClientProfile;
  onClientCardClick: (clientId: string) => void;
  onClientMessage: (clientId: string) => void;
  onMessageClick: (clientId: string) => void;
  onSendMessage: (
    message: string,
    isPrivate: boolean,
    selectedOption: string | null
  ) => Promise<void>;
  onCreateGroupSession: () => void;
  navigatingToClient: string | null;
  loading: boolean;
  setShowClientChat: (value: boolean) => void;
  chatLinkOptions: ChatLinkOptions;
}

export interface ClientsTabProps {
  clients: ClientData[];
  onClientCardClick: (clientId: string) => void;
  onClientMessage: (clientId: string) => void;
  navigatingToClient: string | null;
}
export interface InsightsTabProps {
  stats: DashboardStats;
}

export interface GroupSessionsTabProps {
  onCreateSession: () => void;
}

export interface NavigationTab {
  id: "clients" | "insights" | "messages" | "group-sessions";
  label: string;
  icon: string;
  count?: number;
}

export interface StatCardProps {
  title: string;
  value: string | number;
  valueColor: "blue" | "green" | "yellow" | "orange" | "purple";
  icon: string;
  subtitleIcon: string;
  subtitle?: string;
  subtitleColor?: string;
  tooltipMessage?: string;
}

export interface ClientOverviewCardProps {
  client: ClientData;
  onMessage: (clientId: string) => void;
  onSchedule: (clientId: string) => void;
  onClick: () => void;
}

export interface ToneChartProps {
  data: ToneDataPoint[];
  height?: number;
}

export interface EngagementMetricsProps {
  completionRate: number;
  trend: "up" | "down" | "neutral";
}

export interface RecentMessagesProps {
  setClientChat: (value: boolean) => void;
  messages: RecentMessage[];
  onReplied: () => void;
  onMessageClick: (messageId: string) => void;
}

export interface GroupSessionsProps {
  hasActiveSessions: boolean;
  onCreateSession: () => void;
}

// Color mappings for different tones
export const TONE_COLORS = {
  hopeful: "#1DAC57",
  anxious: "#D98710",
  reflective: "#3b82f6",
  frustrated: "#f97316",
  calm: "#06b6d4",
  motivated: "#1DAC57",
  positive: "bg-[#1DAC57] text-white",
  negative: "bg-[#EF4444] text-white",
  neutral: "bg-[#F1F1F2]",
} as const;

// Color mappings for stat cards
export const STAT_CARD_COLORS = {
  blue: {
    bg: "bg-blue-50",
    text: "text-[#1A98D8]",
    icon: "bg-[#EAF4FB]",
  },
  green: {
    bg: "bg-green-50",
    text: "text-[#29BE66]",
    icon: "bg-[#EDF8F0]",
  },
  orange: {
    bg: "bg-orange-50",
    text: "text-[#ED9B24]",
    icon: "bg-[#FFFFD8]",
  },
  yellow: {
    bg: "bg-yellow-50",
    text: "text-yellow-700",
    icon: "bg-[#FFFFD8]",
  },
  purple: {
    bg: "bg-purple-50",
    text: "text-purple-700",
    icon: "bg-purple-100",
  },
} as const;

export interface DailyJournalRow {
  id: string;
  user_id: string;
  parent_id: string | null;
  selected_tone: string | null;
  selected_reflection: string | null;
  selected_track: string | null;
  selected_intent?: string | null;
  avoid?: string | null;
  prompt: string | null;
  type: "AI" | "USER";
  ai_insights: string | null;
  entry_tag: string | null;
  summary: string | null;
  tokens_used: number | null;
  writing_duration: number | null;
  created_at: string;
}

export type MoodCheckin = {
  id: string;
  user_id: string;
  journal_id: string;
  pre_energy: string;
  pre_somatic: string[];
  post_energy?: string;
  post_somatic?: string[];
  created_at: string;
};

export type ScreenType =
  | "prompt-buttons"
  | "daily-journaling"
  | "pre-mood"
  | "post-mood"
  | "companion-chat"
  | "reflection-view";

export interface ReflectionData {
  id: string;
  beforeMood: string;
  afterMood: string;
  journalEntry: string;
  aiInsights: string;
  summary?: string;
  wordCount: number;
  writingDuration?: number;
  created_at: string;
}

export interface ReflectionScreenProps {
  reflectionData: ReflectionData;
  clientIntakeData?: Record<string, unknown>; // Adjust type as needed
  onBack?: () => void;
  onStartCompanionChat?: () => void;
  handleGeneratePromptAsNeeded: () => void;
  className?: string;
}

export interface ReflectionScreenProps {
  reflectionData: ReflectionData;
  clientIntakeData?: Record<string, unknown>; // Adjust type as needed
  onBack?: () => void;
  onStartCompanionChat?: () => void;
  handleGeneratePromptAsNeeded: () => void;
  className?: string;
}

export interface DailyJournalingScreenProps {
  promptText: string;
  hasRespondedToday: boolean;
  existingResponse: DailyJournalRow | null;
  currentDisplayDate: string;
  currentWordCount: number;
  isRecording: boolean;
  onStartRecording: () => void;
  onStopRecording: () => void;
  journalText: string;
  onJournalTextChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  inputsDisabled: boolean;
  onProceed: () => void;
  isLoading: boolean;
  isReflectionComplete: boolean;
  showReflectionScreen: () => void;
}

export interface Emotion {
  name: string;
  percentage: number;
}

export interface AiInsights {
  summary?: string;
  tone_score?: number;
  tone_label?: string;
  emotions?: Emotion[];
  mood_tags?: string[];
  reflection?: string;
  journaling_prompt?: string;
}

export const isChatClientData = (
  profile: ChatClientProfile
): profile is ChatClientData => {
  return "profileData" in profile && profile.profileData !== undefined;
};

export const hasProfileData = (
  profile: ChatClientProfile
): profile is ChatClientData & { profileData: { user_id: string } } => {
  return isChatClientData(profile) && !!profile.profileData?.user_id;
};

export const getClientUserId = (profile: ChatClientProfile): string | null => {
  if (isChatClientData(profile)) {
    return profile.profileData?.user_id || null;
  }
  // For ClientData, use the id field
  return profile.id || null;
};
