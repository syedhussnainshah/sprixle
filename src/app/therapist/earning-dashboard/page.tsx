"use client";

import React, { useMemo, useState, useEffect } from "react";
import Image from "next/image";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useAuth } from "@/contexts/AuthContext";

const IconUpTiny = () => (
  <svg
    width="11"
    height="6"
    viewBox="0 0 11 6"
    fill="none"
    xmlns="http://www.w3.org/2000/svg">
    <path
      d="M3.46883 2.25214L3.7736 1.93759L3.46883 1.6423L3.16407 1.93759L3.46883 2.25214ZM5.72894 4.442L5.42417 4.75654L5.72894 5.05184L6.03371 4.75654L5.72894 4.442ZM10.235 0.507157C10.2389 0.265301 10.0459 0.0661435 9.80404 0.0623259L5.86278 0.00011456C5.62092 -0.00370306 5.42176 0.189265 5.41795 0.43112C5.41413 0.672976 5.6071 0.872133 5.84895 0.875951L9.3523 0.93125L9.297 4.4346C9.29318 4.67645 9.48615 4.87561 9.728 4.87943C9.96986 4.88324 10.169 4.69028 10.1728 4.44842L10.235 0.507157ZM0.304688 5.31794L0.609455 5.63249L3.7736 2.56668L3.46883 2.25214L3.16407 1.93759L-7.96318e-05 5.0034L0.304688 5.31794ZM3.46883 2.25214L3.16407 2.56668L5.42417 4.75654L5.72894 4.442L6.03371 4.12746L3.7736 1.93759L3.46883 2.25214ZM5.72894 4.442L6.03371 4.75654L10.1019 0.814787L9.79713 0.500244L9.49236 0.185701L5.42417 4.12746L5.72894 4.442Z"
      fill="#40CF87"
    />
  </svg>
);

const IconFlagTiny = () => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 12 12"
    fill="none"
    xmlns="http://www.w3.org/2000/svg">
    <g clipPath="url(#flagTinyClip)">
      <path
        d="M11.2801 8.15009L7.44505 1.79009C7.29 1.5475 7.07633 1.34785 6.82379 1.20956C6.57126 1.07127 6.28797 0.998779 6.00005 0.998779C5.71213 0.998779 5.42884 1.07127 5.17631 1.20956C4.92377 1.34785 4.71012 1.5475 4.55505 1.79009L0.72005 8.15009C0.58458 8.37592 0.510944 8.63343 0.506556 8.89674C0.502168 9.16005 0.567178 9.41987 0.69505 9.65009C0.84289 9.90922 1.05688 10.1245 1.31515 10.2738C1.57342 10.4231 1.86671 10.5012 2.16505 10.5001H9.83505C10.1314 10.5033 10.4234 10.4282 10.6815 10.2825C10.9396 10.1367 11.1547 9.9255 11.3051 9.67009C11.4367 9.43748 11.5038 9.17392 11.4994 8.90669C11.495 8.63945 11.4193 8.37825 11.2801 8.15009Z"
        fill="#ED9B24"
      />
      <path
        d="M6 8.5C6.276 8.5 6.5 8.276 6.5 8C6.5 7.724 6.276 7.5 6 7.5C5.724 7.5 5.5 7.724 5.5 8C5.5 8.276 5.724 8.5 6 8.5Z"
        fill="#ED9B24"
      />
      <path
        d="M6 4C5.867 4 5.74 4.053 5.646 4.146C5.553 4.24 5.5 4.367 5.5 4.5V6.5C5.5 6.633 5.553 6.76 5.646 6.854C5.74 6.947 5.867 7 6 7C6.133 7 6.26 6.947 6.354 6.854C6.447 6.76 6.5 6.633 6.5 6.5V4.5C6.5 4.367 6.447 4.24 6.354 4.146C6.26 4.053 6.133 4 6 4Z"
        fill="#ED9B24"
      />
    </g>
    <defs>
      <clipPath id="flagTinyClip">
        <rect width="12" height="12" fill="white" />
      </clipPath>
    </defs>
  </svg>
);

type ChangeType = "up" | "flag" | "calendar" | "none";

