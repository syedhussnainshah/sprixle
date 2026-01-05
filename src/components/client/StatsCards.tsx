import React from "react";

interface BaseStatsCardProps {
  className?: string;
}

interface WeeklyGoalCardProps extends BaseStatsCardProps {
  completed: number;
  target: number;
  percentage: number;
}

interface MoodPatternCardProps extends BaseStatsCardProps {
  pattern: "positive" | "neutral" | "negative";
  description: string;
}

interface TotalEntriesCardProps extends BaseStatsCardProps {
  count: number;
  onExport?: () => void;
}

interface LastEntryCardProps extends BaseStatsCardProps {
  date: string;
  prompt?: string;
  onView?: () => void;
}

export const WeeklyGoalCard: React.FC<WeeklyGoalCardProps> = ({
  completed,
  target,
  percentage,
  className = "",
}) => {
  return (
    <div
      className={`bg-white w-full rounded-lg border border-[#D9D9D9] p-6 transition-all hover:shadow-md ${className}`}>
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-[43px] h-[43px] bg-[#FFFFE6] rounded-lg flex items-center justify-center">
          <svg
            width="21"
            height="21"
            viewBox="0 0 21 21"
            fill="none"
            xmlns="http://www.w3.org/2000/svg">
            <path
              d="M11.0537 4.6758C10.4064 5.31211 9.97536 5.92721 9.85573 6.42099C9.83572 6.50066 9.82491 6.58235 9.82349 6.66448C9.8226 6.7759 9.79977 6.88605 9.75631 6.98864C9.71285 7.09123 9.64961 7.18426 9.5702 7.26241C9.49079 7.34057 9.39676 7.40231 9.29348 7.44413C9.19021 7.48594 9.07971 7.507 8.96829 7.50611C8.85687 7.50522 8.74673 7.48239 8.64413 7.43893C8.54154 7.39547 8.44851 7.33223 8.37036 7.25282C8.29221 7.1734 8.23046 7.07937 8.18865 6.9761C8.14683 6.87282 8.12577 6.76232 8.12666 6.65091C8.12914 6.43927 8.1559 6.22862 8.20641 6.02308C8.41682 5.15176 9.01071 4.30504 9.86506 3.46511C10.3623 2.9788 10.8989 2.53441 11.4694 2.1365C11.6023 2.04675 11.7578 1.99648 11.918 1.9915C12.0783 1.98652 12.2366 2.02704 12.3748 2.10837C12.5129 2.1897 12.6252 2.30851 12.6986 2.45103C12.772 2.59355 12.8036 2.75395 12.7895 2.91365C12.6606 4.39922 13.375 5.86443 15.0463 7.37291C15.9956 8.3221 16.6421 9.53148 16.9041 10.8481C17.1661 12.1647 17.0317 13.5295 16.518 14.7698C16.0043 16.01 15.1344 17.0701 14.0182 17.8159C12.902 18.5618 11.5897 18.9599 10.2473 18.9599C8.90484 18.9599 7.59254 18.5618 6.47636 17.8159C5.36017 17.0701 4.49023 16.01 3.97654 14.7698C3.46285 13.5295 3.32848 12.1647 3.59044 10.8481C3.8524 9.53148 4.49891 8.3221 5.44822 7.37291C5.54603 7.27518 5.66624 7.20285 5.7984 7.16219C5.93055 7.12153 6.07063 7.11379 6.20646 7.13963C6.34229 7.16547 6.46974 7.22412 6.57773 7.31047C6.68571 7.39682 6.77096 7.50825 6.82605 7.63507C7.72621 9.7069 8.94114 10.921 10.4785 11.3562C10.588 11.3844 10.6908 11.4342 10.7809 11.5027C10.8709 11.5711 10.9463 11.6569 11.0027 11.755C11.0591 11.8531 11.0953 11.9614 11.1092 12.0737C11.1231 12.186 11.1144 12.2999 11.0836 12.4087C11.0529 12.5176 11.0006 12.6192 10.93 12.7076C10.8594 12.7959 10.7718 12.8693 10.6724 12.9233C10.573 12.9773 10.4638 13.0109 10.3513 13.0221C10.2387 13.0334 10.125 13.0219 10.0169 12.9886C8.30738 12.505 6.9287 11.3426 5.8877 9.5423C5.24397 10.6072 5.01255 11.8709 5.23718 13.0948C5.4618 14.3186 6.12692 15.4178 7.10684 16.1847C8.08676 16.9515 9.31361 17.3329 10.5556 17.2568C11.7976 17.1806 12.9686 16.6522 13.8475 15.7714C15.8354 13.7835 15.8354 10.5612 13.8789 8.60311C12.4468 7.31267 11.5509 5.94588 11.2208 4.51545L11.0545 4.6758H11.0537Z"
              fill="#FBC33C"
            />
          </svg>
        </div>
        <div>
          <h3 className="text-[16px] font-medium text-[#273445]">This Week</h3>
          <div className="text-[26px] font-bold text-[#273445]">
            {completed}{" "}
            <span className="text-[#626784] text-[14px] font-[500]">days</span>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-3">
        <div className="w-full bg-[#F0F9F4] rounded-full h-2">
          <div
            className="bg-[#7591B0] h-2 rounded-full transition-all duration-300"
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>

      {/* Subtitle */}
      <div className="text-sm font-[500] text-[#626784]">
        {completed}
        {target !== 0 && <>/{target}</>} goal
      </div>
    </div>
  );
};

export const MoodPatternCard: React.FC<MoodPatternCardProps> = ({
  pattern,
  description,
  className = "",
}) => {
  console.log("pAtten", pattern);

  const getTrendIcon = () => {
    if (pattern === "neutral") {
      return (
        <svg
          width="13"
          height="8"
          viewBox="0 0 13 8"
          fill="none"
          xmlns="http://www.w3.org/2000/svg">
          <path
            d="M4.79167 2.91667L5.17468 2.53365L4.79167 2.15063L4.40865 2.53365L4.79167 2.91667ZM7.5 5.625L7.11698 6.00802L7.5 6.39103L7.88302 6.00802L7.5 5.625ZM12.9167 0.75C12.9167 0.450846 12.6742 0.208333 12.375 0.208333H7.5C7.20085 0.208333 6.95833 0.450846 6.95833 0.75C6.95833 1.04915 7.20085 1.29167 7.5 1.29167H11.8333V5.625C11.8333 5.92415 12.0758 6.16667 12.375 6.16667C12.6742 6.16667 12.9167 5.92415 12.9167 5.625V0.75ZM1 6.70833L1.38302 7.09135L5.17468 3.29968L4.79167 2.91667L4.40865 2.53365L0.616984 6.32532L1 6.70833ZM4.79167 2.91667L4.40865 3.29968L7.11698 6.00802L7.5 5.625L7.88302 5.24198L5.17468 2.53365L4.79167 2.91667ZM7.5 5.625L7.88302 6.00802L12.758 1.13302L12.375 0.75L11.992 0.366984L7.11698 5.24198L7.5 5.625Z"
            fill="#40CF87"
          />
        </svg>
      );
    }
    return null;
  };

  return (
    <div
      className={`bg-white w-full rounded-lg border border-[#D9D9D9] p-6 transition-all hover:shadow-md ${className}`}>
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-[43px] h-[43px] bg-[#F5F5D2] rounded-lg flex items-center justify-center">
          <svg
            width="23"
            height="21"
            viewBox="0 0 23 21"
            fill="none"
            xmlns="http://www.w3.org/2000/svg">
            <path
              d="M0 10.2195H4.17943C4.62347 10.2195 5.01432 9.92671 5.13912 9.50056L7.2002 2.46272C7.48521 1.48953 8.87074 1.50966 9.12735 2.49071L13.3683 18.7041C13.6209 19.6698 14.977 19.71 15.2865 18.761L17.8464 10.9095C17.9806 10.498 18.3643 10.2195 18.7972 10.2195H23"
              stroke="#29BE66"
              strokeWidth="2"
            />
          </svg>
        </div>
        <div>
          <h3 className="text-[16px] font-medium text-[#273445]">
            Current Tone
          </h3>
          <div className="text-[26px] font-bold text-[#273445]">
            {pattern.charAt(0).toUpperCase() + pattern.slice(1)}
          </div>
        </div>
      </div>

      {/* Subtitle with trend */}
      <div className="flex items-center gap-2 text-sm font-[500] text-[#626784]">
        {getTrendIcon() && (
          <span className={`inline-flex items-center`}>{getTrendIcon()}</span>
        )}
        <span>{description}</span>
      </div>
    </div>
  );
};

export const TotalEntriesCard: React.FC<TotalEntriesCardProps> = ({
  count,
  onExport,
  className = "",
}) => {
  return (
    <div
      className={`bg-white w-full rounded-lg border border-[#D9D9D9] p-6 transition-all hover:shadow-md ${className}`}>
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-[43px] h-[43px] bg-[#9AFFE1] rounded-lg flex items-center justify-center">
          <svg
            width="21"
            height="12"
            viewBox="0 0 21 12"
            fill="none"
            xmlns="http://www.w3.org/2000/svg">
            <path
              d="M7.33333 4.63636L7.71726 4.25426L7.33333 3.8685L6.9494 4.25426L7.33333 4.63636ZM11.8571 9.18182L11.4732 9.56392L11.8571 9.94969L12.2411 9.56392L11.8571 9.18182ZM20.5417 0.998707C20.541 0.699554 20.2979 0.457621 19.9987 0.458335L15.1237 0.46997C14.8246 0.470684 14.5826 0.713774 14.5833 1.01293C14.5841 1.31208 14.8272 1.55401 15.1263 1.5533L19.4596 1.54296L19.47 5.87628C19.4707 6.17543 19.7138 6.41737 20.0129 6.41665C20.3121 6.41594 20.554 6.17285 20.5533 5.87369L20.5417 0.998707ZM1 11L1.38393 11.3821L7.71726 5.01846L7.33333 4.63636L6.9494 4.25426L0.616071 10.6179L1 11ZM7.33333 4.63636L6.9494 5.01846L11.4732 9.56392L11.8571 9.18182L12.2411 8.79972L7.71726 4.25426L7.33333 4.63636ZM11.8571 9.18182L12.2411 9.56392L20.3839 1.3821L20 1L19.6161 0.617899L11.4732 8.79972L11.8571 9.18182Z"
              fill="#40CF87"
            />
          </svg>
        </div>
        <div>
          <h3 className="text-[16px] font-medium text-[#273445]">
            Total Entries
          </h3>
          <div className="text-[26px] font-bold text-[#273445]">{count}</div>
        </div>
      </div>

      {/* Action Button */}
      {onExport && (
        <div className="mt-4">
          <button
            onClick={onExport}
            className="text-sm text-[#626784] font-medium hover:text-[#273445] transition-colors">
            Export All
          </button>
        </div>
      )}
    </div>
  );
};

export const LastEntryCard: React.FC<LastEntryCardProps> = ({
  date,
  prompt,
  className = "",
}) => {
  // Truncate prompt to fit the card
  const truncatedPrompt =
    prompt && prompt.length > 40 ? prompt.substring(0, 60) + "..." : prompt;

  return (
    <div
      className={`bg-white w-full rounded-lg border border-[#D9D9D9] p-6 transition-all hover:shadow-md ${className}`}>
      {/* Header */}
      <div className="flex items-center gap-3 mb-1">
        <div className="w-[43px] h-[43px] bg-[#E8F4FD] rounded-lg flex items-center justify-center">
          <svg
            width="18"
            height="19"
            viewBox="0 0 18 19"
            fill="none"
            xmlns="http://www.w3.org/2000/svg">
            <path
              d="M9.27706 17.5307C7.7309 17.5307 6.21946 17.0722 4.93388 16.2132C3.64829 15.3542 2.6463 14.1332 2.05461 12.7048C1.46292 11.2763 1.30811 9.70447 1.60975 8.18802C1.91139 6.67157 2.65594 5.27862 3.74924 4.18532C4.84254 3.09202 6.23549 2.34747 7.75194 2.04583C9.26839 1.74419 10.8402 1.899 12.2687 2.49069C13.6972 3.08238 14.9181 4.08437 15.7771 5.36996C16.6361 6.65555 17.0946 8.16698 17.0946 9.71314C17.0923 11.7858 16.2679 13.7728 14.8023 15.2384C13.3368 16.704 11.3497 17.5284 9.27706 17.5307ZM9.27706 2.98644C7.94665 2.98644 6.64611 3.38095 5.5399 4.12009C4.4337 4.85923 3.57152 5.9098 3.0624 7.13894C2.55327 8.36809 2.42006 9.72061 2.67961 11.0255C2.93916 12.3303 3.57982 13.5289 4.52056 14.4696C5.46131 15.4104 6.65989 16.0511 7.96475 16.3106C9.2696 16.5702 10.6221 16.4369 11.8513 15.9278C13.0804 15.4187 14.131 14.5565 14.8701 13.4503C15.6093 12.3441 16.0038 11.0436 16.0038 9.71314C16.0018 7.9297 15.2925 6.21985 14.0314 4.95877C12.7704 3.69768 11.0605 2.98836 9.27706 2.98644Z"
              fill="black"
            />
            <path
              d="M12.9131 11.7138C12.8438 11.714 12.7751 11.7006 12.7109 11.6746L9.07488 10.2201C8.97306 10.1797 8.88582 10.1095 8.82458 10.0187C8.76333 9.92785 8.73094 9.82065 8.73164 9.7111V5.35074C8.73164 5.20609 8.7891 5.06736 8.89139 4.96507C8.99367 4.86279 9.1324 4.80533 9.27705 4.80533C9.4217 4.80533 9.56043 4.86279 9.66271 4.96507C9.76499 5.06736 9.82246 5.20609 9.82246 5.35074V9.34458L13.1153 10.6594C13.2347 10.7053 13.3342 10.7917 13.3963 10.9036C13.4585 11.0154 13.4793 11.1455 13.4552 11.2712C13.4311 11.3968 13.3636 11.51 13.2645 11.5909C13.1654 11.6718 13.041 11.7154 12.9131 11.7138Z"
              fill="black"
            />
          </svg>
        </div>
        <div>
          <h3 className="text-[16px] font-medium text-[#626784]">Last Entry</h3>
          <div className="text-[26px] font-bold text-[#273445]">{date}</div>
        </div>
      </div>

      {/* Prompt Preview */}
      {prompt && (
        <div className="mb-3 md:ps-14">
          <p className="text-sm text-[#626784] leading-relaxed">
            &quot;{truncatedPrompt}&quot;
          </p>
        </div>
      )}

      {!prompt && (
        <div className="text-sm font-[500] text-[#626784]">
          No recent entries
        </div>
      )}
    </div>
  );
};

export const EntryQualityCard: React.FC<{
  className?: string;
  entryQuality?: number;
}> = ({ className = "", entryQuality }) => {
  return (
    <div
      className={`bg-white w-full rounded-lg border border-[#D9D9D9] p-6 transition-all hover:shadow-md ${className}`}>
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-[43px] h-[43px] bg-[#1093D5] rounded-lg flex items-center justify-center">
          <svg
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
            xmlns="http://www.w3.org/2000/svg">
            <path
              d="M4.90283 14.059V9.75745"
              stroke="white"
              stroke-width="1.01242"
            />
            <path
              d="M13.9351 13.6294L13.9351 5.02629"
              stroke="white"
              stroke-width="1.01242"
            />
            <path
              d="M9.6333 13.6292L9.6333 2.44519"
              stroke="white"
              stroke-width="1.01242"
            />
            <path
              d="M0.600098 0.295151V15.4765C0.600098 16.5948 1.50665 17.5013 2.62494 17.5013H17.8063"
              stroke="white"
              stroke-width="1.01242"
            />
          </svg>
        </div>
        <div>
          <h3 className="text-[16px] font-medium text-[#273445]">
            Entry Quality
          </h3>
          <div className="text-[26px] font-bold text-[#273445]">
            {entryQuality}
          </div>
        </div>
      </div>

      {/* Quality Badge */}
      <div className={`px-3 py-1 text-sm font-[500] text-[#7D818B]`}>
        Your reflection are getting more detailed
      </div>
    </div>
  );
};

export const LoadingCard: React.FC<{ className?: string }> = ({
  className = "",
}) => {
  return (
    <div
      className={`bg-white rounded-lg w-full border border-[#D9D9D9] p-6 ${className}`}>
      <div className="animate-pulse">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-[43px] h-[43px] bg-gray-200 rounded-lg" />
          <div>
            <div className="h-4 bg-gray-200 rounded w-24 mb-2" />
            <div className="h-8 bg-gray-200 rounded w-16" />
          </div>
        </div>
        <div className="h-2 bg-gray-200 rounded w-full mb-3" />
        <div className="h-3 bg-gray-200 rounded w-32" />
      </div>
    </div>
  );
};
