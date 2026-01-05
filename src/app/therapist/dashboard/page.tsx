"use client";

import React from "react";
import Image from "next/image";
import DashboardLayout from "@/components/layout/DashboardLayout";
import {
  StatCard,
  ClientOverviewCard,
  ToneChart,
  EngagementMetrics,
  RecentMessages,
  GroupSessions,
} from "@/components/dashboard/therapist";
import ClientChatScreen from "@/components/dashboard/therapist/ClientChatScreen";
import { useDashboardData } from "@/hooks/therapist/useDashboardData";
import { useAuthCheck } from "@/hooks/useAuthCheck";
import { useMessageHandlers } from "@/hooks/therapist/useMessageHandlers";
import {
  DASHBOARD_ICONS,
  TAB_CONFIG,
  TREND_COLORS,
  LOADING_STATES,
} from "./constants";
// import { TabType } from "@/types/dashboard";
import { useAuth } from "@/contexts/AuthContext";
import {
  ClientsTabProps,
  DashboardStats,
  GroupSessionsTabProps,
  InsightsTabProps,
  TabContentProps,
} from "@/types/dashboard";

export default function TherapistDashboard() {
  // const router = useRouter();
  const { loading: authLoading, initialized } = useAuth();
  const { authError } = useAuthCheck();
  const {
    clients,
    dashboardStats,
    recentMessages,
    loading: dataLoading,
    error: dataError,
    refetch: refetchData,
  } = useDashboardData();

  const {
    activeTab,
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
  } = useMessageHandlers();

  // Combined loading states
  const isLoading = authLoading || !initialized || dataLoading;
  const error = authError || dataError;

  if (isLoading) {
    return <LoadingScreen type={LOADING_STATES.AUTH} />;
  }

  if (error) {
    return <ErrorScreen error={error} onRetry={refetchData} />;
  }

  return (
    <>
      <ClientNavigationOverlay
        isVisible={!!navigatingToClient}
        clientId={navigatingToClient}
      />

      <DashboardLayout>
        <div className="min-h-screen bg-[#F7F9FC] md:px-8 py-4">
          <div className="px-6 py-8">
            {/* Header Section */}
            <DashboardHeader
              activeClientsCount={
                clients.filter((c) => c.status === "active").length
              }
            />

            {/* Stats Cards */}
            <StatsSection stats={dashboardStats} />

            {/* Main Content */}
            <div className=" py-8">
              <TabContent
                activeTab={activeTab}
                clients={clients}
                dashboardStats={dashboardStats}
                recentMessages={recentMessages}
                showClientChat={showClientChat}
                clientChat={clientChat}
                activeChatClientProfile={activeChatClientProfile}
                onClientCardClick={handleClientCardClick}
                onClientMessage={handleClientMessage}
                onMessageClick={handleMessageClick}
                onSendMessage={handleSendMessage}
                onCreateGroupSession={handleCreateGroupSession}
                navigatingToClient={navigatingToClient}
                loading={dataLoading}
                setShowClientChat={setShowClientChat}
                chatLinkOptions={chatLinkOptions}
              />
            </div>
          </div>
        </div>
      </DashboardLayout>
    </>
  );
}

// Sub-components for better organization
const LoadingScreen = ({ type }: { type: string }) => (
  <div className="min-h-screen flex items-center justify-center bg-[#F7F9FC]">
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#7591B0] mx-auto mb-4" />
      <span className="text-[#626784]">
        {type === LOADING_STATES.AUTH
          ? "Loading dashboard..."
          : "Loading data..."}
      </span>
    </div>
  </div>
);

const ErrorScreen = ({
  error,
  onRetry,
}: {
  error: string;
  onRetry: () => void;
}) => (
  <DashboardLayout>
    <div className="min-h-screen flex items-center justify-center bg-[#F7F9FC]">
      <div className="text-center">
        <p className="text-red-600 mb-4">Error: {error}</p>
        <button
          onClick={onRetry}
          className="px-4 py-2 bg-[#7591B0] text-white rounded-lg hover:bg-[#8ab8ec] transition-colors">
          Retry
        </button>
      </div>
    </div>
  </DashboardLayout>
);

