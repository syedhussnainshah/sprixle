import React, { useState } from "react";
import { JournalEntry } from "@/hooks/useClientJournalEntries";
import { ToneChart } from "@/components/dashboard/therapist";
import type { ToneDataPoint } from "@/types/dashboard";

interface TabContentProps {
  activeTab: string;
  journalEntries: JournalEntry[];
  entriesLoading: boolean;
  entriesError: string | null;
  activityData: Record<string, number>;
  chartData: ToneDataPoint[];
  feedbackText: string;
  onFeedbackChange: (text: string) => void;
  onSendMessage: () => void;
  sendingFeedback: boolean;
  onEntryClick: (entry: JournalEntry) => void;
  onAddPrivateNote: (entry: JournalEntry, event: React.MouseEvent) => void;
  getToneBadgeColor: (tone: string) => string;
}

export const TabContent: React.FC<TabContentProps> = ({
  activeTab,
  journalEntries,
  entriesLoading,
  entriesError,
  activityData,
  chartData,
  feedbackText,
  onFeedbackChange,
  onSendMessage,
  sendingFeedback,
  onEntryClick,
  onAddPrivateNote,
  getToneBadgeColor,
}) => {
  const renderTabContent = () => {
    switch (activeTab) {
      case "overview":
        return (
          <OverviewTab
            journalEntries={journalEntries}
            entriesLoading={entriesLoading}
            entriesError={entriesError}
            activityData={activityData}
            feedbackText={feedbackText}
            onFeedbackChange={onFeedbackChange}
            onSendMessage={onSendMessage}
            sendingFeedback={sendingFeedback}
            onEntryClick={onEntryClick}
            onAddPrivateNote={onAddPrivateNote}
            getToneBadgeColor={getToneBadgeColor}
          />
        );
      case "timeline":
        return (
          <TimelineTab
            journalEntries={journalEntries}
            getToneBadgeColor={getToneBadgeColor}
          />
        );
      case "insights":
        return <InsightsTab chartData={chartData} />;
      default:
        return null;
    }
  };

  return <div className="mt-[10px]">{renderTabContent()}</div>;
};

// Sub-components
interface OverviewTabProps {
  journalEntries: JournalEntry[];
  entriesLoading: boolean;
  entriesError: string | null;
  activityData: Record<string, number>;
  feedbackText: string;
  onFeedbackChange: (text: string) => void;
  onSendMessage: () => void;
  sendingFeedback: boolean;
  onEntryClick: (entry: JournalEntry) => void;
  onAddPrivateNote: (entry: JournalEntry, event: React.MouseEvent) => void;
  getToneBadgeColor: (tone: string) => string;
}

const OverviewTab: React.FC<OverviewTabProps> = ({
  journalEntries,
  entriesLoading,
  entriesError,
  activityData,
  feedbackText,
  onFeedbackChange,
  onSendMessage,
  sendingFeedback,
  onEntryClick,
  onAddPrivateNote,
  getToneBadgeColor,
}) => (
  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
    {/* Recent Journal Entries */}
    <div className="lg:col-span-2 bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center mb-4">
        <JournalIcon />
        <h3 className="text-[24px] font-[700] text-[#273445]">
          Recent Journal Entries
        </h3>
      </div>
      <JournalEntriesList
        entries={journalEntries}
        loading={entriesLoading}
        error={entriesError}
        onEntryClick={onEntryClick}
        onAddPrivateNote={onAddPrivateNote}
        getToneBadgeColor={getToneBadgeColor}
      />
    </div>

    {/* Sidebar - Send Feedback & Journal Consistency */}
    <div className="flex flex-col justify-start gap-3">
      <SendFeedbackSection
        feedbackText={feedbackText}
        onFeedbackChange={onFeedbackChange}
        onSendMessage={onSendMessage}
        sendingFeedback={sendingFeedback}
      />
      <JournalConsistencySection activityData={activityData} />
    </div>
  </div>
);

