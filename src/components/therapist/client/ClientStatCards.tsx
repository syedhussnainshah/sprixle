import React from "react";
import { ClientProfileData } from "@/hooks/useClientProfile";

interface ClientStatCardsProps {
  clientData: ClientProfileData;
}

export const ClientStatCards: React.FC<ClientStatCardsProps> = ({
  clientData,
}) => (
  <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
    <StatCard
      icon={<EntriesIcon />}
      label="Entries This Week"
      value={`${clientData.weeklyEntries.current}${
        clientData?.reflectionFrequency === "as_needed"
          ? ""
          : `(${clientData.weeklyEntries.total})`
      }`}
      color="text-[#1A98D8]"
    />

    <StatCard
      icon={<QualityIcon />}
      label="Reflection Quality"
      value={`${clientData.reflectionQuality.current}/${clientData.reflectionQuality.total}`}
      color="text-[#29BE66]"
    />

    <StatCard
      icon={<ToneIcon />}
      label="Current Tone"
      value={clientData.currentTone}
      color="text-[#F3B285]"
      capitalize
    />

    <StatCard
      icon={<MessagesIcon />}
      label="Messages"
      value={`${clientData.unreadMessages} unread`}
      color="text-[#1A98D8]"
    />

    <StatCard
      icon={<GoalsIcon />}
      label="Goals Progress"
      value={`${clientData.goalsProgress.completed}/${clientData.goalsProgress.total}`}
      color="text-[#273445]"
    />
  </div>
);

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: string;
  capitalize?: boolean;
}

const StatCard: React.FC<StatCardProps> = ({
  icon,
  label,
  value,
  color,
  capitalize = false,
}) => (
  <div className="bg-white rounded-lg p-4 border border-[#D9D9D9] min-h-[80px] flex gap-3">
    <div className="flex items-center justify-between mb-2">{icon}</div>
    <div className="text-2xl font-bold text-blue-600">
      <span className="text-[14px] font-[600] text-[#7591B0]">{label}</span>
      <div
        className={`text-[20px] ${color} font-[700] ${
          capitalize ? "capitalize" : ""
        }`}>
        {value}
      </div>
    </div>
  </div>
);

// Icon Components
const EntriesIcon: React.FC = () => (
  <svg
    width="19"
    height="16"
    viewBox="0 0 19 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg">
    <path
      d="M0 7.78049H3.33387C3.77239 7.78049 4.15975 7.49479 4.28926 7.07583L5.77615 2.26585C6.07124 1.31125 7.42956 1.33192 7.69548 2.29504L10.8965 13.8886C11.158 14.8359 12.4861 14.8772 12.806 13.9479L14.6964 8.45506C14.8353 8.05143 15.2151 7.78049 15.642 7.78049H19"
      stroke="#1A98D8"
      strokeWidth="2"
    />
  </svg>
);

const QualityIcon: React.FC = () => (
  <svg
    width="16"
    height="9"
    viewBox="0 0 16 9"
    fill="none"
    xmlns="http://www.w3.org/2000/svg">
    <path
      d="M5.66667 3.54545L6.0119 3.18378L5.66667 2.85423L5.32143 3.18378L5.66667 3.54545ZM9 6.72727L8.65476 7.08895L9 7.4185L9.34524 7.08895L9 6.72727ZM15.4999 1.01162C15.5063 0.735557 15.2877 0.506555 15.0116 0.500135L10.5128 0.395512C10.2368 0.389092 10.0078 0.607685 10.0014 0.883752C9.99493 1.15982 10.2135 1.38882 10.4896 1.39524L14.4885 1.48824L14.3955 5.48716C14.3891 5.76323 14.6077 5.99223 14.8838 5.99865C15.1598 6.00507 15.3888 5.78648 15.3952 5.51041L15.4999 1.01162ZM1 8L1.34524 8.36168L6.0119 3.90713L5.66667 3.54545L5.32143 3.18378L0.654762 7.63832L1 8ZM5.66667 3.54545L5.32143 3.90713L8.65476 7.08895L9 6.72727L9.34524 6.36559L6.0119 3.18378L5.66667 3.54545ZM9 6.72727L9.34524 7.08895L15.3452 1.36168L15 1L14.6548 0.638322L8.65476 6.36559L9 6.72727Z"
      fill="#29BE66"
    />
  </svg>
);

