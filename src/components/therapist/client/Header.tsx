import React from "react";
import Image from "next/image";
import { ClientProfileData } from "@/hooks/useClientProfile";

interface HeaderProps {
  clientData: ClientProfileData;
}

export const Header: React.FC<HeaderProps> = ({ clientData }) => (
  <div className="flex justify-start flex-col gap-5 flex-wrap md:flex-nowrap">
    <div className="flex items-center justify-between">
      <div className="flex items-center space-x-4">
        <BackButton />
      </div>
    </div>
    <ClientInfo clientData={clientData} />
  </div>
);

const BackButton: React.FC = () => (
  <button
    onClick={() => window.history.back()}
    className="flex items-center text-[#7591B0] text-[14px] font-[600] hover:text-gray-900 transition-colors cursor-pointer gap-2">
    <BackIcon />
    <span>Back to Dashboard</span>
  </button>
);

const BackIcon: React.FC = () => (
  <svg
    width="11"
    height="12"
    viewBox="0 0 11 12"
    fill="none"
    xmlns="http://www.w3.org/2000/svg">
    <path
      d="M0.46967 6.53033C0.176777 6.23744 0.176777 5.76256 0.46967 5.46967L5.24264 0.696699C5.53553 0.403806 6.01041 0.403806 6.3033 0.696699C6.59619 0.989593 6.59619 1.46447 6.3033 1.75736L2.06066 6L6.3033 10.2426C6.59619 10.5355 6.59619 11.0104 6.3033 11.3033C6.01041 11.5962 5.53553 11.5962 5.24264 11.3033L0.46967 6.53033ZM11 6V6.75H1V6V5.25H11V6Z"
      fill="black"
    />
  </svg>
);

const ClientInfo: React.FC<{ clientData: ClientProfileData }> = ({
  clientData,
}) => (
  <div className="flex items-center space-x-2 flex-wrap md:flex-nowrap">
    <ClientAvatar clientData={clientData} />
    <div>
      <h1 className="text-[26px] font-[700] text-gray-900">
        {clientData.name}
      </h1>
      <ClientDetails clientData={clientData} />
    </div>
  </div>
);

const ClientAvatar: React.FC<{ clientData: ClientProfileData }> = ({
  clientData,
}) => (
  <div className="w-16 h-16 rounded-full flex items-center justify-center text-white text-xl font-semibold">
    {clientData.image ? (
      <Image
        src={clientData.image}
        alt={clientData.name}
        width={48}
        height={48}
        className="rounded-full object-cover"
      />
    ) : (
      <div className="w-12 h-12 bg-[#7591B0] rounded-full flex items-center justify-center text-white text-lg font-semibold">
        {clientData.initials}
      </div>
    )}
  </div>
);

const ClientDetails: React.FC<{ clientData: ClientProfileData }> = ({
  clientData,
}) => (
  <div className="flex items-center space-x-4 text-[14px] text-[#626784] font-[500] flex-wrap md:flex-nowrap">
    <span>{clientData.specialization}</span>
    <div className="flex items-center border border-[#D9D9D9] rounded-full px-2 text-[#000000]">
      <CalendarIcon />
      Joined {clientData.joinedDate}
    </div>
  </div>
);

const CalendarIcon: React.FC = () => (
  <svg
    className="w-4 h-4 mr-1"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
    />
  </svg>
);
