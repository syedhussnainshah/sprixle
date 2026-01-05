import { countWords } from "@/utils/helper";
// import ProgressCards from "../ProgressCards";
import { DailyJournalingScreenProps } from "@/types/dashboard";

const DailyJournalingScreen: React.FC<DailyJournalingScreenProps> = ({
  promptText,
  hasRespondedToday,
  existingResponse,
  currentDisplayDate,
  currentWordCount,
  isRecording,
  onStartRecording,
  onStopRecording,
  journalText,
  onJournalTextChange,
  inputsDisabled,
  onProceed,
  isLoading,
  isReflectionComplete,
  showReflectionScreen,
}) => {
  return (
    <div className="mt-8 grid grid-cols-1  gap-8">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 lg:col-span-2">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            Today&apos;s Reflection
          </h2>
        </div>

        <div className="mb-4">
          {/* Show prompt or free writing indicator */}
          {promptText ? (
            <div className="bg-[#F0F5F4] border border-[#D9D9D9] p-[14px] flex gap-3 rounded-lg">
              <div className="w-[18px] h-[18px] flex justify-center items-center ">
                <svg
                  width="14"
                  height="13"
                  viewBox="0 0 14 13"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M5.86426 1.37061C5.97605 0.823453 6.71781 0.787265 6.90918 1.26807L6.93945 1.37158C7.18271 2.56175 7.7709 3.6542 8.62988 4.51318C9.48887 5.37212 10.5813 5.95941 11.7715 6.20264C12.3569 6.3226 12.3569 7.15983 11.7715 7.27979C10.5812 7.52301 9.48892 8.11118 8.62988 8.97021C7.77085 9.82925 7.18268 10.9216 6.93945 12.1118C6.81931 12.6982 5.98367 12.6962 5.86426 12.1128L5.86328 12.1118C5.61996 10.9215 5.03206 9.82923 4.17285 8.97021C3.31369 8.11125 2.22158 7.52286 1.03125 7.27979C0.4458 7.15983 0.4458 6.3226 1.03125 6.20264L1.03027 6.20166C2.22078 5.95868 3.31356 5.37223 4.17285 4.51318C5.03218 3.65404 5.62003 2.56115 5.86328 1.37061H5.86426Z"
                    stroke="#8227FF"
                    strokeWidth="0.829932"
                  />
                  <path
                    d="M12.2109 2.11768C12.2715 2.21217 12.3417 2.30118 12.4219 2.38135C12.5017 2.46118 12.5895 2.53186 12.6836 2.59229C12.5895 2.65274 12.5017 2.72335 12.4219 2.80322C12.342 2.88309 12.2714 2.97085 12.2109 3.06494C12.1505 2.97086 12.0799 2.88309 12 2.80322C11.9199 2.72312 11.8317 2.65187 11.7373 2.59131C11.8315 2.53085 11.9201 2.46125 12 2.38135C12.0802 2.30112 12.1503 2.21225 12.2109 2.11768Z"
                    stroke="#8227FF"
                    strokeWidth="0.829932"
                  />
                </svg>
              </div>
              <div className="flex flex-col gap-2">
                <p className="min-h-[16px] font-[600] text-[13px] text-[#273445]">
                  Your Today&apos;s Reflection Prompt
                </p>
                <p className="text-[#273445] text-[14px] font-[500]">
                  {promptText}
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-[#F0F9FF] text-lg leading-relaxed mb-3 text-[#0369A1] p-[15px] rounded-lg border border-[#7DD3FC]">
              <div className="flex items-center gap-2">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M12 2L13.09 8.26L20 9L13.09 9.74L12 16L10.91 9.74L4 9L10.91 8.26L12 2Z"
                    fill="currentColor"
                  />
                </svg>
                <span className="font-medium">Free Writing Mode</span>
              </div>
              <p className="mt-2 text-sm">
                Express yourself freely without a prompt. Write about anything
                that&apos;s on your mind today.
              </p>
            </div>
          )}

          {hasRespondedToday && existingResponse && (
            <div className="mb-4 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
              <div className="flex items-center gap-2">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M8 15A7 7 0 1 0 8 1a7 7 0 0 0 0 14zM3.646 7.646a.5.5 0 0 1 .708 0L7 10.293l3.646-3.647a.5.5 0 0 1 .708.708l-4 4a.5.5 0 0 1-.708 0l-4-4a.5.5 0 0 1 0-.708z"
                    fill="currentColor"
                  />
                </svg>
                <span>
                  You&apos;ve completed today&apos;s reflection. Come back
                  tomorrow for a new prompt.
                </span>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between text-sm text-gray-500 mt-[19px]">
            <span className="text-[#626784] font-medium text-[13px] flex items-center gap-2  justify-center ">
              <svg
                width="11"
                height="12"
                viewBox="0 0 11 12"
                fill="none"
                xmlns="http://www.w3.org/2000/svg">
                <g clipPath="url(#clip0_917_6507)">
                  <path
                    d="M8.53351 1.75439H1.56208C1.01205 1.75439 0.566162 2.22731 0.566162 2.81067V10.2046C0.566162 10.788 1.01205 11.2609 1.56208 11.2609H8.53351C9.08354 11.2609 9.52943 10.788 9.52943 10.2046V2.81067C9.52943 2.22731 9.08354 1.75439 8.53351 1.75439Z"
                    stroke="#7D818B"
                    strokeWidth="0.580952"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M7.03963 0.698486V2.81104M3.05596 0.698486V2.81104M0.566162 4.92359H9.52943"
                    stroke="#7D818B"
                    strokeWidth="0.580952"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>
                <defs>
                  <clipPath id="clip0_917_6507">
                    <rect
                      width="9.95918"
                      height="11.619"
                      fill="white"
                      transform="translate(0.0681152 0.169922)"
                    />
                  </clipPath>
                </defs>
              </svg>
              <span className="text-[#7D818B] text-[11.82px] font-medium">
                {currentDisplayDate}
              </span>

              {/* {currentTime} */}
            </span>
            <div className="flex items-center gap-4 justify-center">
              <span
                className={`text-[#FFFFFF] p-[10px] rounded-full h-[29px] flex justify-center items-center font-semibold text-[11px] transition-all duration-200 ${
                  currentWordCount === 0
                    ? "bg-gray-400 w-[80px]"
                    : currentWordCount < 10
                    ? "bg-[#7D818B] w-[80px]"
                    : currentWordCount < 100
                    ? "bg-[#7D818B] w-[88px]"
                    : "bg-[#7D818B] w-[96px]"
                }`}>
                {currentWordCount === 0
                  ? "0 words"
                  : `${currentWordCount} word${
                      currentWordCount !== 1 ? "s" : ""
                    }`}
              </span>
              {!hasRespondedToday && (
                <button
                  type="button"
                  onClick={isRecording ? onStopRecording : onStartRecording}
                  className={`px-4 py-2 cursor-pointer rounded-lg flex justify-center items-center h-[29px] gap-2 transition-all duration-200 ${
                    isRecording
                      ? "bg-red-100 text-red-700"
                      : "bg-[#F7F9FD] text-[#7D818B] hover:bg-gray-100"
                  }`}>
                  <svg
                    width="10"
                    height="14"
                    viewBox="0 0 10 14"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M5.13598 9.57282C6.948 9.57282 8.42112 8.09969 8.42112 6.28767V3.52123C8.42112 1.70921 6.948 0.236084 5.13598 0.236084C3.32396 0.236084 1.85083 1.70921 1.85083 3.52123V6.28767C1.85083 8.09969 3.32396 9.57282 5.13598 9.57282ZM2.88825 3.52123C2.88825 2.28325 3.898 1.2735 5.13598 1.2735C6.37396 1.2735 7.38371 2.28325 7.38371 3.52123V6.28767C7.38371 7.52565 6.37396 8.5354 5.13598 8.5354C3.898 8.5354 2.88825 7.52565 2.88825 6.28767V3.52123Z"
                      fill="currentColor"
                    />
                    <path
                      d="M9.40335 8.62528C9.1682 8.46621 8.84314 8.52154 8.68407 8.75668C7.8818 9.91859 6.55391 10.6102 5.14303 10.6102C3.98804 10.6102 2.90221 10.1607 2.08611 9.34455C1.89938 9.15782 1.74031 8.96417 1.60199 8.7636C1.44292 8.52845 1.11786 8.46621 0.882712 8.62528C0.647564 8.78435 0.58532 9.1094 0.74439 9.34455C0.917292 9.60045 1.12478 9.84943 1.35301 10.0777C2.24518 10.9698 3.38634 11.5024 4.62432 11.6199V12.685H3.0682C2.78464 12.685 2.54949 12.9202 2.54949 13.2037C2.54949 13.4873 2.78464 13.7224 3.0682 13.7224H7.21786C7.50142 13.7224 7.73657 13.4873 7.73657 13.2037C7.73657 12.9202 7.50142 12.685 7.21786 12.685H5.66174V11.613C7.21786 11.4609 8.64258 10.6448 9.54167 9.34455C9.70766 9.1094 9.64541 8.78435 9.41026 8.62528H9.40335Z"
                      fill="currentColor"
                    />
                  </svg>
                  <span className="text-[11px] font-medium">
                    {isRecording ? "Stop" : "Voice"}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-[14px] font-[600] text-[#273445]">
            What&apos;s on your mind?
          </h3>
        </div>
        <div className="mb-6">
          {hasRespondedToday ? (
            <div className="w-full min-h-64 p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M8 15A7 7 0 1 0 8 1a7 7 0 0 0 0 14zM3.646 7.646a.5.5 0 0 1 .708 0L7 10.293l3.646-3.647a.5.5 0 0 1 .708.708l-4 4a.5.5 0 0 1-.708 0l-4-4a.5.5 0 0 1 0-.708z"
                      fill="#059669"
                    />
                  </svg>
                  <span className="text-emerald-800 font-medium text-sm">
                    Your Response
                  </span>
                </div>
                <span className="text-emerald-600 text-xs font-medium">
                  {countWords(existingResponse?.prompt || "")} words
                </span>
              </div>
              <div className="text-emerald-900 whitespace-pre-wrap leading-relaxed">
                {existingResponse?.prompt || journalText}
              </div>
              {existingResponse?.summary && (
                <div className="mt-4 p-3 bg-white rounded border border-emerald-100">
                  <div className="text-emerald-800 font-medium text-sm mb-1">
                    AI Insight
                  </div>
                  <div className="text-emerald-700 text-sm">
                    {existingResponse.summary}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <textarea
              value={journalText}
              onChange={onJournalTextChange}
              placeholder={
                promptText
                  ? "Take your time to reflect on the prompt above. Write as much or as little as feels right for you today..."
                  : "What's on your mind today? Let your thoughts flow freely..."
              }
              className="placeholder-[#6B7280] w-full h-64 p-4  border border-[#D9D9D9] rounded-lg resize-none text-[#6B7280] focus:outline-none  mt-3"
              disabled={inputsDisabled}
            />
          )}
        </div>

        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-3">
            <label className="text-[12px] font-medium text-[#6B7280]">
              Your reflections are private and secure
            </label>
          </div>

          <button
            onClick={onProceed}
            disabled={inputsDisabled || !journalText.trim()}
            className="flex items-center cursor-pointer space-x-2 px-6 py-3 font-medium bg-[#7591B0] text-[#FFFFFF] rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
            <span className="flex items-center gap-2">
              <svg
                width="15"
                height="13"
                viewBox="0 0 15 13"
                fill="none"
                xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M6.57202 1.37695C6.68381 0.829801 7.42558 0.793612 7.61694 1.27441L7.64722 1.37793C7.89047 2.5681 8.47867 3.66055 9.33765 4.51953C10.1966 5.37847 11.2891 5.96575 12.4792 6.20898C13.0647 6.32894 13.0647 7.16617 12.4792 7.28613C11.289 7.52936 10.1967 8.11753 9.33765 8.97656C8.47861 9.8356 7.89044 10.9279 7.64722 12.1182C7.52707 12.7045 6.69144 12.7026 6.57202 12.1191L6.57104 12.1182C6.32773 10.9278 5.73982 9.83558 4.88062 8.97656C4.02145 8.1176 2.92934 7.5292 1.73901 7.28613C1.15356 7.16617 1.15356 6.32894 1.73901 6.20898L1.73804 6.20801C2.92854 5.96502 4.02132 5.37858 4.88062 4.51953C5.73995 3.66039 6.32779 2.5675 6.57104 1.37695H6.57202Z"
                  stroke="white"
                  strokeWidth="0.829932"
                />
                <path
                  d="M12.9187 2.12378C12.9793 2.21828 13.0495 2.30728 13.1296 2.38745C13.2095 2.46729 13.2973 2.53796 13.3914 2.59839C13.2973 2.65884 13.2095 2.72946 13.1296 2.80933C13.0498 2.8892 12.9792 2.97695 12.9187 3.07104C12.8583 2.97696 12.7876 2.88919 12.7078 2.80933C12.6276 2.72923 12.5395 2.65797 12.4451 2.59741C12.5392 2.53695 12.6278 2.46735 12.7078 2.38745C12.788 2.30723 12.8581 2.21835 12.9187 2.12378Z"
                  stroke="white"
                  strokeWidth="0.829932"
                />
              </svg>

              {isLoading
                ? "Saving..."
                : hasRespondedToday
                ? "Completed"
                : "Reflect with Sprixle"}
            </span>
          </button>
        </div>

        {/* Companion Chat Button - Only show after reflection is complete */}
        {isReflectionComplete && (
          <div className="mt-6 space-y-4">
            {/* View Full Reflection Button */}
            <div className="text-center">
              <button
                onClick={showReflectionScreen}
                className="px-6 py-3 bg-[#7591B0] text-white font-medium rounded-lg hover:bg-[#6581A0] transition-colors flex items-center gap-2 mx-auto">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M15 3H19C20.1046 3 21 3.89543 21 5V19C21 20.1046 20.1046 21 19 21H5C3.89543 21 3 20.1046 3 19V5C3 3.89543 3.89543 3 5 3H9"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M15 3V7H9V3H15Z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M9 12H15M9 16H12"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                View Full Reflection
              </button>
            </div>
          </div>
        )}
      </div>

      {/* <div className="space-y-6">
        <ProgressCards />
      </div> */}
    </div>
  );
};
export default DailyJournalingScreen;