interface StatCardProps {
  title: string;
  value: string;
  valueColor?: string;
  changeText?: string;
  changeType?: ChangeType;
  textColor?: string;
  iconBg?: string;
  icon: React.ReactNode;
  showMonth?: boolean;
  subtitle?: string;
  subtitleColor?: string;
  tooltipMessage?: string;
}

function StatCard({
  title,
  value,
  valueColor = "#273445",
  changeText = "",
  changeType = "none",
  textColor = "#7591B0",
  iconBg = "bg-[#F5F7FB]",
  icon,
  showMonth = false,
  subtitle,
  subtitleColor,
  tooltipMessage,
}: StatCardProps) {
  const [showTooltip, setShowTooltip] = useState(false);
  const tooltipRef = React.useRef<HTMLDivElement>(null);

  // Close tooltip when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        tooltipRef.current &&
        !tooltipRef.current.contains(event.target as Node)
      ) {
        setShowTooltip(false);
      }
    };

    if (showTooltip) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showTooltip]);

  const renderChangeIcon = () => {
    if (changeType === "up") return <IconUpTiny />;
    if (changeType === "flag") return <IconFlagTiny />;
    if (changeType === "calendar")
      return (
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg">
          <path
            d="M13 3H3C1.895 3 1 3.895 1 5V13C1 14.105 1.895 15 3 15H13C14.105 15 15 14.105 15 13V5C15 3.895 14.105 3 13 3Z"
            stroke="#F97316"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M11 2V4M5 2V4M1 7H15"
            stroke="#F97316"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );
    return null;
  };

  return (
    <div className="rounded-[10px] border border-[#D9D9D9] bg-white p-4 sm:p-5 flex items-start justify-between relative">
      <div className="min-w-0">
        <div className="flex items-center gap-1.5 relative" ref={tooltipRef}>
          <p className="text-[13px] sm:text-[14px] font-semibold tracking-[-0.04em] text-[#7591B0]">
            {title}
          </p>
          {tooltipMessage && (
            <>
              <button
                type="button"
                onMouseEnter={() => setShowTooltip(true)}
                onMouseLeave={() => setShowTooltip(false)}
                className="flex items-center justify-center w-4 h-4 rounded-full bg-transparent hover:bg-gray-100 transition-colors focus:outline-none"
                aria-label="Show information">
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 12 12"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg">
                  <circle
                    cx="6"
                    cy="6"
                    r="5.5"
                    stroke="#273445"
                    strokeWidth="1"
                  />
                  <path
                    d="M6 4V4.5"
                    stroke="#273445"
                    strokeWidth="1"
                    strokeLinecap="round"
                  />
                  <path
                    d="M6 6.5V8"
                    stroke="#273445"
                    strokeWidth="1"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
              {showTooltip && (
                <div className="absolute left-0 sm:left-0 top-6 z-50 w-[280px] sm:w-[320px] bg-[#F5F5F5] rounded-lg p-3 shadow-lg border border-[#E5E5E5]">
                  <div className="absolute -top-1.5 left-3 w-3 h-3 bg-[#F5F5F5] border-l border-t border-[#E5E5E5] transform rotate-45"></div>
                  <p className="font-['Inter'] font-normal text-[13px] sm:text-[14px] text-[#273445] leading-relaxed">
                    {tooltipMessage}
                  </p>
                </div>
              )}
            </>
          )}
        </div>

        <h2
          className="text-[22px] sm:text-[24px] font-bold tracking-[-0.02em] mt-1 sm:mt-2 break-words"
          style={{ color: valueColor }}>
          {value}
        </h2>

        {subtitle && (
          <span
            className="mt-1 block font-['Inter'] text-[12px] font-medium tracking-[-0.02em]"
            style={{ color: subtitleColor ?? "#7591B0" }}>
            {subtitle}
          </span>
        )}

        {showMonth && (
          <span
            className="block font-['Inter'] font-medium text-[10px] tracking-[-0.02em] mt-0.5"
            style={{ color: "#273445" }}>
            This month
          </span>
        )}

        {!!changeText && (
          <p
            className="mt-1.5 sm:mt-2 flex items-center gap-1 font-['Inter'] text-[11px] sm:text-[12px] font-medium tracking-[-0.02em]"
            style={{ color: textColor }}>
            {renderChangeIcon()}
            <span className="truncate">{changeText}</span>
          </p>
        )}
      </div>

      <div
        className={`shrink-0 w-[44px] h-[44px] sm:w-[47px] sm:h-[47px] rounded-[7px] flex items-center justify-center ${iconBg}`}>
        {icon}
      </div>
    </div>
  );
}