const ClientNavigationOverlay = ({
  isVisible,
}: // clientId,
{
  isVisible: boolean;
  clientId: string | null;
}) => {
  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-[9999] bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center">
      <div className="bg-white rounded-2xl p-8 flex flex-col items-center justify-center min-w-[300px] shadow-2xl">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-[#7591B0] border-opacity-20 rounded-full animate-spin">
            <div className="absolute top-0 left-0 w-16 h-16 border-4 border-transparent border-t-[#7591B0] rounded-full animate-spin" />
          </div>
        </div>
        <div className="mt-6 text-center">
          <h3 className="text-lg font-semibold text-[#273445] mb-2">
            Loading Client Profile
          </h3>
          <p className="text-sm text-[#626784]">
            Please wait while we prepare the client details...
          </p>
        </div>
      </div>
    </div>
  );
};

const DashboardHeader = ({
  activeClientsCount,
}: {
  activeClientsCount: number;
}) => (
  <div className="mb-8">
    <div className="flex items-center justify-between flex-wrap md:flex-nowrap gap-4">
      <div>
        <h1 className="text-3xl font-semibold text-[#273445] mb-2">
          Therapist Dashboard
        </h1>
        <p className="text-sm font-medium text-[#626784]">
          Monitor client progress and engagement insights
        </p>
      </div>
      <div className="flex flex-wrap items-center md:justify-end justify-center gap-3">
        <div className="flex items-center space-x-2 text-xs text-[#7591B0] bg-white rounded-3xl border border-[#D9D9D9] p-2">
          <Image
            src={DASHBOARD_ICONS.smallPerformance}
            alt="Performance"
            width={16}
            height={14}
          />
          <span>{activeClientsCount} Active Clients</span>
        </div>
      </div>
    </div>
  </div>
);

const StatsSection = ({ stats }: { stats: DashboardStats }) => (
  <div className="flex justify-between flex-wrap gap-2">
    <StatCard
      title="Weekly Entries"
      value={stats.weeklyEntries.value}
      valueColor="blue"
      icon={DASHBOARD_ICONS.barChart}
      subtitleIcon={
        stats.weeklyEntries.trend === "up"
          ? DASHBOARD_ICONS.arrowTrendingUp
          : DASHBOARD_ICONS.arrowTrendingDown
      }
      subtitle={`${stats.weeklyEntries.change}% from last week`}
      subtitleColor={
        stats.weeklyEntries.trend === "up" ? TREND_COLORS.UP : TREND_COLORS.DOWN
      }
    />
    <StatCard
      title="Avg. Reflection Quality"
      value={`${stats.avgReflectionQuality.value}/10`}
      valueColor="green"
      icon={DASHBOARD_ICONS.growth}
      subtitleIcon={
        stats.avgReflectionQuality.trend === "up"
          ? DASHBOARD_ICONS.arrowTrendingUp
          : DASHBOARD_ICONS.arrowTrendingDown
      }
      subtitle={`${stats.avgReflectionQuality.change}% from last week`}
      subtitleColor={
        stats.avgReflectionQuality.trend === "up"
          ? TREND_COLORS.UP
          : TREND_COLORS.DOWN
      }
    />
    <StatCard
      title="Flagged Entries"
      value={stats.flaggedEntries.value}
      valueColor="orange"
      icon={DASHBOARD_ICONS.orangeAlert}
      subtitleIcon={DASHBOARD_ICONS.blackAlert}
      subtitle={
        stats.flaggedEntries.requiresAttention
          ? "Requires attention"
          : "No flags pending"
      }
      subtitleColor={
        stats.flaggedEntries.requiresAttention
          ? TREND_COLORS.NEUTRAL
          : TREND_COLORS.UP
      }
      tooltipMessage="Entries are flagged when significant tone shifts or engagement drops are detected."
    />
    <StatCard
      title="Session Planning"
      value={stats.sessionPlanning.value}
      valueColor="orange"
      icon={DASHBOARD_ICONS.orangeCalendar}
      subtitleIcon={DASHBOARD_ICONS.smallClock}
      subtitle="Upcoming sessions"
      subtitleColor={TREND_COLORS.NEUTRAL}
    />
  </div>
);

