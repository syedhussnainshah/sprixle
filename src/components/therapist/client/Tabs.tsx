import React from "react";

interface TabsProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export const Tabs: React.FC<TabsProps> = ({ activeTab, onTabChange }) => (
  <div className="border-b border-gray-200 bg-[#EDEFF2] p-2 rounded-sm">
    <nav className="flex justify-center items-center gap-2 flex-wrap md:flex-nowrap">
      <TabButton
        active={activeTab === "overview"}
        onClick={() => onTabChange("overview")}
        icon={<OverviewIcon />}
        label="Overview"
      />
      <TabButton
        active={activeTab === "timeline"}
        onClick={() => onTabChange("timeline")}
        icon={<TimelineIcon />}
        label="Entry Timeline"
      />
      <TabButton
        active={activeTab === "insights"}
        onClick={() => onTabChange("insights")}
        icon={<InsightsIcon />}
        label="Tone & Insights"
      />
    </nav>
  </div>
);

interface TabButtonProps {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}

const TabButton: React.FC<TabButtonProps> = ({
  active,
  onClick,
  icon,
  label,
}) => (
  <button
    onClick={onClick}
    className={`h-[31px] text-[14px] flex justify-center items-center w-full font-[600] text-sm transition-colors rounded-sm gap-2 cursor-pointer ${
      active
        ? "text-[#000000] bg-[#FFFFFF]"
        : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
    }`}>
    <div className="flex items-center gap-2">
      {icon}
      <span>{label}</span>
    </div>
  </button>
);

// Icon Components
const OverviewIcon: React.FC = () => (
  <svg
    width="12"
    height="14"
    viewBox="0 0 12 14"
    fill="none"
    xmlns="http://www.w3.org/2000/svg">
    <g clipPath="url(#clip0_720_4189)">
      <path
        d="M11.3333 13.3V11.9C11.3333 11.1574 11.0523 10.4452 10.5522 9.92008C10.0521 9.39497 9.37387 9.09998 8.66663 9.09998H3.33329C2.62605 9.09998 1.94777 9.39497 1.44767 9.92008C0.947578 10.4452 0.666626 11.1574 0.666626 11.9L0.666626 13.3"
        stroke="black"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.99992 6.29995C7.47268 6.29995 8.66659 5.04635 8.66659 3.49995C8.66659 1.95355 7.47268 0.699951 5.99992 0.699951C4.52716 0.699951 3.33325 1.95355 3.33325 3.49995C3.33325 5.04635 4.52716 6.29995 5.99992 6.29995Z"
        stroke="black"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
    <defs>
      <clipPath id="clip0_720_4189">
        <rect width="12" height="14" fill="white" />
      </clipPath>
    </defs>
  </svg>
);

const TimelineIcon: React.FC = () => (
  <svg
    className="w-4 h-4"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
    />
  </svg>
);

const InsightsIcon: React.FC = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg">
    <g clipPath="url(#clip0_2070_3792)">
      <path
        d="M11.9999 15.1666H3.99992C3.16039 15.1655 2.35555 14.8316 1.76192 14.2379C1.16828 13.6443 0.83431 12.8394 0.833252 11.9999V3.99992C0.83431 3.16039 1.16828 2.35555 1.76192 1.76192C2.35555 1.16828 3.16039 0.83431 3.99992 0.833252H11.9999C12.8394 0.83431 13.6443 1.16828 14.2379 1.76192C14.8316 2.35555 15.1655 3.16039 15.1666 3.99992V11.9999C15.1655 12.8394 14.8316 13.6443 14.2379 14.2379C13.6443 14.8316 12.8394 15.1655 11.9999 15.1666ZM3.99992 1.83325C3.4255 1.83396 2.87481 2.06246 2.46863 2.46863C2.06246 2.87481 1.83396 3.4255 1.83325 3.99992V11.9999C1.83396 12.5743 2.06246 13.125 2.46863 13.5312C2.87481 13.9374 3.4255 14.1659 3.99992 14.1666H11.9999C12.5743 14.1659 13.125 13.9374 13.5312 13.5312C13.9374 13.125 14.1659 12.5743 14.1666 11.9999V3.99992C14.1659 3.4255 13.9374 2.87481 13.5312 2.46863C13.125 2.06246 12.5743 1.83396 11.9999 1.83325H3.99992Z"
        fill="#7591B0"
      />
      <path
        d="M7.99984 11.8332C7.86723 11.8332 7.74005 11.7805 7.64628 11.6867C7.55252 11.593 7.49984 11.4658 7.49984 11.3332V4.6665C7.49984 4.5339 7.55252 4.40672 7.64628 4.31295C7.74005 4.21918 7.86723 4.1665 7.99984 4.1665C8.13245 4.1665 8.25962 4.21918 8.35339 4.31295C8.44716 4.40672 8.49984 4.5339 8.49984 4.6665V11.3332C8.49984 11.4658 8.44716 11.593 8.35339 11.6867C8.25962 11.7805 8.13245 11.8332 7.99984 11.8332ZM4.6665 11.8332C4.5339 11.8332 4.40672 11.7805 4.31295 11.6867C4.21918 11.593 4.1665 11.4658 4.1665 11.3332V8.6665C4.1665 8.5339 4.21918 8.40672 4.31295 8.31295C4.40672 8.21918 4.5339 8.1665 4.6665 8.1665C4.79911 8.1665 4.92629 8.21918 5.02006 8.31295C5.11383 8.40672 5.1665 8.5339 5.1665 8.6665V11.3332C5.1665 11.4658 5.11383 11.593 5.02006 11.6867C4.92629 11.7805 4.79911 11.8332 4.6665 11.8332ZM11.3332 11.8332C11.2006 11.8332 11.0734 11.7805 10.9796 11.6867C10.8858 11.593 10.8332 11.4658 10.8332 11.3332V6.6665C10.8332 6.5339 10.8858 6.40672 10.9796 6.31295C11.0734 6.21918 11.2006 6.1665 11.3332 6.1665C11.4658 6.1665 11.593 6.21918 11.6867 6.31295C11.7805 6.40672 11.8332 6.5339 11.8332 6.6665V11.3332C11.8332 11.4658 11.7805 11.593 11.6867 11.6867C11.593 11.7805 11.4658 11.8332 11.3332 11.8332Z"
        fill="#7591B0"
      />
    </g>
    <defs>
      <clipPath id="clip0_2070_3792">
        <rect width="16" height="16" fill="white" />
      </clipPath>
    </defs>
  </svg>
);