<section className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
  <div className="h-full">
    <AdvancedAnalyticsCard />
  </div>
  <div className="h-full">
    <ReferralTrackingCard />
  </div>
</section>;

function AdvancedAnalyticsCard() {
  return (
    <div className="relative flex flex-col h-full min-h-[276px] rounded-[8.76px] border border-[#E2E8F0] bg-white p-5">
      <div className="flex-1 pb-[46px]">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-[20px] font-bold text-[#273445]">
              Advanced Analytics
            </h3>
            <p
              className="
                        mt-1
                        font-['Inter'] font-medium
                        text-[14px] leading-[21.02px] tracking-[-0.05em]
                        text-[#626784]
                        md:max-w-[334px]
                      ">
              Unlock detailed insights into your practice performance
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-[8px] bg-[#F6F8FB] h-[152px] w-full flex items-center justify-center text-[#273445]">
          <div className="flex flex-col items-center gap-2">
            <svg
              width="42"
              height="42"
              viewBox="0 0 42 42"
              fill="none"
              xmlns="http://www.w3.org/2000/svg">
              <path
                d="M21.3486 22.3997C20.8845 22.3997 20.4394 22.584 20.1112 22.9122C19.783 23.2404 19.5986 23.6855 19.5986 24.1497V29.3997C19.5986 29.8638 19.783 30.3089 20.1112 30.6371C20.4394 30.9653 20.8845 31.1497 21.3486 31.1497C21.8128 31.1497 22.2579 30.9653 22.5861 30.6371C22.9143 30.3089 23.0986 29.8638 23.0986 29.3997V24.1497C23.0986 23.6855 22.9143 23.2404 22.5861 22.9122C22.2579 22.584 21.8128 22.3997 21.3486 22.3997ZM30.0986 15.3997V11.8997C30.0986 9.57901 29.1768 7.35342 27.5358 5.71247C25.8949 4.07153 23.6693 3.14966 21.3486 3.14966C19.028 3.14966 16.8024 4.07153 15.1614 5.71247C13.5205 7.35342 12.5986 9.57901 12.5986 11.8997V15.3997C11.2062 15.3997 9.87089 15.9528 8.88632 16.9373C7.90176 17.9219 7.34863 19.2573 7.34863 20.6497V32.8997C7.34863 34.292 7.90176 35.6274 8.88632 36.612C9.87089 37.5965 11.2062 38.1497 12.5986 38.1497H30.0986C31.491 38.1497 32.8264 37.5965 33.8109 36.612C34.7955 35.6274 35.3486 34.292 35.3486 32.8997V20.6497C35.3486 19.2573 34.7955 17.9219 33.8109 16.9373C32.8264 15.9528 31.491 15.3997 30.0986 15.3997ZM16.0986 11.8997C16.0986 10.5073 16.6518 9.17191 17.6363 8.18735C18.6209 7.20278 19.9562 6.64966 21.3486 6.64966C22.741 6.64966 24.0764 7.20278 25.0609 8.18735C26.0455 9.17191 26.5986 10.5073 26.5986 11.8997V15.3997H16.0986V11.8997ZM31.8486 32.8997C31.8486 33.3638 31.6643 33.8089 31.3361 34.1371C31.0079 34.4653 30.5628 34.6497 30.0986 34.6497H12.5986C12.1345 34.6497 11.6894 34.4653 11.3612 34.1371C11.033 33.8089 10.8486 33.3638 10.8486 32.8997V20.6497C10.8486 20.1855 11.033 19.7404 11.3612 19.4122C11.6894 19.084 12.1345 18.8997 12.5986 18.8997H30.0986C30.5628 18.8997 31.0079 19.084 31.3361 19.4122C31.6643 19.7404 31.8486 20.1855 31.8486 20.6497V32.8997Z"
                fill="#273445"
              />
            </svg>

            <span className="font-['Inter'] font-medium text-[14px] leading-[20px] tracking-[-0.05em] text-[#626784]">
              Feature Locked
            </span>
          </div>
        </div>

        <div className="absolute left-5 right-5 bottom-5">
          <button
            type="button"
            className="
     w-full h-[34px]
     rounded-[8.76px] border-[0.88px] border-[#D9D9D9]
     bg-[#7591B0] text-white
     font-['Inter'] font-medium text-[12px] leading-[21.02px] tracking-[-0.03em]
     hover:brightness-105 active:brightness-95
   ">
            Upgrade to Access
          </button>
        </div>
      </div>
    </div>
  );
}

type Referral = { name: string; status: "Active" | "Pending"; amount: string };

function ReferralTrackingCard({
  items = [
    { name: "Explorer123", status: "Active", amount: "$80" },
    { name: "Navigator456", status: "Pending", amount: "$0" },
    { name: "Reflector789", status: "Active", amount: "$80" },
  ] as Referral[],
}) {
  return (
    <div className="flex h-full min-h-[276px] flex-col rounded-[8.76px] border border-[#E2E8F0] bg-white p-5">
      <h3 className="text-[20px] font-semibold text-[#273445]">
        Referral Tracking
      </h3>
      <p
        className="
   mt-1
   font-['Inter'] font-medium
   text-[14px] leading-[21.02px] tracking-[-0.05em]
   text-[#626784]
   md:max-w-[334px]
 ">
        Your recent referral activity
      </p>

      <div className="mt-4 flex flex-col gap-3">
        {items.map((r, idx) => {
          const pillBg =
            r.status === "Active" ? "bg-[#7591B0]" : "bg-[#E3E3E3]";
          const pillText = r.status === "Active" ? "text-white" : "text-black";
          const statusClr =
            r.status === "Active" ? "text-[#22C55E]" : "text-[#9CA3AF]";

          return (
            <div
              key={idx}
              className="
               flex items-center justify-between
               w-full box-border
               sm:h-[49px] h-auto
               rounded-[8.76px]
               px-3 py-3 sm:py-0
               bg-[#D9D9D933]
               border-[0.88px] border-[#EDEFF2]
             ">
              <div className="min-w-0">
                <div className="text-[14px] font-bold tracking-[-0.02em] text-[#273445] leading-[1.2] truncate">
                  {r.name}
                </div>
                <div className={`text-[12px] ${statusClr}`}>{r.status}</div>
              </div>

              <span
                className={`
                 shrink-0 inline-flex items-center justify-center
                 h-[24px] min-w-[47px] px-[13px] gap-[3px]
                 rounded-full ${pillBg} ${pillText}
                 font-bold text-[10px] tracking-[0.01em]
               `}
                style={{ lineHeight: "20px" }}>
                {r.amount}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const EarningDashboard = () => {
  const { intakeForm, user } = useAuth();
  const [language, setLanguage] = useState<"en" | "es">("en");

  // Prefer non-identifying handle over real name for therapist display
  const therapistName = useMemo(() => {
    if (typeof intakeForm?.username === "string" && intakeForm.username) {
      return intakeForm.username;
    }

    if (user?.email && typeof user.email === "string") {
      const handle = user.email.split("@")[0] || "Therapist";
      return handle;
    }

    return "Therapist";
  }, [intakeForm, user]);

  const selectLanguage = (lang: "en" | "es") => {
    setLanguage(lang);
  };

  const stats: StatCardProps[] = [
    {
      title: "Lifetime Earnings",
      value: "$3450",
      changeText: "+12% from last week",
      changeType: "up",
      valueColor: "#273445",
      textColor: "#40CF87",
      iconBg: "bg-[#EAF4FB]",
      showMonth: false,
      icon: (
        <svg
          width="18"
          height="18"
          viewBox="0 0 18 18"
          fill="none"
          xmlns="http://www.w3.org/2000/svg">
          <path
            d="M14.5617 0H3.23594C2.37771 0 1.55464 0.340929 0.947784 0.947785C0.340928 1.55464 0 2.37771 0 3.23594V14.5617C0 15.4199 0.340928 16.243 0.947784 16.8499C1.55464 17.4567 2.37771 17.7977 3.23594 17.7977H14.5617C15.4199 17.7977 16.243 17.4567 16.8499 16.8499C17.4567 16.243 17.7977 15.4199 17.7977 14.5617V3.23594C17.7977 2.37771 17.4567 1.55464 16.8499 0.947785C16.243 0.340929 15.4199 0 14.5617 0ZM16.1797 14.5617C16.1797 14.9908 16.0092 15.4024 15.7058 15.7058C15.4024 16.0092 14.9908 16.1797 14.5617 16.1797H3.23594C2.80683 16.1797 2.39529 16.0092 2.09186 15.7058C1.78843 15.4024 1.61797 14.9908 1.61797 14.5617V3.23594C1.61797 2.80683 1.78843 2.39529 2.09186 2.09186C2.39529 1.78843 2.80683 1.61797 3.23594 1.61797H14.5617C14.9908 1.61797 15.4024 1.78843 15.7058 2.09186C16.0092 2.39529 16.1797 2.80683 16.1797 3.23594V14.5617Z"
            fill="#0891D5"
          />
          <path
            d="M5.43594 9.45703C5.22138 9.45703 5.01561 9.54226 4.8639 9.69398C4.71219 9.84569 4.62695 10.0515 4.62695 10.266V12.8386C4.62695 12.9448 4.64788 13.05 4.68853 13.1482C4.72919 13.2463 4.78878 13.3355 4.8639 13.4106C4.93902 13.4857 5.0282 13.5453 5.12635 13.586C5.2245 13.6266 5.3297 13.6476 5.43594 13.6476C5.54217 13.6476 5.64737 13.6266 5.74552 13.586C5.84367 13.5453 5.93285 13.4857 6.00798 13.4106C6.0831 13.3355 6.14269 13.2463 6.18334 13.1482C6.224 13.05 6.24492 12.9448 6.24492 12.8386V10.266C6.24492 10.0515 6.15969 9.84569 6.00798 9.69398C5.85626 9.54226 5.65049 9.45703 5.43594 9.45703ZM9.27861 5.41211C9.06406 5.41211 8.85829 5.49734 8.70658 5.64906C8.55486 5.80077 8.46963 6.00654 8.46963 6.22109V12.8386C8.46963 13.0531 8.55486 13.2589 8.70658 13.4106C8.85829 13.5623 9.06406 13.6476 9.27861 13.6476C9.49317 13.6476 9.69894 13.5623 9.85065 13.4106C10.0024 13.2589 10.0876 13.0531 10.0876 12.8386V6.22109C10.0876 6.00654 10.0024 5.80077 9.85065 5.64906C9.69894 5.49734 9.49317 5.41211 9.27861 5.41211ZM13.1132 7.83906C12.8986 7.83906 12.6929 7.92429 12.5412 8.07601C12.3894 8.22772 12.3042 8.43349 12.3042 8.64805V12.8386C12.3042 13.0531 12.3894 13.2589 12.5412 13.4106C12.6929 13.5623 12.8986 13.6476 13.1132 13.6476C13.3278 13.6476 13.5335 13.5623 13.6852 13.4106C13.837 13.2589 13.9222 13.0531 13.9222 12.8386V8.64805C13.9222 8.43349 13.837 8.22772 13.6852 8.07601C13.5335 7.92429 13.3278 7.83906 13.1132 7.83906Z"
            fill="#0891D5"
          />
        </svg>
      ),
    },
    {
      title: "Active Clients",
      value: "18",
      changeText: "+8% from last week",
      changeType: "up",
      valueColor: "#09B963",
      textColor: "#40CF87",
      iconBg: "bg-[#E6FFF2]",
      showMonth: true,
      icon: (
        <svg
          width="19"
          height="16"
          viewBox="0 0 19 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg">
          <path
            d="M0 7.39666H3.42243C3.8064 7.39666 4.14562 7.14659 4.25918 6.7798L5.89612 1.49293C6.15486 0.657257 7.34396 0.675369 7.57713 1.51854L10.9938 13.8733C11.2231 14.7027 12.3857 14.7388 12.6661 13.9253L14.7131 7.98714C14.8349 7.6338 15.1675 7.39666 15.5413 7.39666H18.9849"
            stroke="#29BE66"
            strokeWidth="1.75189"
          />
        </svg>
      ),
    },
    {
      title: "Referral Earnings",
      value: "$240",
      subtitle: "3 conversions",
      changeText: "+8.3%",
      changeType: "up",
      valueColor: "#273445",
      textColor: "#40CF87",
      iconBg: "bg-[#c8d3df]",
      tooltipMessage:
        "Referral earnings represent 15% of the first month subscription only.",
      icon: (
        <Image
          src="/images/svg/affiliation-page icons/card-three-icon.svg"
          alt="Referral Earning icon"
          width={30}
          height={30}
          className="w-[22px] h-[22px] sm:w-[30px] sm:h-[30px]"
        />
      ),
    },
  ];

  return (
    <DashboardLayout>
      <div className="mt-[10px] pl-6 md:pl-8 [--rg:32px] lg:[--rg:48px] w-[calc(100%-var(--rg))] overflow-x-hidden">
        <div className="flex items-start justify-between gap-4 flex-wrap md:flex-nowrap mb-6 sm:mb-8">
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl font-semibold text-[#273445]">
              Welcome back, {therapistName}
            </h1>
            <p className="mt-1.5 sm:mt-2 text-sm font-medium text-[#626784]">
              Welcome back! Here&apos;s your practice overview.
            </p>
          </div>

          <div className="flex items-start gap-3 md:self-start">
            <span className="font-['Inter'] font-medium text-[14px] tracking-[-0.05em] [leading-trim:none] leading-[20px] text-[#626784] self-start">
              Next billing: Jan 15, 2025
            </span>

            {/* Language Selector - Both Options Always Visible */}
            <div
              className="bg-white overflow-hidden self-start"
              style={{
                width: "133px",
                height: "59px",
                borderRadius: "5px",
                border: "1px solid #D9D9D9",
                borderWidth: "1px",
              }}>
              {/* English Option */}
              <button
                onClick={() => selectLanguage("en")}
                className={`w-full flex items-center justify-between gap-2 px-3 hover:bg-gray-50 transition-colors ${
                  language === "en" ? "bg-gray-50" : ""
                }`}
                style={{
                  height: "29px",
                  borderTopLeftRadius: "5px",
                  borderTopRightRadius: "5px",
                }}>
                <div className="flex items-center gap-2 flex-1">
                  <Image
                    src="/images/svg/flags/england.svg"
                    alt="English flag"
                    width={20}
                    height={15}
                    className="rounded-sm shrink-0"
                  />
                  <span className="text-[12px] font-medium text-[#273445]">
                    English
                  </span>
                </div>
                {language === "en" && (
                  <svg
                    width="8"
                    height="8"
                    viewBox="0 0 8 8"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="shrink-0">
                    <path d="M4 0L7.464 6H0.536L4 0Z" fill="#273445" />
                  </svg>
                )}
              </button>

              {/* Divider */}
              <div className="h-[1px] bg-[#D9D9D9]" />

              {/* Spanish Option */}
              <button
                onClick={() => selectLanguage("es")}
                className={`w-full flex items-center justify-between gap-2 px-3 hover:bg-gray-50 transition-colors ${
                  language === "es" ? "bg-gray-50" : ""
                }`}
                style={{
                  height: "29px",
                  borderBottomLeftRadius: "5px",
                  borderBottomRightRadius: "5px",
                }}>
                <div className="flex items-center gap-2 flex-1">
                  <Image
                    src="/images/svg/flags/spain.svg"
                    alt="Spanish flag"
                    width={20}
                    height={15}
                    className="rounded-sm shrink-0"
                  />
                  <span className="text-[12px] font-medium text-[#273445]">
                    Spanish
                  </span>
                </div>
                {language === "es" && (
                  <svg
                    width="8"
                    height="8"
                    viewBox="0 0 8 8"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="shrink-0">
                    <path d="M4 0L7.464 6H0.536L4 0Z" fill="#273445" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-8 md:gap-10 lg:gap-12">
          <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {stats.map((s, i) => (
              <StatCard key={i} {...s} />
            ))}
          </section>

          <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <AdvancedAnalyticsCard />
            <ReferralTrackingCard />
          </section>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default EarningDashboard;
