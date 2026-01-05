import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import {
  fetchClientsWithParallelData,
  calculateDashboardStats,
  getRecentConversationsForDashboard,
} from "@/utils/helper";
import { ClientData, DashboardStats, RecentMessage } from "@/types/dashboard";

interface UseDashboardDataReturn {
  clients: ClientData[];
  dashboardStats: DashboardStats;
  recentMessages: RecentMessage[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export const useDashboardData = (): UseDashboardDataReturn => {
  const { user, initialized } = useAuth();
  const [clients, setClients] = useState<ClientData[]>([]);
  const [dashboardStats, setDashboardStats] = useState<DashboardStats>({
    weeklyEntries: { value: 0, change: 0, trend: "up" },
    avgReflectionQuality: { value: 0, change: 0, trend: "up" },
    flaggedEntries: { value: 0, requiresAttention: false },
    sessionPlanning: { value: 5, upcomingSessions: 5 },
    engagement: { completionRate: 0, trend: "neutral" },
    toneData: [],
  });
  const [recentMessages, setRecentMessages] = useState<RecentMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!user?.id || !initialized) return;

    setLoading(true);
    setError(null);

    try {
      const [clientsData, stats, messages] = await Promise.all([
        fetchClientsWithParallelData(user.id),
        calculateDashboardStats(user.id),
        getRecentConversationsForDashboard(user.id),
      ]);

      const validClients = (clientsData || [])
        .filter(
          (client): client is NonNullable<typeof client> => client !== null
        )
        .map((client) => client as ClientData);

      setClients(validClients);
      setDashboardStats(stats);
      setRecentMessages(messages || []);
    } catch (err) {
      console.error("Error fetching dashboard data:", err);
      setError(
        err instanceof Error ? err.message : "Failed to load dashboard data"
      );
    } finally {
      setLoading(false);
    }
  }, [user?.id, initialized]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    clients,
    dashboardStats,
    recentMessages,
    loading,
    error,
    refetch: fetchData,
  };
};
