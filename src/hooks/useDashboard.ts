"use client";

import { useState, useEffect } from 'react';

export interface DashboardUser {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  userType: 'client' | 'therapist';
  timeZone?: string;
}

export interface DailyPrompt {
  id: string;
  prompt: string;
  date: string;
  completed: boolean;
  response?: string;
}

export interface DashboardData {
  user: DashboardUser | null;
  todayPrompt: DailyPrompt | null;
  stats?: {
    activeClients?: number;
    journalEntries?: number;
    sessionsThisWeek?: number;
    goalCompletions?: string;
  };
  isLoading: boolean;
  error: string | null;
}

export function useDashboard() {
  const [dashboardData, setDashboardData] = useState<DashboardData>({
    user: null,
    todayPrompt: null,
    isLoading: true,
    error: null,
  });

  const fetchDashboardData = async () => {
    try {
      setDashboardData(prev => ({ ...prev, isLoading: true, error: null }));

      // In a real app, you'd make API calls here
      // Mock data for demonstration
      const mockUser: DashboardUser = {
        id: '1',
        name: 'Johan Smith',
        email: 'johan@example.com',
        avatar: '/images/user-avatar.jpg',
        userType: 'client',
        timeZone: 'America/New_York'
      };

      const mockPrompt: DailyPrompt = {
        id: '1',
        prompt: "What are three things you're grateful for today?",
        date: new Date().toISOString().split('T')[0],
        completed: false,
      };

      const mockStats = {
        activeClients: 24,
        journalEntries: 156,
        sessionsThisWeek: 12,
        goalCompletions: '89%'
      };

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      setDashboardData({
        user: mockUser,
        todayPrompt: mockPrompt,
        stats: mockStats,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      setDashboardData(prev => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : 'An error occurred',
      }));
    }
  };

  const saveJournalResponse = async (response: string) => {
    try {
      // In a real app, you'd make an API call to save the response
      console.log('Saving journal response:', response);

      // Mock API call
      await new Promise(resolve => setTimeout(resolve, 500));

      setDashboardData(prev => ({
        ...prev,
        todayPrompt: prev.todayPrompt ? {
          ...prev.todayPrompt,
          completed: true,
          response: response,
        } : null,
      }));

      return { success: true };
    } catch (error) {
      console.error('Error saving journal response:', error);
      return { success: false, error: 'Failed to save response' };
    }
  };

  const getTodayPrompt = async () => {
    try {
      // In a real app, this would fetch from your daily prompt API
      // Check if user's time zone is past 7 AM and fetch/generate prompt
      const response = await fetch('/api/daily-prompt');
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching today prompt:', error);
      return null;
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return {
    ...dashboardData,
    refetch: fetchDashboardData,
    saveJournalResponse,
    getTodayPrompt,
  };
}

export default useDashboard;