const ToneIcon: React.FC = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg">
    <path
      d="M13.0909 0H2.90909C2.13755 0 1.39761 0.306493 0.852053 0.852054C0.306493 1.39761 0 2.13755 0 2.90909V13.0909C0 13.8624 0.306493 14.6024 0.852053 15.1479C1.39761 15.6935 2.13755 16 2.90909 16H13.0909C13.8624 16 14.6024 15.6935 15.1479 15.1479C15.6935 14.6024 16 13.8624 16 13.0909V2.90909C16 2.13755 15.6935 1.39761 15.1479 0.852054C14.6024 0.306493 13.8624 0 13.0909 0ZM14.5455 13.0909C14.5455 13.4767 14.3922 13.8466 14.1194 14.1194C13.8466 14.3922 13.4767 14.5455 13.0909 14.5455H2.90909C2.52332 14.5455 2.15335 14.3922 1.88057 14.1194C1.60779 13.8466 1.45455 13.4767 1.45455 13.0909V2.90909C1.45455 2.52332 1.60779 2.15335 1.88057 1.88057C2.15335 1.60779 2.52332 1.45455 2.90909 1.45455H13.0909C13.4767 1.45455 13.8466 1.60779 14.1194 1.88057C14.3922 2.15335 14.5455 2.52332 14.5455 2.90909V13.0909Z"
      fill="#F3B285"
    />
    <path
      d="M4.88718 8.50197C4.6943 8.50197 4.50932 8.57859 4.37293 8.71498C4.23654 8.85137 4.15991 9.03635 4.15991 9.22924V11.542C4.15991 11.6375 4.17872 11.732 4.21527 11.8203C4.25182 11.9085 4.30539 11.9887 4.37293 12.0562C4.44046 12.1238 4.52063 12.1773 4.60887 12.2139C4.69711 12.2504 4.79168 12.2692 4.88718 12.2692C4.98269 12.2692 5.07726 12.2504 5.1655 12.2139C5.25374 12.1773 5.33391 12.1238 5.40144 12.0562C5.46898 11.9887 5.52255 11.9085 5.5591 11.8203C5.59565 11.732 5.61446 11.6375 5.61446 11.542V9.22924C5.61446 9.03635 5.53783 8.85137 5.40144 8.71498C5.26505 8.57859 5.08007 8.50197 4.88718 8.50197ZM8.34173 4.8656C8.14884 4.8656 7.96386 4.94222 7.82747 5.07861C7.69108 5.215 7.61446 5.39999 7.61446 5.59287V11.542C7.61446 11.7349 7.69108 11.9198 7.82747 12.0562C7.96386 12.1926 8.14884 12.2692 8.34173 12.2692C8.53461 12.2692 8.7196 12.1926 8.85599 12.0562C8.99238 11.9198 9.069 11.7349 9.069 11.542V5.59287C9.069 5.39999 8.99238 5.215 8.85599 5.07861C8.7196 4.94222 8.53461 4.8656 8.34173 4.8656ZM11.789 7.04742C11.5961 7.04742 11.4111 7.12404 11.2747 7.26043C11.1384 7.39682 11.0617 7.58181 11.0617 7.77469V11.542C11.0617 11.7349 11.1384 11.9198 11.2747 12.0562C11.4111 12.1926 11.5961 12.2692 11.789 12.2692C11.9819 12.2692 12.1669 12.1926 12.3033 12.0562C12.4397 11.9198 12.5163 11.7349 12.5163 11.542V7.77469C12.5163 7.58181 12.4397 7.39682 12.3033 7.26043C12.1669 7.12404 11.9819 7.04742 11.789 7.04742Z"
      fill="#F3B285"
    />
  </svg>
);

const MessagesIcon: React.FC = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 14 14"
    fill="none"
    xmlns="http://www.w3.org/2000/svg">
    <path
      d="M1 3V12.5L3.44373 10.4636C3.80316 10.164 4.25623 10 4.7241 10H11C12.1046 10 13 9.10457 13 8V3C13 1.89543 12.1046 1 11 1H3C1.89543 1 1 1.89543 1 3Z"
      stroke="#4AA4DB"
    />
  </svg>
);

const GoalsIcon: React.FC = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 14 14"
    fill="none"
    xmlns="http://www.w3.org/2000/svg">
    <circle cx="7" cy="7" r="6.5" stroke="#273445" />
    <circle cx="7" cy="7" r="3.5" stroke="#273445" />
    <circle cx="7" cy="7" r="1.5" stroke="#273445" />
  </svg>
);
