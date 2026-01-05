"use client";

import React from "react";
import Image from "next/image";

interface UserAvatarProps {
  src?: string;
  name: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const UserAvatar: React.FC<UserAvatarProps> = ({
  src,
  name,
  size = "md",
  className = "",
}) => {
  const sizeClasses = {
    sm: "h-6 w-6 text-xs",
    md: "h-8 w-8 text-sm",
    lg: "h-12 w-12 text-base",
  };

  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div
      className={`rounded-full bg-[#7591B0] flex items-center justify-center overflow-hidden ${sizeClasses[size]} ${className}`}
    >
      {src ? (
        <Image
          src={src}
          alt={name}
          width={sizeClasses[size].includes("h-6") ? 24 : sizeClasses[size].includes("h-8") ? 32 : 48}
          height={sizeClasses[size].includes("h-6") ? 24 : sizeClasses[size].includes("h-8") ? 32 : 48}
          className="rounded-full object-cover"
        />
      ) : (
        <span className="text-white font-medium">{initials}</span>
      )}
    </div>
  );
};

export default UserAvatar;