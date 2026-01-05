// Import all dashboard icons
import smallPerformance from "../../../../public/images/svg/small-performance.svg";
import whiteChat from "../../../../public/images/svg/white-chat.svg";
import barChart from "../../../../public/images/svg/bar-chart.svg";
import arrowTrendingUp from "../../../../public/images/svg/arrow-trending-up.svg";
import arrowTrendingDown from "../../../../public/images/svg/arrow-trending-down.svg";
import growth from "../../../../public/images/svg/growth.svg";
import blackAlert from "../../../../public/images/svg/black-alert.svg";
import orangeAlert from "../../../../public/images/svg/orange-alert.svg";
import smallClock from "../../../../public/images/svg/small-clock.svg";
import orangeCalendar from "../../../../public/images/svg/orange-calendar.svg";

export const DASHBOARD_ICONS = {
  smallPerformance,
  whiteChat,
  barChart,
  arrowTrendingUp,
  arrowTrendingDown,
  growth,
  blackAlert,
  orangeAlert,
  smallClock,
  orangeCalendar,
} as const;

export const TAB_CONFIG = {
  CLIENTS: "clients",
  INSIGHTS: "insights",
  MESSAGES: "messages",
  GROUP_SESSIONS: "group-sessions",
} as const;

export const STAT_CARD_COLORS = {
  BLUE: "blue",
  GREEN: "green",
  ORANGE: "orange",
} as const;

export const TREND_COLORS = {
  UP: "text-[#29BE66]",
  DOWN: "text-[#FF6B6B]",
  NEUTRAL: "text-[#7591B0]",
} as const;

export const LOADING_STATES = {
  AUTH: "auth",
  DATA: "data",
  CLIENT_NAVIGATION: "client_navigation",
  IDLE: "idle",
} as const;
