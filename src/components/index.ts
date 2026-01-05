// components/index.ts
export * from './ui';
export * from './layout';

// Dashboard Layout Components
export { default as DashboardLayout } from './layout/DashboardLayout';

// Dashboard Content Components
export { default as DashboardContent } from './dashboard/DashboardContent';

// Dashboard Hooks
export { default as useDashboard } from '../hooks/useDashboard';
export type { DashboardUser, DailyPrompt, DashboardData } from '../hooks/useDashboard';