interface JournalEntriesListProps {
  entries: JournalEntry[];
  loading: boolean;
  error: string | null;
  onEntryClick: (entry: JournalEntry) => void;
  onAddPrivateNote: (entry: JournalEntry, event: React.MouseEvent) => void;
  getToneBadgeColor: (tone: string) => string;
}

const JournalEntriesList: React.FC<JournalEntriesListProps> = ({
  entries,
  loading,
  error,
  onEntryClick,
  onAddPrivateNote,
  getToneBadgeColor,
}) => {
  if (loading) return <JournalEntriesLoading />;
  if (error) return <JournalEntriesError error={error} />;
  if (entries.length === 0) return <NoEntriesState />;

  return (
    <div className="space-y-4">
      {entries.map((entry) => (
        <JournalEntryCard
          key={entry.id}
          entry={entry}
          onEntryClick={onEntryClick}
          onAddPrivateNote={onAddPrivateNote}
          getToneBadgeColor={getToneBadgeColor}
        />
      ))}
    </div>
  );
};

interface JournalEntryCardProps {
  entry: JournalEntry;
  onEntryClick: (entry: JournalEntry) => void;
  onAddPrivateNote: (entry: JournalEntry, event: React.MouseEvent) => void;
  getToneBadgeColor: (tone: string) => string;
}

const JournalEntryCard: React.FC<JournalEntryCardProps> = ({
  entry,
  onEntryClick,
  onAddPrivateNote,
  getToneBadgeColor,
}) => (
  <div
    className={`${
      entry.isFlagged ? "border-[#FA2F2F]" : "border-[#D9D9D9]"
    } border rounded-lg p-4 cursor-pointer hover:bg-gray-50 transition-colors`}
    onClick={() => onEntryClick(entry)}>
    <div className="flex items-center justify-between mb-2 flex-wrap md:flex-nowrap gap-2">
      <div className="flex gap-2 flex-wrap md:flex-nowrap">
        <span className="text-[12px] font-[500] text-[#0C0E17] border border-[#D9D9D9] py-1 px-2 rounded-full">
          {new Date(entry.date).toLocaleDateString()}
        </span>
        <span
          className={`px-2 py-1 flex justify-center items-center rounded-full text-[#FFFFFF] text-xs font-medium ${getToneBadgeColor(
            entry.tone
          )}`}>
          {entry.tone}
        </span>
      </div>
      <div className="flex items-center space-x-2">
        <span className="text-[12px] font-[500] border border-[#D9D9D9] py-1 px-2 rounded-full text-[#0C0E17]">
          Entry Quality: {entry.quality}/10
        </span>
      </div>
    </div>

    <div className="text-sm text-[#56A3CE] font-[400] italic mb-2">
      {entry.prompt}
    </div>

    <div className="flex items-center justify-between flex-wrap md:flex-nowrap">
      <p className="text-[#626784] mb-3 line-clamp-3 text-[14px] font-[400]">
        {entry.content}
      </p>
    </div>

    <div className="flex justify-end">
      <button
        onClick={(e) => onAddPrivateNote(entry, e)}
        className="relative cursor-pointer flex items-center justify-center text-sm font-[500] text-[#0C0E17] transition-colors gap-2 hover:bg-gray-100 px-2 py-1 rounded-full bg-[#F6E9E9]">
        <PrivateNoteIcon />
        Private Note
        <span className="h-[18px] w-[18px] absolute right-0 top-[-12px] bg-[#FA2F2F] rounded-full p-1 text-white font-[500] text-[8px]">
          {entry?.privateNotesCount}
        </span>
      </button>
    </div>
  </div>
);

const JournalEntriesLoading: React.FC = () => (
  <div className="space-y-4">
    {[1, 2, 3].map((i) => (
      <div
        key={i}
        className="border border-[#D9D9D9] rounded-lg p-4 animate-pulse">
        <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
        <div className="h-3 bg-gray-200 rounded w-full mb-1"></div>
        <div className="h-3 bg-gray-200 rounded w-3/4 mb-2"></div>
        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
      </div>
    ))}
  </div>
);

