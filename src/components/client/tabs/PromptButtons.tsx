"use client";

import Image from "next/image";
import React from "react";
import UserReflectionJourney from "./UserReflectionJourney";

interface PromptButtonsProps {
  todayPrompt: string;
  onSelect: (action: "accept" | "swap" | "skip" | "blank") => void;
  loading?: boolean;
}

const PromptButtons: React.FC<PromptButtonsProps> = ({
  todayPrompt,
  onSelect,
  loading = false,
}) => {
  return (
    <div className="flex flex-col items-start justify-start min-h-[400px] space-y-6">
      <div className=" w-full flex flex-wrap md:flex-nowrap gap-4">
        <div className="bg-white relative rounded-lg shadow-sm p-6  w-full md:w-[70%]">
          {loading && (
            <div className="absolute w-full h-full bg-white left-0 top-0 z-10 opacity-50">
              <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
              </div>
            </div>
          )}
          <div className="flex items-center justify-center  gap-3 mb-[15px]">
            <Image
              src="/images/modified_logo.svg"
              alt="Sprixle Logo"
              width={28}
              height={28}
            />
            <h2 className="text-xl font-bold  text-center text-[#273445] ">
              Today&apos;s Prompt
            </h2>
          </div>
          <div className="mb-6 p-4 rounded-lg ">
            <p className="text-lg leading-relaxed text-center text-[#7D818B]">
              {todayPrompt}
            </p>
          </div>

          <div className="relative grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              className="border border-[#7591B0] cursor-pointer min-h-[40px] text-[#273445] rounded-lg font-medium hover:bg-[#6581A0] hover:text-[#FFFFFF] transition-colors disabled:opacity-50 flex justify-center items-center gap-3"
              onClick={() => onSelect("accept")}
              disabled={loading}>
              <span className="text-lg">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 20 20"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg">
                  <g clip-path="url(#clip0_1056_3877)">
                    <path
                      d="M19.1031 9.68744L16.875 7.12181L16.25 4.12806C16.2309 4.03913 16.1866 3.95761 16.1223 3.89329C16.058 3.82898 15.9764 3.78463 15.8875 3.76556L12.8938 3.14056L10.3125 0.896814C10.226 0.821206 10.1149 0.779541 10 0.779541C9.88508 0.779541 9.77405 0.821206 9.6875 0.896814L7.12188 3.12494L4.12813 3.74994C4.03952 3.76971 3.95838 3.8143 3.89418 3.8785C3.82999 3.94269 3.7854 4.02383 3.76563 4.11244L3.14062 7.10619L0.896875 9.68744C0.821267 9.77399 0.779602 9.88501 0.779602 9.99994C0.779602 10.1149 0.821267 10.2259 0.896875 10.3124L3.125 12.8781L3.75 15.8718C3.76818 15.9653 3.81388 16.0513 3.88126 16.1187C3.94863 16.1861 4.0346 16.2318 4.12813 16.2499L7.12188 16.8749L9.6875 19.1031C9.77375 19.1793 9.88489 19.2214 10 19.2214C10.1151 19.2214 10.2263 19.1793 10.3125 19.1031L12.8781 16.8749L15.8719 16.2499C15.9654 16.2318 16.0514 16.1861 16.1187 16.1187C16.1861 16.0513 16.2318 15.9653 16.25 15.8718L16.875 12.8781L19.1031 10.3124C19.1787 10.2259 19.2204 10.1149 19.2204 9.99994C19.2204 9.88501 19.1787 9.77399 19.1031 9.68744ZM16.075 12.3531C16.0224 12.4123 15.9868 12.4846 15.9719 12.5624L15.3781 15.3749L12.5656 15.9687C12.4878 15.9836 12.4155 16.0192 12.3563 16.0718L10 18.1249L7.64375 16.0718C7.5845 16.0192 7.51217 15.9836 7.43438 15.9687L4.62188 15.3749L4.02813 12.5624C4.0132 12.4846 3.97757 12.4123 3.925 12.3531L1.875 9.99994L3.92813 7.64369C3.9807 7.58443 4.01632 7.51211 4.03125 7.43431L4.625 4.62181L7.4375 4.02806C7.51529 4.01313 7.58762 3.97751 7.64688 3.92494L10 1.87494L12.3563 3.92806C12.4155 3.98063 12.4878 4.01626 12.5656 4.03119L15.3781 4.62494L15.9719 7.43744C15.9868 7.51523 16.0224 7.58756 16.075 7.64681L18.125 9.99994L16.075 12.3531Z"
                      fill="#273445"
                    />
                    <path
                      d="M13.125 7.27495L8.67812 11.7312L6.87499 9.91557C6.78613 9.83277 6.6686 9.7877 6.54717 9.78984C6.42573 9.79198 6.30986 9.84118 6.22398 9.92706C6.1381 10.0129 6.0889 10.1288 6.08676 10.2502C6.08462 10.3717 6.12969 10.4892 6.21249 10.5781L8.35937 12.725C8.44819 12.8122 8.5677 12.861 8.69218 12.861C8.81666 12.861 8.93617 12.8122 9.02499 12.725L13.8 7.93745C13.8878 7.84794 13.9365 7.72719 13.9354 7.60178C13.9342 7.47636 13.8833 7.35655 13.7937 7.2687C13.7042 7.18085 13.5835 7.13215 13.4581 7.13332C13.3327 7.13449 13.2128 7.18544 13.125 7.27495Z"
                      fill="#273445"
                    />
                  </g>
                  <defs>
                    <clipPath id="clip0_1056_3877">
                      <rect width="20" height="20" fill="white" />
                    </clipPath>
                  </defs>
                </svg>
              </span>
              <span>Accept</span>
            </button>
            <button
              className="border border-[#7591B0] cursor-pointer min-h-[40px] text-[#273445] rounded-lg font-medium hover:bg-[#6581A0] hover:text-[#FFFFFF] transition-colors disabled:opacity-50 flex justify-center items-center gap-3"
              onClick={() => onSelect("swap")}
              disabled={loading}>
              <span className="text-lg">
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 22 22"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg">
                  <g clip-path="url(#clip0_917_5975)">
                    <path
                      d="M4.32439 5.98801C4.25996 5.9241 4.20881 5.84806 4.17391 5.76428C4.139 5.6805 4.12103 5.59064 4.12103 5.49988C4.12103 5.40913 4.139 5.31927 4.17391 5.23549C4.20881 5.15171 4.25996 5.07567 4.32439 5.01176L7.07439 2.26176C7.1385 2.19766 7.21459 2.14681 7.29835 2.11212C7.3821 2.07743 7.47187 2.05957 7.56252 2.05957C7.65317 2.05957 7.74294 2.07743 7.82669 2.11212C7.91044 2.14681 7.98654 2.19766 8.05064 2.26176C8.11475 2.32586 8.16559 2.40196 8.20029 2.48571C8.23498 2.56946 8.25283 2.65923 8.25283 2.74988C8.25283 2.84054 8.23498 2.9303 8.20029 3.01405C8.16559 3.09781 8.11475 3.17391 8.05064 3.23801L6.46939 4.81238H13.0625C14.3389 4.81238 15.563 5.31941 16.4655 6.22193C17.368 7.12445 17.875 8.34853 17.875 9.62488C17.875 9.80722 17.8026 9.98209 17.6737 10.111C17.5447 10.24 17.3699 10.3124 17.1875 10.3124C17.0052 10.3124 16.8303 10.24 16.7014 10.111C16.5725 9.98209 16.5 9.80722 16.5 9.62488C16.5 9.17346 16.4111 8.72647 16.2384 8.30941C16.0656 7.89235 15.8124 7.51341 15.4932 7.1942C15.174 6.875 14.7951 6.6218 14.378 6.44905C13.9609 6.2763 13.5139 6.18738 13.0625 6.18738H6.46939L8.05064 7.76176C8.11508 7.82567 8.16623 7.90171 8.20113 7.98549C8.23604 8.06926 8.25401 8.15912 8.25401 8.24988C8.25401 8.34064 8.23604 8.4305 8.20113 8.51428C8.16623 8.59806 8.11508 8.6741 8.05064 8.73801C7.98673 8.80245 7.91069 8.85359 7.82692 8.8885C7.74314 8.9234 7.65328 8.94137 7.56252 8.94137C7.47176 8.94137 7.3819 8.9234 7.29812 8.8885C7.21434 8.85359 7.13831 8.80245 7.07439 8.73801L4.32439 5.98801ZM14.9256 13.2618C14.7962 13.1323 14.6206 13.0596 14.4375 13.0596C14.2544 13.0596 14.0789 13.1323 13.9494 13.2618C13.8199 13.3912 13.7472 13.5668 13.7472 13.7499C13.7472 13.933 13.8199 14.1085 13.9494 14.238L15.5306 15.8124H8.93752C8.02584 15.8124 7.1515 15.4502 6.50684 14.8056C5.86218 14.1609 5.50002 13.2866 5.50002 12.3749C5.50002 12.1925 5.42759 12.0177 5.29865 11.8887C5.16972 11.7598 4.99486 11.6874 4.81252 11.6874C4.63018 11.6874 4.45531 11.7598 4.32638 11.8887C4.19745 12.0177 4.12502 12.1925 4.12502 12.3749C4.12502 13.6512 4.63205 14.8753 5.53457 15.7778C6.43709 16.6804 7.66116 17.1874 8.93752 17.1874H15.5306L13.9494 18.7618C13.885 18.8257 13.8338 18.9017 13.7989 18.9855C13.764 19.0693 13.746 19.1591 13.746 19.2499C13.746 19.3406 13.764 19.4305 13.7989 19.5143C13.8338 19.5981 13.885 19.6741 13.9494 19.738C14.0133 19.8024 14.0893 19.8536 14.1731 19.8885C14.2569 19.9234 14.3468 19.9414 14.4375 19.9414C14.5283 19.9414 14.6181 19.9234 14.7019 19.8885C14.7857 19.8536 14.8617 19.8024 14.9256 19.738L17.6756 16.988C17.7401 16.9241 17.7912 16.8481 17.8261 16.7643C17.861 16.6805 17.879 16.5906 17.879 16.4999C17.879 16.4091 17.861 16.3193 17.8261 16.2355C17.7912 16.1517 17.7401 16.0757 17.6756 16.0118L14.9256 13.2618Z"
                      fill="#273445"
                    />
                  </g>
                  <defs>
                    <clipPath id="clip0_917_5975">
                      <rect width="22" height="22" fill="white" />
                    </clipPath>
                  </defs>
                </svg>
              </span>
              <span>Swap</span>
            </button>
            <button
              className="border border-[#7591B0] cursor-pointer min-h-[40px] text-[#273445] rounded-lg font-medium hover:bg-[#6581A0] hover:text-[#FFFFFF] transition-colors disabled:opacity-50 flex justify-center items-center gap-3"
              onClick={() => onSelect("skip")}
              disabled={loading}>
              <span className="text-lg">
                <svg
                  width="12"
                  height="18"
                  viewBox="0 0 12 18"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M1.54679 2.6009C1.43879 2.5145 1.29119 2.4965 1.16519 2.5559C1.03919 2.6153 0.959991 2.7413 0.959991 2.8799V15.1199C0.959991 15.2585 1.03919 15.3845 1.16519 15.4439C1.21379 15.4691 1.26779 15.4799 1.31999 15.4799C1.40099 15.4799 1.48199 15.4529 1.54679 15.3989L9.10679 9.2789C9.14843 9.24529 9.18201 9.20279 9.20508 9.15452C9.22816 9.10624 9.24013 9.05341 9.24013 8.9999C9.24013 8.9464 9.22816 8.89357 9.20508 8.84529C9.18201 8.79701 9.14843 8.75451 9.10679 8.7209L1.54679 2.6009ZM1.67999 14.3657V3.6341L8.30759 8.9999L1.67999 14.3657ZM11.04 1.2599V16.7399C11.04 16.9379 10.878 17.0999 10.68 17.0999C10.482 17.0999 10.32 16.9379 10.32 16.7399V1.2599C10.32 1.0619 10.482 0.899902 10.68 0.899902C10.878 0.899902 11.04 1.0619 11.04 1.2599Z"
                    fill="#273445"
                  />
                </svg>
              </span>
              <span>Skip</span>
            </button>
            <button
              className="border border-[#7591B0] cursor-pointer min-h-[40px] text-[#273445] rounded-lg font-medium hover:bg-[#6581A0] hover:text-[#FFFFFF] transition-colors disabled:opacity-50 flex justify-center items-center gap-3"
              onClick={() => onSelect("blank")}
              disabled={loading}>
              <span className="text-lg">
                <svg
                  width="15"
                  height="14"
                  viewBox="0 0 15 14"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M10.2987 1.03967C10.9333 0.40507 11.9622 0.40507 12.5968 1.03967L13.154 1.59685C13.7886 2.23145 13.7886 3.26034 13.154 3.89494L9.1363 7.91261L4.35663 12.6923C4.28275 12.7662 4.18326 12.8087 4.07882 12.8112L1.95649 12.8605C1.60892 12.8686 1.32503 12.5847 1.33312 12.2371L1.38247 10.1148C1.38489 10.0104 1.42747 9.91087 1.50134 9.837L6.28104 5.05732L10.2987 1.03967Z"
                    stroke="#273445"
                    stroke-width="1.08333"
                  />
                  <path
                    d="M8.93235 2.67798L11.6517 5.39729M13.5 12.6875H8.01562"
                    stroke="#273445"
                    stroke-width="1.08333"
                    stroke-linecap="round"
                  />
                </svg>
              </span>
              <span>Blank Entry</span>
            </button>
          </div>

          <div className="italic text-[14px] font-[300] text-center  text-[#7D818B] mt-[16px]">
            <p>
              No prompt today, you can just let it out. This space is yours.
            </p>
          </div>
        </div>
        <div className="w-full md:w-[30%] bg-white py-[31px] px-[27px] border border-[#D9D9D9] rounded-xl">
          <h1 className="text-[#273445] text-[16px] font-[600]">
            Today’s Nudge
          </h1>
          <p className="text-[#7D818B] text-[12px] font-[400]">
            Gentle reminder for your wellness
          </p>
          <p className="text-[#273445] text-[12px] font-[400] mt-[17px]">
            You&apos;ve been maintaining a great streak! Take a moment to
            reflect on how you&apos;re feeling right now.
          </p>
          <div className="bg-[#F7F9FC] rounded-lg p-[9px] mt-[14px]">
            <h3 className="text-[#7D818B] text-[12px] font-[400]">
              Reflection prompt:
            </h3>
            <p className="text-[#273445] text-[12px] font-[400] ">
              What&apos;s one thing you&apos;re grateful for today?
            </p>
          </div>
          <div className="flex items-start mt-[20px] gap-2">
            <span></span>
            <p className="text-[#7D818B] text-[12px] font-[400]">
              💡Remember: Your privacy is our priority. Nothing is shared unless
              you explicitly choose to.
            </p>
          </div>
        </div>
      </div>

      <UserReflectionJourney
        limit={4}
        showPrompts={true}
        showMoodTracking={true}
        showWordCount={true}
        allowDownload={true}
        allowEdit={false}
        className=""
        onEntryClick={(entry) => console.log("Clicked entry:", entry)}
        onEdit={(entry) => console.log("Edit entry:", entry)}
      />
    </div>
  );
};

export default PromptButtons;
