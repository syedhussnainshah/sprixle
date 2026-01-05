import React from "react";

interface HelpCardProps {
  className?: string;
}

const HelpCard: React.FC<HelpCardProps> = ({ className = "" }) => {
  const helpResources = [
    {
      name: "Crisis Text Line: Text HOME to 741741",
    },
    {
      name: "National Sucide Prevention: 988",
    },
  ];

  return (
    <div
      className={`bg-[#FAFAFF] border border-[#D9D9D9] rounded-lg p-4 flex flex-col gap-2 ${className}`}>
      <div className="bg-[#FDF4ED] p-3 border border-[#D9D9D9] rounded-lg">
        <div className="flex items-center space-x-2 mb-3">
          <div className="w-6 h-6  rounded-full flex items-center justify-center">
            <svg
              width="22"
              height="24"
              viewBox="0 0 22 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg">
              <path
                d="M3 12.5L12 3L11.5 9L19.5 9.5L9 20L10.5 13L3 12.5Z"
                stroke="#F36E6D"
                stroke-width="2"
              />
            </svg>
          </div>
          <h3 className="text-[18px] font-semibold text-[#273445]">
            Need immediate help?
          </h3>
        </div>

        <p className="text-xs font-[500] text-[#7D818B] mb-3">
          If you&apos;re having thoughts of self-harm or suicide, please reach
          out for immediate support.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        {helpResources.map((resource, index) => (
          <div
            key={index}
            className="flex items-center rounded-lg font-[400] text-[#273445] p-3 text-[14px] border border-[#D9D9D9] bg-[#FFFFFF]">
            <span className="font-medium ">{resource.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HelpCard;