const JournalEntriesError: React.FC<{ error: string }> = ({ error }) => (
  <div className="text-center py-8">
    <p className="text-red-600 mb-2">Error loading entries: {error}</p>
    <button
      onClick={() => window.location.reload()}
      className="text-blue-600 hover:text-blue-800">
      Retry
    </button>
  </div>
);

const NoEntriesState: React.FC = () => (
  <div className="text-center py-8">
    <p className="text-gray-500">No journal entries found for this client.</p>
  </div>
);

interface SendFeedbackSectionProps {
  feedbackText: string;
  onFeedbackChange: (text: string) => void;
  onSendMessage: () => void;
  sendingFeedback: boolean;
}

const SendFeedbackSection: React.FC<SendFeedbackSectionProps> = ({
  feedbackText,
  onFeedbackChange,
  onSendMessage,
  sendingFeedback,
}) => (
  <div className="space-y-6 border border-[#D9D9D9] rounded-lg p-4 bg-white">
    <div className="flex items-center mb-4 gap-2">
      <MessageIcon />
      <h3 className="text-[24px] font-[700] text-[#273445]">Send Message</h3>
    </div>

    <div className="space-y-4">
      <textarea
        value={feedbackText}
        onChange={(e) => onFeedbackChange(e.target.value)}
        placeholder="Write message.."
        className="w-full h-32 p-3 border border-[#D9D9D9] rounded-lg resize-none bg-[#F9FAFB] focus:border-transparent"
      />

      <div className="flex justify-center items-center gap-2">
        <button
          onClick={onSendMessage}
          disabled={!feedbackText.trim() || sendingFeedback}
          className="flex px-4 py-[11px] gap-2 bg-[#7591B0] text-[#FFFFFF] rounded-lg text-[14px] font-[400] transition-colors w-full justify-center items-center disabled:opacity-50 disabled:cursor-not-allowed">
          <SendIcon />
          {sendingFeedback ? "Sending..." : "Send"}
        </button>
      </div>
    </div>
  </div>
);

interface JournalConsistencySectionProps {
  activityData: Record<string, number>;
}

const JournalConsistencySection: React.FC<JournalConsistencySectionProps> = ({
  activityData,
}) => (
  <div className="space-y-6 border border-[#D9D9D9] rounded-lg p-4 bg-white">
    <h3 className="text-lg font-semibold text-[#273445] mb-4">
      Journal Consistency
    </h3>
    <p className="text-[13px] font-[400] text-[#626784] mb-4 text-center">
      Last 30 Days Journaling Activity
    </p>

    <ActivityCalendar activityData={activityData} />
  </div>
);

interface ActivityCalendarProps {
  activityData: Record<string, number>;
}

