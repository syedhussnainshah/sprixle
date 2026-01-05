"use client";

import React from "react";

interface NotificationBadgeProps {
  count: number;
  maxCount?: number;
  className?: string;
}

const NotificationBadge: React.FC<NotificationBadgeProps> = ({
  count,
  maxCount = 9,
  className = "",
}) => {
  if (count <= 0) return null;

  const displayCount = count > maxCount ? `${maxCount}+` : count.toString();

  return (
    <span
      className={`absolute -top-1 -right-1 h-4 w-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-medium ${className}`}
    >
      {displayCount}
    </span>
  );
};

export default NotificationBadge;