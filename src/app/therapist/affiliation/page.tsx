"use client";

import React from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";

const AffiliatePage = () => {
  // Commented out - may be needed in the future
  return (
    <DashboardLayout>
      <div className="mt-[10px] pl-6 md:pl-8 [--rg:32px] lg:[--rg:48px] w-[calc(100%-var(--rg))] overflow-x-hidden">
        <div className="flex flex-col gap-4 md:gap-6 mt-4 sm:mt-6">
          <p className="text-[#626784]">This page is currently unavailable.</p>
        </div>
      </div>
    </DashboardLayout>
  );

  /* Commented out - may be needed in the future
  return (
    <DashboardLayout>
      <div className="mt-[10px] pl-6 md:pl-8 [--rg:32px] lg:[--rg:48px] w-[calc(100%-var(--rg))] overflow-x-hidden">
        <div className="flex flex-col gap-4 md:gap-6 mt-4 sm:mt-6">
          <div className="flex flex-col gap-2">
            <h1 className="font-['Inter'] font-bold text-[24px] sm:text-[26px] lg:text-[28px] xl:text-[30px] text-[#273445]">
              Affiliate Program
            </h1>
            <p className="font-['Inter'] font-medium text-[14px] sm:text-[15px] lg:text-[15.5px] xl:text-[16px] leading-[21.02px] tracking-[-0.05em] text-[#626784]">
              Unlock the full affiliate program to maximize your earning potential
            </p>
          </div>
          <div className="flex flex-col gap-4 lg:gap-6 mt-2 ml-1">
            <div className="grid gap-4 lg:gap-6 grid-cols-[repeat(auto-fit,minmax(16rem,1fr))]">
              <div className="bg-white rounded-xl p-4 sm:p-5 relative w-full border border-[#D9D9D9] min-h-32 shadow-sm blur-sm">
                <div className="absolute top-3 right-3 sm:top-4 sm:right-4 rounded-lg flex items-center justify-center bg-[#E3F2FD] w-[45px] h-[44px] sm:w-[55.8px] sm:h-[54.06px]">
                  <Image 
                    src="/images/svg/affiliation-page icons/card-one-icon.svg" 
                    alt="Card one icon" 
                    width={27.12} 
                    height={27.12}
                    className="w-[22px] h-[22px] sm:w-[27.12px] sm:h-[27.12px]"
                  />
                </div>
                <div className="pl-2 pr-12 sm:pr-2">
                  <h3 className="font-['Inter'] font-semibold text-sm sm:text-base text-[#626784] mb-0">
                    Total Earnings
                  </h3>
                  <p className="font-['Inter'] font-bold text-2xl sm:text-3xl text-[#273445] -mb-1">
                    $3,450
                  </p>
                  <p className="font-['Inter'] font-medium text-xs sm:text-sm text-[#273445] mb-1.5">
                    This month
                  </p>
                  <div className="flex items-center gap-1 mt-1.5">
                    <Image 
                      src="/images/svg/affiliation-page icons/Vector 947.svg" 
                      alt="Trend arrow" 
                      width={14} 
                      height={8}
                      className="w-[12px] h-[7px] sm:w-[14px] sm:h-[8px]"
                    />
                    <span className="font-['Inter'] font-medium text-[12px] sm:text-[13px] xl:text-[13.8px] text-[#40CF87]">
                      +12% from last week
                    </span>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl p-4 sm:p-5 relative w-full border border-[#D9D9D9] min-h-32 shadow-sm blur-sm">
                <div className="absolute top-3 right-3 sm:top-4 sm:right-4 rounded-lg flex items-center justify-center bg-[#E8F5E9] w-[45px] h-[44px] sm:w-[55.8px] sm:h-[54.06px]">
                  <Image 
                    src="/images/svg/affiliation-page icons/card-two-icon.svg" 
                    alt="Card two icon" 
                    width={30.49} 
                    height={28.84}
                    className="w-[24px] h-[23px] sm:w-[30.49px] sm:h-[28.84px]"
                  />
                </div>
                <div className="pl-2 pr-12 sm:pr-2">
                  <h3 className="font-['Inter'] font-semibold text-sm sm:text-base text-[#626784] mb-0">
                    Active Affiliates
                  </h3>
                  <p className="font-['Inter'] font-bold text-2xl sm:text-3xl text-[#29BE66] -mb-1">
                    18
                  </p>
                  <p className="font-['Inter'] font-medium text-xs sm:text-sm text-[#273445] mb-1.5">
                    This month
                  </p>
                  <div className="flex items-center gap-1 mt-1.5">
                    <Image 
                      src="/images/svg/affiliation-page icons/Vector 947.svg" 
                      alt="Trend arrow" 
                      width={14} 
                      height={8}
                      className="w-[12px] h-[7px] sm:w-[14px] sm:h-[8px]"
                    />
                    <span className="font-['Inter'] font-medium text-xs sm:text-sm text-[#40CF87]">
                      +8 from last week
                    </span>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl p-4 sm:p-5 relative w-full border border-[#D9D9D9] min-h-32 shadow-sm blur-sm">
                <div className="absolute top-3 right-3 sm:top-4 sm:right-4 rounded-lg flex items-center justify-center bg-[#F5F5F5] w-[45px] h-[44px] sm:w-[55.8px] sm:h-[54.06px]">
                  <Image 
                    src="/images/svg/affiliation-page icons/card-three-icon.svg" 
                    alt="Card three icon" 
                    width={30} 
                    height={30}
                    className="w-[24px] h-[24px] sm:w-[30px] sm:h-[30px]"
                  />
                </div>
                <div className="pl-2 pr-12 sm:pr-2">
                  <h3 className="font-['Inter'] font-semibold text-sm sm:text-base text-[#626784] mb-0.5">
                    Available Payout
                  </h3>
                  <p className="font-['Inter'] font-bold text-2xl sm:text-3xl text-[#273445] mb-0.5">
                    $240
                  </p>
                  <p className="font-['Inter'] font-medium text-xs sm:text-sm text-[#7591B0] mb-0">
                    3 conversions
                  </p>
                  <div className="flex items-center gap-1">
                    <Image 
                      src="/images/svg/affiliation-page icons/Vector 947.svg" 
                      alt="Trend arrow" 
                      width={14} 
                      height={8}
                      className="w-[12px] h-[7px] sm:w-[14px] sm:h-[8px]"
                    />
                    <span className="font-['Inter'] font-medium text-xs sm:text-sm text-[#40CF87]">
                      +8.3%
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-2xl flex flex-col items-center justify-center p-6 md:p-8 lg:p-10 mb-8 w-full max-w-5xl mx-auto border border-[#D9D9D9]">
              <div className="mb-2 sm:mb-3 mt-3 sm:mt-4 lg:mt-6">
                <Image 
                  src="/images/svg/affiliation-page icons/lock.svg" 
                  alt="Lock icon" 
                  width={88} 
                  height={88}
                  className="w-[60px] h-[60px] sm:w-[70px] sm:h-[70px] lg:w-[80px] lg:h-[80px] xl:w-[88px] xl:h-[88px]"
                />
              </div>
              <h2 className="font-['Inter'] font-bold text-xl sm:text-2xl lg:text-3xl text-[#273445] mb-2 text-center px-4 md:px-6">
                Upgrade to Unlock
              </h2>
              <p className="font-['Inter'] font-medium text-sm sm:text-base text-[#626784] mb-4 sm:mb-5 lg:mb-6 text-center max-w-2xl px-4 md:px-6">
                The Expand plan includes full access to our affiliate program with
              </p>
              <ul className="flex flex-col gap-3 mb-8 sm:mb-10 lg:mb-12 w-full max-w-2xl px-4 sm:px-8 lg:px-0">
                <li className="flex items-start gap-2 sm:gap-3">
                  <Image 
                    src="/images/svg/affiliation-page icons/Check icon.svg" 
                    alt="Check icon" 
                    width={25} 
                    height={25}
                    className="mt-0.5 flex-shrink-0 w-[20px] h-[20px] sm:w-[22px] sm:h-[22px] lg:w-[25px] lg:h-[25px]"
                  />
                  <span className="font-['Inter'] font-normal text-sm sm:text-base lg:text-lg text-[#535862] leading-relaxed">
                    Full insight dashboard with tone graphs & heatmaps
                  </span>
                </li>
                <li className="flex items-start gap-2 sm:gap-3">
                  <Image 
                    src="/images/svg/affiliation-page icons/Check icon.svg" 
                    alt="Check icon" 
                    width={25} 
                    height={25}
                    className="mt-0.5 flex-shrink-0 w-[20px] h-[20px] sm:w-[22px] sm:h-[22px] lg:w-[25px] lg:h-[25px]"
                  />
                  <span className="font-['Inter'] font-normal text-sm sm:text-base lg:text-lg text-[#535862] leading-relaxed">
                    AI suggestions by theoretical orientation (CBT, Narrative, etc.)
                  </span>
                </li>
                <li className="flex items-start gap-2 sm:gap-3">
                  <Image 
                    src="/images/svg/affiliation-page icons/Check icon.svg" 
                    alt="Check icon" 
                    width={25} 
                    height={25}
                    className="mt-0.5 flex-shrink-0 w-[20px] h-[20px] sm:w-[22px] sm:h-[22px] lg:w-[25px] lg:h-[25px]"
                  />
                  <span className="font-['Inter'] font-normal text-sm sm:text-base lg:text-lg text-[#535862] leading-relaxed">
                    Unlimited prompt assignments & goal-tracking.
                  </span>
                </li>
                <li className="flex items-start gap-2 sm:gap-3">
                  <Image 
                    src="/images/svg/affiliation-page icons/Check icon.svg" 
                    alt="Check icon" 
                    width={25} 
                    height={25}
                    className="mt-0.5 flex-shrink-0 w-[20px] h-[20px] sm:w-[22px] sm:h-[22px] lg:w-[25px] lg:h-[25px]"
                  />
                  <span className="font-['Inter'] font-normal text-sm sm:text-base lg:text-lg text-[#535862] leading-relaxed">
                    Export client reports (PDF.CSV)
                  </span>
                </li>
                <li className="flex items-start gap-2 sm:gap-3">
                  <Image 
                    src="/images/svg/affiliation-page icons/Check icon.svg" 
                    alt="Check icon" 
                    width={25} 
                    height={25}
                    className="mt-0.5 flex-shrink-0 w-[20px] h-[20px] sm:w-[22px] sm:h-[22px] lg:w-[25px] lg:h-[25px]"
                  />
                  <span className="font-['Inter'] font-normal text-sm sm:text-base lg:text-lg text-[#535862] leading-relaxed">
                    Secure encrypted messaging
                  </span>
                </li>
                <li className="flex items-start gap-2 sm:gap-3">
                  <Image 
                    src="/images/svg/affiliation-page icons/Check icon.svg" 
                    alt="Check icon" 
                    width={25} 
                    height={25}
                    className="mt-0.5 flex-shrink-0 w-[20px] h-[20px] sm:w-[22px] sm:h-[22px] lg:w-[25px] lg:h-[25px]"
                  />
                  <span className="font-['Inter'] font-normal text-sm sm:text-base lg:text-lg text-[#535862] leading-relaxed">
                    AI Thought Partner Chat
                  </span>
                </li>
                <li className="flex items-start gap-2 sm:gap-3">
                  <Image 
                    src="/images/svg/affiliation-page icons/Check icon.svg" 
                    alt="Check icon" 
                    width={25} 
                    height={25}
                    className="mt-0.5 flex-shrink-0 w-[20px] h-[20px] sm:w-[22px] sm:h-[22px] lg:w-[25px] lg:h-[25px]"
                  />
                  <span className="font-['Inter'] font-normal text-sm sm:text-base lg:text-lg text-[#535862] leading-relaxed">
                    Profile in therapist directory
                  </span>
                </li>
              </ul>
              <button className="inline-flex items-center justify-center gap-2 bg-[#7591B0] text-white font-['Inter'] font-medium text-sm sm:text-base lg:text-lg rounded-lg hover:bg-[#6B8FBF] transition-colors w-full max-w-xs sm:max-w-sm px-4 py-2 sm:py-3 whitespace-nowrap">
                <Image 
                  src="/images/svg/affiliation-page icons/lockButton.svg" 
                  alt="Lock icon" 
                  width={26} 
                  height={26}
                  className="w-[18px] h-[18px] sm:w-[24px] sm:h-[24px] lg:w-[26px] lg:h-[26px] flex-shrink-0"
                />
                <span className="font-['Inter'] font-medium text-[14px] sm:text-[20px] lg:text-[21px] xl:text-[22px] whitespace-nowrap">Upgrade to Expand Plan</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
  */
};

export default AffiliatePage;