const ActivityCalendar: React.FC<ActivityCalendarProps> = ({
  activityData,
}) => {
  const weekDays = ["S", "M", "T", "W", "T", "F", "S"];
  const activityLevels = [
    { level: 0, color: "bg-gray-200" },
    { level: 1, color: "bg-blue-200" },
    { level: 2, color: "bg-blue-400" },
    { level: 3, color: "bg-blue-600" },
    { level: 4, color: "bg-blue-800" },
  ];

  return (
    <div className="bg-gray-50 p-4 rounded-lg">
      <div className="grid grid-cols-7 gap-1 mb-2">
        {weekDays.map((day, index) => (
          <div
            key={`day-${index}`}
            className="text-xs text-gray-500 text-center p-1">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {Object.entries(activityData).map(([date, level]) => (
          <div key={date} className="flex justify-center items-center">
            <div
              className={`w-[23px] h-[23px] rounded-sm ${
                activityLevels.find((al) => al.level === level)?.color ||
                "bg-gray-200"
              }`}
              title={`${date}: ${level} entries`}
            />
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between mt-3 text-xs text-gray-500">
        <span>Less</span>
        <div className="flex items-center space-x-1">
          {activityLevels.map(({ level, color }) => (
            <div key={level} className={`w-2 h-2 rounded-sm ${color}`} />
          ))}
        </div>
        <span>More</span>
      </div>
    </div>
  );
};

interface TimelineTabProps {
  journalEntries: JournalEntry[];
  getToneBadgeColor: (tone: string) => string;
}

const TimelineTab: React.FC<TimelineTabProps> = ({
  journalEntries,
  getToneBadgeColor,
}) => (
  <div className="space-y-6 border border-[#D9D9D9] rounded-lg p-6 bg-white">
    <h3 className="text-[24px] font-[700] text-[#273445]">Entry Timeline</h3>
    <div className="flex flex-col gap-10">
      {journalEntries.map((entry, index) => (
        <TimelineEntry
          key={entry.id}
          entry={entry}
          index={index}
          totalEntries={journalEntries.length}
          getToneBadgeColor={getToneBadgeColor}
        />
      ))}
    </div>
  </div>
);

interface TimelineEntryProps {
  entry: JournalEntry;
  index: number;
  totalEntries: number;
  getToneBadgeColor: (tone: string) => string;
}

const TimelineEntry: React.FC<TimelineEntryProps> = ({
  entry,
  index,
  totalEntries,
  getToneBadgeColor,
}) => {
  const [expanded, setExpanded] = useState(false);

  const words = entry.content.split(" ");
  const isLong = words.length > 100;
  const displayedContent = expanded
    ? entry.content
    : words.slice(0, 100).join(" ");

  return (
    <div className="flex gap-4">
      <div className="flex-shrink-0">
        <div
          className={`w-3 h-3 rounded-full mt-2 ${
            index === 0 ? "bg-[#7591B0]" : "bg-[#7591B0]"
          }`}
        />
        {index < totalEntries - 1 && (
          <div className="w-0.5 h-16 bg-gray-200 ml-1 mt-1" />
        )}
      </div>

      <div className="flex flex-col rounded-lg gap-2">
        {/* Date and Tone */}
        <div className="flex items-center justify-start gap-2 flex-wrap md:flex-nowrap">
          <span className="text-[12px] px-2 rounded-full font-[500] text-[#0C0E17] border border-[#D9D9D9]">
            {new Date(entry.date).toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </span>
          <span
            className={`px-2 py-1 rounded-full text-xs font-medium ${getToneBadgeColor(
              entry.tone
            )}`}>
            {entry.tone}
          </span>
        </div>

        {/* Prompt */}
        <div className="text-[14px] font-[400] text-[#FFFFFF] italic border border-[#D9D9D9] bg-[#7591B0] p-3 rounded-lg">
          Prompt: {entry.prompt}
        </div>

        {/* Content with "See more / See less" */}
        <p className="text-[#626784] text-[14px] font-[400] mb-2">
          {displayedContent}
          {isLong && !expanded && "..."}
          {isLong && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="text-[#0C0E17] bg-[#F6E9E9] text-[14px] font-medium cursor-pointer rounded-full px-2 py-1 w-fit">
              {expanded ? "See less" : "See more"}
            </button>
          )}
        </p>
      </div>
    </div>
  );
};

interface InsightsTabProps {
  chartData: ToneDataPoint[];
}

const InsightsTab: React.FC<InsightsTabProps> = ({ chartData }) => (
  <div className="space-y-6">
    <div className="flex justify-between gap-[25px] min-h-[386px] flex-wrap md:flex-nowrap">
      <div className="bg-white border border-gray-200 rounded-lg p-6 w-full hidden md:flex md:flex-col">
        <h4 className="text-[26px] font-[700] text-[#273445] mb-4">
          Tone Progression
        </h4>
        <div className="space-y-3">
          <ToneChart data={chartData} />
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-6 w-full">
        <h4 className="text-[26px] font-[700] text-[#273445] mb-4">
          Weekly Summary
        </h4>
        <div className="space-y-4">
          <InsightCard
            title="Key Insights"
            content="Explorer123 shows increased self-awareness and is developing healthy reframing techniques. Notable improvement in reflection quality over the past week."
            type="key"
          />
          <InsightCard
            title="Positive Trends"
            content="Consistent journaling pattern and emotional vocabulary expansion."
            type="positive"
          />
        </div>
      </div>
    </div>
  </div>
);

interface InsightCardProps {
  title: string;
  content: string;
  type: "key" | "positive";
}

const InsightCard: React.FC<InsightCardProps> = ({ title, content, type }) => {
  const styles = {
    key: {
      bg: "bg-[#F4F9FC] border border-[#D9D9D9]",
      text: "text-[#1093D5]",
    },
    positive: {
      bg: "bg-[#F6FBF8]",
      text: "text-[#29BE66]",
    },
  };

  return (
    <div className="flex items-start space-x-3">
      <div
        className={`p-[16px] rounded-lg flex flex-col justify-center gap-2 w-full ${styles[type].bg}`}>
        <p className={`text-[16px] font-medium ${styles[type].text}`}>
          {title}
        </p>
        <p className="text-[14px] font-[400] text-[#626784]">{content}</p>
      </div>
    </div>
  );
};

// Icon Components
const JournalIcon: React.FC = () => (
  <svg
    className="w-5 h-5 mr-2 text-gray-600"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
    />
  </svg>
);

const PrivateNoteIcon: React.FC = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 14 14"
    fill="none"
    xmlns="http://www.w3.org/2000/svg">
    <g clipPath="url(#clip0_2014_3748)">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M7.29734 2.18962C6.78564 2.18202 6.27131 2.19487 5.77182 2.228C3.54993 2.3754 1.77294 4.16817 1.62661 6.42787C1.59647 6.89331 1.59647 7.37596 1.62661 7.8414C1.67797 8.63468 2.03261 9.394 2.48194 10.0673C2.48866 10.0774 2.49496 10.0878 2.50082 10.0983C2.89165 10.8045 2.605 11.6098 2.31325 12.1616C2.26553 12.2518 2.22632 12.326 2.19383 12.3908C2.23814 12.3923 2.28804 12.3935 2.34581 12.3949C2.97094 12.4101 3.36731 12.2375 3.68283 12.0054L3.69311 11.9978C3.79465 11.923 3.8866 11.8554 3.96269 11.8062C4.02884 11.7635 4.14954 11.6884 4.29612 11.6704C4.44959 11.6516 4.59854 11.7037 4.67312 11.7298C4.76846 11.7633 4.8896 11.813 5.02967 11.8706L5.04096 11.8753C5.26288 11.9665 5.52852 12.0251 5.77182 12.0413C6.58497 12.0952 7.43652 12.0953 8.25138 12.0413C10.4733 11.8939 12.2502 10.1011 12.3966 7.8414C12.4122 7.60031 12.6203 7.41749 12.8615 7.43307C13.1026 7.4487 13.2854 7.65683 13.2697 7.89793C13.0956 10.5877 10.9774 12.7374 8.3093 12.9144C7.45583 12.9709 6.5656 12.9708 5.7139 12.9144C5.38387 12.8925 5.0246 12.8146 4.70831 12.6846C4.56863 12.6272 4.47394 12.5884 4.4047 12.5631C4.35708 12.5957 4.29379 12.6421 4.20147 12.7101C3.73843 13.0509 3.15397 13.2898 2.32456 13.2697C2.3157 13.2694 2.30681 13.2692 2.29788 13.269C2.13774 13.2652 1.96723 13.2612 1.82822 13.2343C1.66098 13.202 1.45382 13.1213 1.32406 12.9005C1.18266 12.6599 1.23937 12.4165 1.2942 12.2634C1.34592 12.1189 1.43559 11.9494 1.52717 11.7763C1.53135 11.7684 1.53554 11.7605 1.53973 11.7525C1.81232 11.237 1.88806 10.8161 1.7425 10.5356C1.25602 9.80268 0.818287 8.89939 0.753438 7.89793C0.720859 7.39486 0.720859 6.87441 0.753438 6.37134C0.927616 3.6816 3.04577 1.53192 5.7139 1.35492C6.23765 1.32017 6.77566 1.30677 7.31034 1.31472C7.55196 1.31831 7.74487 1.51707 7.74131 1.75867C7.73769 2.00027 7.53895 2.19321 7.29734 2.18962ZM2.10863 12.589L2.10892 12.5875L2.10863 12.589Z"
        fill="#111111"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10.7918 1.604C10.4545 1.604 10.2085 1.86371 10.2085 2.15088V2.69776C10.2275 2.69775 10.2467 2.69775 10.2662 2.69775H11.3175C11.337 2.69775 11.3562 2.69775 11.3752 2.69776V2.15088C11.3752 1.86371 11.1291 1.604 10.7918 1.604ZM12.2502 2.77019V2.15088C12.2502 1.35074 11.5821 0.729004 10.7918 0.729004C10.0015 0.729004 9.3335 1.35074 9.3335 2.15088V2.77019C9.28969 2.78348 9.24611 2.79942 9.20289 2.81862C8.8411 2.97918 8.56285 3.28263 8.41982 3.65269C8.35805 3.81247 8.3343 3.97657 8.32328 4.14962C8.31266 4.31615 8.31266 4.51901 8.31266 4.76211V4.78965C8.31266 5.03275 8.31266 5.2356 8.32328 5.40213C8.3343 5.57519 8.35805 5.73928 8.41982 5.89909C8.56285 6.26915 8.8411 6.5726 9.20289 6.73314C9.36173 6.80366 9.52436 6.83026 9.69096 6.84245C9.8494 6.854 10.0413 6.854 10.2662 6.854H11.3175C11.5423 6.854 11.7343 6.854 11.8927 6.84245C12.0593 6.83026 12.2219 6.80366 12.3808 6.73314C12.7426 6.5726 13.0208 6.26915 13.1638 5.89909C13.2256 5.73928 13.2494 5.57519 13.2604 5.40213C13.271 5.2356 13.271 5.03274 13.271 4.78963V4.76212C13.271 4.51901 13.271 4.31615 13.2604 4.14962C13.2494 3.97657 13.2256 3.81247 13.1638 3.65269C13.0208 3.28263 12.7426 2.97918 12.3808 2.81862C12.3375 2.79942 12.294 2.78348 12.2502 2.77019ZM9.75478 3.58199C9.6366 3.59063 9.58655 3.60564 9.55779 3.6184C9.4193 3.67987 9.30007 3.80225 9.23596 3.9682C9.21998 4.00941 9.20487 4.07322 9.19647 4.20523C9.1879 4.34063 9.18766 4.51548 9.18766 4.77588C9.18766 5.03628 9.1879 5.21113 9.19647 5.34652C9.20487 5.47854 9.21998 5.54234 9.23596 5.58356C9.30007 5.7495 9.4193 5.8719 9.55779 5.93339C9.58655 5.9461 9.6366 5.9611 9.75478 5.96979C9.87745 5.97871 10.0372 5.979 10.2814 5.979H11.3022C11.5465 5.979 11.7062 5.97871 11.8289 5.96979C11.9471 5.9611 11.9971 5.9461 12.0259 5.93339C12.1644 5.8719 12.2836 5.7495 12.3477 5.58356C12.3637 5.54234 12.3788 5.47854 12.3872 5.34652C12.3958 5.21113 12.396 5.03628 12.396 4.77588C12.396 4.51548 12.3958 4.34063 12.3872 4.20523C12.3788 4.07322 12.3637 4.00941 12.3477 3.9682C12.2836 3.80225 12.1644 3.67987 12.0259 3.6184C11.9971 3.60564 11.9471 3.59063 11.8289 3.58199C11.7062 3.57303 11.5465 3.57275 11.3022 3.57275H10.2814C10.0372 3.57275 9.87745 3.57303 9.75478 3.58199ZM4.521 8.74984C4.521 8.99145 4.71687 9.18734 4.9585 9.18734H9.04183C9.28345 9.18734 9.47933 8.99145 9.47933 8.74984C9.47933 8.50822 9.28345 8.31234 9.04183 8.31234H4.9585C4.71687 8.31234 4.521 8.50822 4.521 8.74984ZM4.521 5.83317C4.521 6.07479 4.71687 6.27067 4.9585 6.27067H7.00016C7.24178 6.27067 7.43766 6.07479 7.43766 5.83317C7.43766 5.59155 7.24178 5.39567 7.00016 5.39567H4.9585C4.71687 5.39567 4.521 5.59155 4.521 5.83317Z"
        fill="#111111"
      />
    </g>
    <defs>
      <clipPath id="clip0_2014_3748">
        <rect width="14" height="14" fill="white" />
      </clipPath>
    </defs>
  </svg>
);

const MessageIcon: React.FC = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg">
    <path
      d="M1 3V14L3.9502 11.6178C4.30596 11.3306 4.7494 11.1739 5.20665 11.1739H13C14.1046 11.1739 15 10.2785 15 9.17391V3C15 1.89543 14.1046 1 13 1H3C1.89543 1 1 1.89543 1 3Z"
      stroke="#0C0E17"
    />
  </svg>
);

const SendIcon: React.FC = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg">
    <g clipPath="url(#clip0_720_4246)">
      <path
        d="M9.90007 15.44C9.69493 15.4388 9.49388 15.3824 9.31796 15.2769C9.14205 15.1713 8.99772 15.0204 8.90007 14.84L6.15007 9.91C6.13636 9.88328 6.11562 9.8608 6.09008 9.845L1.16007 7.11C0.964599 7.00028 0.805103 6.83627 0.700879 6.6378C0.596654 6.43934 0.552165 6.21493 0.572794 5.99172C0.593423 5.7685 0.678285 5.55605 0.817117 5.38005C0.955948 5.20405 1.1428 5.07204 1.35507 5L13.6301 0.900003C13.8349 0.830891 14.0549 0.820379 14.2654 0.869652C14.4759 0.918925 14.6684 1.02602 14.8212 1.17887C14.9741 1.33171 15.0812 1.52422 15.1304 1.73469C15.1797 1.94515 15.1692 2.16519 15.1001 2.37L11.0001 14.645C10.9298 14.8606 10.7974 15.0506 10.6195 15.1912C10.4416 15.3318 10.2261 15.4166 10.0001 15.435L9.90007 15.44ZM13.9451 1.845L1.67507 5.94C1.64451 5.94893 1.6173 5.96677 1.59693 5.99125C1.57657 6.01572 1.56396 6.04572 1.56074 6.0774C1.55752 6.10908 1.56383 6.141 1.57885 6.16908C1.59387 6.19715 1.61693 6.22011 1.64507 6.235L6.57508 8.975C6.76426 9.0799 6.92017 9.23582 7.02508 9.425L9.76508 14.355C9.77917 14.3833 9.80157 14.4066 9.82927 14.4218C9.85697 14.437 9.88866 14.4433 9.92008 14.44C9.95189 14.4383 9.9824 14.4268 10.0074 14.4071C10.0325 14.3874 10.0509 14.3605 10.0601 14.33L14.1551 2.05C14.1652 2.02159 14.1668 1.99085 14.1597 1.96154C14.1526 1.93223 14.1371 1.90563 14.1151 1.885C14.0941 1.86353 14.0675 1.84839 14.0383 1.84131C14.0091 1.83424 13.9786 1.83552 13.9501 1.845H13.9451Z"
        fill="white"
      />
      <path
        d="M14.1118 1.17949L6.125 9.16626L6.83211 9.87337L14.8189 1.88659L14.1118 1.17949Z"
        fill="white"
      />
    </g>
    <defs>
      <clipPath id="clip0_720_4246">
        <rect width="16" height="16" fill="white" />
      </clipPath>
    </defs>
  </svg>
);

export default TabContent;