const TabContent = ({
  activeTab,
  clients,
  dashboardStats,
  recentMessages,
  showClientChat,
  clientChat,
  // activeChatClientProfile,
  onClientCardClick,
  onClientMessage,
  onMessageClick,
  onSendMessage,
  onCreateGroupSession,
  navigatingToClient,
  loading,
  setShowClientChat,
}: TabContentProps) => {
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#7591B0] mx-auto mb-4" />
          <span className="text-[#626784]">Loading data...</span>
        </div>
      </div>
    );
  }

  switch (activeTab) {
    case TAB_CONFIG.CLIENTS:
      return (
        <ClientsTab
          clients={clients}
          onClientCardClick={onClientCardClick}
          onClientMessage={onClientMessage}
          navigatingToClient={navigatingToClient}
        />
      );

    case TAB_CONFIG.INSIGHTS:
      return <InsightsTab stats={dashboardStats} />;

    case TAB_CONFIG.MESSAGES:
      return showClientChat ? (
        <ClientChatScreen
          clientChat={clientChat}
          chatLinkOptions={{
            journaling: { id: null, label: null },
            goal: { id: null, label: null },
          }} // Placeholder
          sendMessageToClient={onSendMessage}
        />
      ) : (
        <RecentMessages
          setClientChat={setShowClientChat}
          messages={recentMessages}
          onReplied={() => {}} // You might want to implement this
          onMessageClick={onMessageClick}
        />
      );

    case TAB_CONFIG.GROUP_SESSIONS:
      return <GroupSessionsTab onCreateSession={onCreateGroupSession} />;

    default:
      return null;
  }
};

const ClientsTab = ({
  clients,
  onClientCardClick,
  onClientMessage,
  navigatingToClient,
}: ClientsTabProps) => {
  const [showFilterDropdown, setShowFilterDropdown] = React.useState(false);
  const filterRef = React.useRef<HTMLDivElement>(null);

  const activeClientsCount = clients.filter(
    (c) => c.status === "active"
  ).length;
  const pendingClientsCount = clients.filter(
    (c) => c.status === "pending"
  ).length;

  // Close dropdown when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        filterRef.current &&
        !filterRef.current.contains(event.target as Node)
      ) {
        setShowFilterDropdown(false);
      }
    };

    if (showFilterDropdown) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showFilterDropdown]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap md:flex-nowrap">
        <h2 className="text-xl font-semibold text-[#273445]">
          Client Overview
        </h2>
        <div className="flex items-center space-x-4 text-sm text-[#0C0E17] font-medium relative">
          <span className="border border-[#D9D9D9] rounded-full px-3 py-2">
            {activeClientsCount} Active
          </span>
          <span className="border border-[#D9D9D9] rounded-full px-3 py-2">
            {pendingClientsCount} Pending
          </span>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {clients.map((client) => (
          <ClientOverviewCard
            key={client.id}
            client={client}
            onMessage={onClientMessage}
            onSchedule={() => {}} // Implement if needed
            onClick={() => onClientCardClick(client.id)}
            loading={navigatingToClient === client.id}
          />
        ))}
      </div>
    </div>
  );
};

const InsightsTab = ({ stats }: InsightsTabProps) => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2">
        <ToneChart data={stats.toneData} />
      </div>
      <div className="lg:col-span-1">
        <EngagementMetrics
          completionRate={stats.engagement.completionRate}
          trend={stats.engagement.trend}
        />
      </div>
    </div>
  </div>
);

const GroupSessionsTab = ({ onCreateSession }: GroupSessionsTabProps) => (
  <GroupSessions hasActiveSessions={false} onCreateSession={onCreateSession} />
);
