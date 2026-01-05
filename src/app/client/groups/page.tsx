"use client";
import React, { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";

// Types
interface Group {
  id: string;
  name: string;
  description: string;
  memberCount: number;
  joinedDate: string;
  facilitator: string;
  lastActivity: string;
  newCount?: number;
  isPrivate?: boolean;
  bgColor?: string;
}

interface Activity {
  id: string;
  groupName: string;
  groupColor: string;
  author: string;
  timeAgo: string;
  content: string;
  reactions: number;
  comments: number;
}

interface DiscoverGroup {
  id: string;
  name: string;
  description: string;
  tags: string[];
  memberCount: number;
  facilitator: string;
  bgColor: string;
}

const ClientGroupsPage: React.FC = () => {
  const [showFilters, setShowFilters] = useState(false);

  // Mock data
  const myGroups: Group[] = [
    {
      id: "1",
      name: "Morning Reflections",
      description: "Start your day with mindful thoughts",
      memberCount: 24,
      joinedDate: "2 weeks ago",
      facilitator: "Dr. Sarah Kim",
      lastActivity: "New prompt posted 2 hours ago",
      newCount: 3,
      bgColor: "bg-[#F7F9FC] border-[#D9D9D9]",
    },
    {
      id: "2",
      name: "Anxiety Support Circle",
      description: "Start your day with mindful thoughts",
      memberCount: 24,
      joinedDate: "2 weeks ago",
      facilitator: "Dr. Sarah Kim",
      lastActivity: "Last active yesterday",
      isPrivate: true,
      bgColor: "bg-[#E9FBF0] border-[#D9D9D9]",
    },
  ];

  const recentActivity: Activity[] = [
    {
      id: "1",
      groupName: "Morning Reflections",
      groupColor: "bg-[#6E9CD0] text-[#FFFFFF]",
      author: "Alex M.",
      timeAgo: "3 hours ago",
      content:
        "Today I'm reflecting on how small moments of joy can shift my entire perspective...",
      reactions: 5,
      comments: 2,
    },
    {
      id: "2",
      groupName: "Anxiety Support Circle",
      groupColor: "bg-[#EC866C] text-[#FFFFFF]",
      author: "Jordan K.",
      timeAgo: "1 day ago",
      content:
        "Sharing a breathing technique that really helped me during a difficult moment yesterday.",
      reactions: 8,
      comments: 4,
    },
  ];

  const discoverGroups: DiscoverGroup[] = [
    {
      id: "1",
      name: "Gratitude Warriors",
      description: "Daily gratitude practice and sharing",
      tags: ["#gratitude", "#positivity", "#mindful"],
      memberCount: 24,
      facilitator: "Lisa James Wilson",
      bgColor: "bg-[#F7F9FC] border-[#D9D9D9]",
    },
    {
      id: "2",
      name: "Creative Expression",
      description: "Explore emotions through art and writing",
      tags: ["#art", "#creativity", "#expression"],
      memberCount: 18,
      facilitator: "Lisa Chen Art Therapist",
      bgColor: "bg-[#E9FBF0] border-[#D9D9D9]",
    },
  ];

  const handleExport = () => {
    console.log("Export groups data");
  };

  const handleJoinGroup = (groupId: string) => {
    console.log("Join group:", groupId);
  };

  const handleViewGroup = (groupId: string) => {
    console.log("View group:", groupId);
  };

  const handleReply = (activityId: string) => {
    console.log("Reply to activity:", activityId);
  };

  return (
    <DashboardLayout>
      <div className="p-6 w-full bg-gray-50 min-h-screen px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h1 className="text-[20px] font-[700] text-[#273445]">Groups</h1>
              <p className="text-[#7D818B] font-[500] text-sm">
                Groups you&#39;re currently participating in
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center text-[#273445] font-[500] text-[14px] gap-2 px-4 py-2 border border-[#D9D9D9] rounded-lg hover:bg-gray-50 transition-colors bg-[#F9FAFB]">
                <svg
                  width="16"
                  height="12"
                  viewBox="0 0 16 12"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M7.00007 6.5C6.90385 8.16667 6.76913 11.4 7.00007 11H10V6.5L14.5 1H2L7.00007 6.5Z"
                    stroke="black"
                  />
                </svg>
                Filter
              </button>
              <button
                onClick={handleExport}
                className="flex items-center text-[#273445] font-[500] text-[14px] gap-2 px-4 py-2 border border-[#D9D9D9] rounded-lg hover:bg-gray-50 transition-colors bg-[#F9FAFB]">
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 13 13"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M11.6761 12.8017H1.32369C0.997384 12.8014 0.684524 12.6716 0.453757 12.4409C0.22299 12.2102 0.0931668 11.8974 0.0927734 11.5711V8.32557C0.0927734 8.20243 0.141689 8.08434 0.22876 7.99727C0.31583 7.9102 0.433923 7.86128 0.557059 7.86128C0.680195 7.86128 0.798288 7.9102 0.885359 7.99727C0.972429 8.08434 1.02134 8.20243 1.02134 8.32557V11.5711C1.02154 11.6512 1.05347 11.728 1.11014 11.7846C1.16681 11.8411 1.2436 11.873 1.32369 11.8731H11.6761C11.7562 11.873 11.833 11.8411 11.8897 11.7846C11.9464 11.728 11.9783 11.6512 11.9785 11.5711V8.32557C11.9785 8.20243 12.0274 8.08434 12.1145 7.99727C12.2015 7.9102 12.3196 7.86128 12.4428 7.86128C12.5659 7.86128 12.684 7.9102 12.7711 7.99727C12.8581 8.08434 12.9071 8.20243 12.9071 8.32557V11.5711C12.9067 11.8974 12.7768 12.2102 12.5461 12.4409C12.3153 12.6716 12.0024 12.8014 11.6761 12.8017Z"
                    fill="black"
                  />
                  <path
                    d="M6.14645 9.35355C6.34171 9.54882 6.65829 9.54882 6.85355 9.35355L10.0355 6.17157C10.2308 5.97631 10.2308 5.65973 10.0355 5.46447C9.84027 5.2692 9.52369 5.2692 9.32843 5.46447L6.5 8.29289L3.67157 5.46447C3.47631 5.2692 3.15973 5.2692 2.96447 5.46447C2.7692 5.65973 2.7692 5.97631 2.96447 6.17157L6.14645 9.35355ZM6.5 0H6V9H6.5H7V0H6.5Z"
                    fill="black"
                  />
                </svg>
                Export
              </button>
            </div>
          </div>
        </div>

        {/* My Groups Section */}
        <div className="bg-white rounded-xl shadow-sm border border-[#D9D9D9] p-6 mb-8">
          <div className="flex items-center gap-2 mb-2">
            <svg
              width="18"
              height="15"
              viewBox="0 0 18 15"
              fill="none"
              xmlns="http://www.w3.org/2000/svg">
              <g clip-path="url(#clip0_1335_882)">
                <path
                  d="M12.75 14.25V12.75C12.75 11.9544 12.4339 11.1913 11.8713 10.6287C11.3087 10.0661 10.5457 9.75 9.75 9.75H3.75C2.95435 9.75 2.19129 10.0661 1.62868 10.6287C1.06607 11.1913 0.75 11.9544 0.75 12.75L0.75 14.25"
                  stroke="#273445"
                  stroke-width="1.4"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
                <path
                  d="M6.75 6.75C8.40685 6.75 9.75 5.40685 9.75 3.75C9.75 2.09315 8.40685 0.75 6.75 0.75C5.09315 0.75 3.75 2.09315 3.75 3.75C3.75 5.40685 5.09315 6.75 6.75 6.75Z"
                  stroke="#273445"
                  stroke-width="1.4"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
                <path
                  d="M17.25 14.25V12.75C17.2495 12.0853 17.0283 11.4396 16.621 10.9142C16.2138 10.3889 15.6436 10.0137 15 9.8475M12 0.847504C12.6453 1.01273 13.2173 1.38803 13.6257 1.91424C14.0342 2.44044 14.2559 3.08763 14.2559 3.75375C14.2559 4.41988 14.0342 5.06706 13.6257 5.59327C13.2173 6.11948 12.6453 6.49478 12 6.66"
                  stroke="#273445"
                  stroke-width="1.4"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </g>
              <defs>
                <clipPath id="clip0_1335_882">
                  <rect width="18" height="15" fill="white" />
                </clipPath>
              </defs>
            </svg>

            <h2 className="text-[20px] font-[700] text-[#273445]">My Groups</h2>
          </div>
          <p className="text-sm text-[#7D818B]">
            Groups you&#39;re currently participating in
          </p>

          <div className="space-y-4 mt-[19px]">
            {myGroups.map((group) => (
              <div
                key={group.id}
                className={`${group.bgColor} rounded-xl p-4 border transition-all hover:shadow-md`}>
                <div className="flex items-start justify-between flex-wrap flex-col-reverse md:flex-row">
                  <div className="flex-1 ">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-[#273445] text-[14px]">
                        {group.name}
                      </h3>

                      {group.isPrivate && (
                        <span>
                          <svg
                            width="26"
                            height="26"
                            viewBox="0 0 26 26"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg">
                            <path
                              d="M15.3446 11.4655H9.65494C9.51776 11.4655 9.38619 11.411 9.28919 11.314C9.19219 11.217 9.1377 11.0854 9.1377 10.9483V9.13792C9.1377 7.28412 10.646 5.77585 12.4998 5.77585C14.3536 5.77585 15.8618 7.28412 15.8618 9.13792V10.9483C15.8618 11.0854 15.8073 11.217 15.7103 11.314C15.6133 11.411 15.4818 11.4655 15.3446 11.4655ZM10.1722 10.431H14.8274V9.13792C14.8274 7.85464 13.783 6.81033 12.4998 6.81033C11.2165 6.81033 10.1722 7.85464 10.1722 9.13792V10.431Z"
                              fill="black"
                            />
                            <path
                              d="M16.8966 19.2241H8.10348C7.24796 19.2241 6.55176 18.5279 6.55176 17.6724V11.9828C6.55176 11.1272 7.24796 10.431 8.10348 10.431H16.8966C17.7521 10.431 18.4483 11.1272 18.4483 11.9828V17.6724C18.4483 18.5279 17.7521 19.2241 16.8966 19.2241ZM8.10348 11.4655C7.9663 11.4655 7.83474 11.52 7.73774 11.617C7.64074 11.714 7.58624 11.8456 7.58624 11.9828V17.6724C7.58624 17.8096 7.64074 17.9412 7.73774 18.0382C7.83474 18.1352 7.9663 18.1897 8.10348 18.1897H16.8966C17.0338 18.1897 17.1653 18.1352 17.2623 18.0382C17.3593 17.9412 17.4138 17.8096 17.4138 17.6724V11.9828C17.4138 11.8456 17.3593 11.714 17.2623 11.617C17.1653 11.52 17.0338 11.4655 16.8966 11.4655H8.10348Z"
                              fill="black"
                            />
                          </svg>
                        </span>
                      )}
                      {group.newCount && (
                        <span className="bg-[#F3696A] text-white text-xs font-medium px-2 py-1 rounded-full">
                          {group.newCount} new
                        </span>
                      )}
                    </div>
                    <p className="text-[#273445] font-[500] text-[14px] mb-4">
                      {group.description}
                    </p>

                    <div className="flex items-center flex-wrap gap-4 text-sm font-[500] text-[#7D818B] mb-3">
                      <span className="flex items-center gap-2">
                        <svg
                          width="10"
                          height="9"
                          viewBox="0 0 10 9"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg">
                          <g clip-path="url(#clip0_1335_899)">
                            <path
                              d="M7.08366 8.55001V7.65001C7.08366 7.17262 6.90806 6.71478 6.5955 6.37721C6.28294 6.03965 5.85902 5.85001 5.41699 5.85001H2.08366C1.64163 5.85001 1.21771 6.03965 0.905148 6.37721C0.592587 6.71478 0.416992 7.17262 0.416992 7.65001L0.416992 8.55001"
                              stroke="#7D818B"
                              stroke-width="0.6"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                            />
                            <path
                              d="M3.75065 4.05001C4.67113 4.05001 5.41732 3.24412 5.41732 2.25001C5.41732 1.2559 4.67113 0.450012 3.75065 0.450012C2.83018 0.450012 2.08398 1.2559 2.08398 2.25001C2.08398 3.24412 2.83018 4.05001 3.75065 4.05001Z"
                              stroke="#7D818B"
                              stroke-width="0.6"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                            />
                            <path
                              d="M9.58366 8.55001V7.65001C9.58338 7.25119 9.46047 6.86376 9.23423 6.54856C9.00798 6.23335 8.69121 6.00822 8.33366 5.90851M6.66699 0.508514C7.0255 0.60765 7.34326 0.83283 7.57017 1.14855C7.79709 1.46428 7.92026 1.85259 7.92026 2.25226C7.92026 2.65194 7.79709 3.04025 7.57017 3.35597C7.34326 3.6717 7.0255 3.89688 6.66699 3.99601"
                              stroke="#7D818B"
                              stroke-width="0.6"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                            />
                          </g>
                          <defs>
                            <clipPath id="clip0_1335_899">
                              <rect width="10" height="9" fill="white" />
                            </clipPath>
                          </defs>
                        </svg>
                        {group.memberCount} members
                      </span>
                      <span className="flex items-center gap-2">
                        <svg
                          width="11"
                          height="13"
                          viewBox="0 0 11 13"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg">
                          <path
                            d="M8.95517 2.08658H1.64405C1.06722 2.08658 0.599609 2.57241 0.599609 3.17172V10.7677C0.599609 11.367 1.06722 11.8528 1.64405 11.8528H8.95517C9.532 11.8528 9.99961 11.367 9.99961 10.7677V3.17172C9.99961 2.57241 9.532 2.08658 8.95517 2.08658Z"
                            stroke="#7D818B"
                            stroke-width="0.950159"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                          />
                          <path
                            d="M7.3885 1.00143V3.17171M3.21072 1.00143V3.17171M0.599609 5.34198H9.99961"
                            stroke="#7D818B"
                            stroke-width="0.950159"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                          />
                        </svg>
                        Joined {group.joinedDate}
                      </span>
                      <span className="flex items-center gap-2">
                        <svg
                          width="10"
                          height="10"
                          viewBox="0 0 10 10"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg">
                          <g clip-path="url(#clip0_1342_911)">
                            <path
                              d="M4.9925 0.231246L4.76687 0.484371C3.81062 1.55812 2.48312 2.065 0.899375 2.25812L0.625 2.29125V2.56812C0.625 4.18062 0.96625 5.745 1.6725 7.0275C2.37875 8.31 3.4625 9.31062 4.91062 9.7425L5.00375 9.77062L5.09625 9.73875C7.895 8.83437 9.375 5.88812 9.375 2.56812V2.31937L9.13188 2.26187C7.59125 1.90687 6.17062 1.47562 5.22687 0.478746L4.9925 0.230621V0.231246ZM5.0075 1.0625C6.01937 2.0075 7.34812 2.4625 8.72437 2.79125C8.65875 5.77937 7.35125 8.27187 4.9975 9.0925C3.77187 8.69562 2.84625 7.86125 2.22062 6.72562C1.61062 5.61937 1.30812 4.23687 1.27562 2.79937C2.7225 2.58 4.01437 2.06187 5.00688 1.0625H5.0075ZM6.66875 3.73812L4.38937 5.73375L3.34563 4.69125L2.90375 5.13312L4.36 6.58937L7.08125 4.20875L6.66875 3.73812Z"
                              fill="#7D818B"
                            />
                          </g>
                          <defs>
                            <clipPath id="clip0_1342_911">
                              <rect width="10" height="10" fill="white" />
                            </clipPath>
                          </defs>
                        </svg>
                        Facilitated by {group.facilitator}
                      </span>
                    </div>

                    <p className="text-sm text-[#6B6BF2] font-[400]">
                      {group.lastActivity}
                    </p>
                  </div>

                  <div className="flex justify-center items-center gap-3 ">
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 14 14"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg">
                      <path
                        fill-rule="evenodd"
                        clip-rule="evenodd"
                        d="M13 6.6667C13.0023 7.54661 12.7967 8.41463 12.4 9.20004C11.9296 10.1412 11.2065 10.9328 10.3117 11.4862C9.41678 12.0396 8.38551 12.333 7.33335 12.3334C6.45343 12.3357 5.58542 12.1301 4.80001 11.7334L1 13L2.26667 9.20004C1.86996 8.41463 1.66437 7.54661 1.66667 6.6667C1.66708 5.61453 1.96041 4.58326 2.51382 3.68839C3.06722 2.79352 3.85884 2.0704 4.80001 1.60002C5.58542 1.20331 6.45343 0.997725 7.33335 1.00002H7.66668C9.05625 1.07668 10.3687 1.66319 11.3528 2.64726C12.3369 3.63133 12.9234 4.9438 13 6.33336V6.6667Z"
                        stroke="black"
                        stroke-width="0.7"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      />
                    </svg>
                    <button
                      onClick={() => handleViewGroup(group.id)}
                      className="flex items-center gap-2 px-4 py-2 bg-white text-[14px] font-[500] border border-[#D9D9D9] rounded-lg hover:bg-gray-50 transition-colors">
                      View
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Group Activity Section */}
        <div className="bg-white rounded-xl shadow-sm border border-[#D9D9D9] p-6 mb-8">
          <h2 className="text-[20px] font-[700] text-[#273445] mb-2">
            Recent Group Activity
          </h2>
          <p className="text-sm font-[500] text-[#7D818B] mb-6">
            Latest posts and discussions from your groups
          </p>

          <div className=" flex flex-col gap-4">
            {recentActivity.map((activity) => (
              <div
                key={activity.id}
                className="border rounded-xl p-4 border-[#D9D9D9] ">
                <div className="flex items-center gap-3 mb-3">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${activity.groupColor}`}>
                    {activity.groupName}
                  </span>
                  <span className="text-sm font-[600] text-[#273445]">
                    {activity.author}
                  </span>
                  <span className="text-[12px] font-[400] text-[#7D818B]">
                    • {activity.timeAgo}
                  </span>
                </div>

                <p className="text-[#7D818B] mb-4 leading-relaxed text-[14px] font-[500]">
                  {activity.content}
                </p>

                <div className="flex items-center gap-4 text-sm">
                  <span className="flex items-center gap-1 text-[12px] font-[400] text-[#7D818B]">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path
                        d="M8 12l-4.5-2.5L8 4l4.5 5.5L8 12z"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    {activity.reactions} reactions
                  </span>
                  <span className="flex items-center gap-1 text-[12px] font-[400] text-[#7D818B]">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path
                        d="M8 12l4-4H4l4 4zM8 12v-8"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    {activity.comments} comments
                  </span>
                  <button
                    onClick={() => handleReply(activity.id)}
                    className="text-[12px] font-[400] text-[#7D818B]">
                    Reply
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Discover New Groups Section */}
        <div className="bg-white rounded-xl shadow-sm border border-[#D9D9D9] p-6 mb-8">
          <h2 className="text-[20px] font-[700] text-[#273445] mb-2">
            Discover New Groups
          </h2>
          <p className="text-sm font-[500] text-[#7D818B] mb-6">
            Find communities that align with your wellness goals
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {discoverGroups.map((group) => (
              <div
                key={group.id}
                className={`${group.bgColor} rounded-xl p-6 border transition-all hover:shadow-md`}>
                <h3 className="font-semibold  text-[#273445] text-[16px] mb-1">
                  {group.name}
                </h3>
                <p className="text-[#7D818B] text-[12px] font-[400] mb-2">
                  {group.description}
                </p>

                <div className="flex flex-wrap gap-2 mb-2">
                  {group.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="bg-white text-[#273445] text-[10px] font-[600] px-2 py-1 rounded-full border border-[#CFE5FC]">
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between">
                  <div className="text-[10px] font-[500] text-[#7D818B] flex flex-col gap-1">
                    <p className="flex items-center gap-1 ">
                      <svg
                        width="10"
                        height="9"
                        viewBox="0 0 10 9"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg">
                        <g clip-path="url(#clip0_1342_1030)">
                          <path
                            d="M7.08366 8.54998V7.64998C7.08366 7.17259 6.90806 6.71475 6.5955 6.37718C6.28294 6.03962 5.85902 5.84998 5.41699 5.84998H2.08366C1.64163 5.84998 1.21771 6.03962 0.905148 6.37718C0.592587 6.71475 0.416992 7.17259 0.416992 7.64998L0.416992 8.54998"
                            stroke="#7D818B"
                            stroke-width="0.6"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                          />
                          <path
                            d="M3.75065 4.04995C4.67113 4.04995 5.41732 3.24406 5.41732 2.24995C5.41732 1.25584 4.67113 0.449951 3.75065 0.449951C2.83018 0.449951 2.08398 1.25584 2.08398 2.24995C2.08398 3.24406 2.83018 4.04995 3.75065 4.04995Z"
                            stroke="#7D818B"
                            stroke-width="0.6"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                          />
                          <path
                            d="M9.58366 8.54992V7.64992C9.58338 7.2511 9.46047 6.86367 9.23423 6.54846C9.00798 6.23326 8.69121 6.00813 8.33366 5.90842M6.66699 0.508423C7.0255 0.607558 7.34326 0.832738 7.57017 1.14846C7.79709 1.46419 7.92026 1.8525 7.92026 2.25217C7.92026 2.65185 7.79709 3.04016 7.57017 3.35588C7.34326 3.67161 7.0255 3.89679 6.66699 3.99592"
                            stroke="#7D818B"
                            stroke-width="0.6"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                          />
                        </g>
                        <defs>
                          <clipPath id="clip0_1342_1030">
                            <rect width="10" height="9" fill="white" />
                          </clipPath>
                        </defs>
                      </svg>
                      {group.memberCount} members
                    </p>
                    <p className="flex items-center gap-1">
                      <svg
                        width="10"
                        height="10"
                        viewBox="0 0 10 10"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg">
                        <g clip-path="url(#clip0_1342_1041)">
                          <path
                            d="M4.9925 0.231216L4.76687 0.484341C3.81062 1.55809 2.48312 2.06497 0.899375 2.25809L0.625 2.29122V2.56809C0.625 4.18059 0.96625 5.74497 1.6725 7.02747C2.37875 8.30997 3.4625 9.31059 4.91062 9.74247L5.00375 9.77059L5.09625 9.73872C7.895 8.83434 9.375 5.88809 9.375 2.56809V2.31934L9.13188 2.26184C7.59125 1.90684 6.17062 1.47559 5.22687 0.478716L4.9925 0.230591V0.231216ZM5.0075 1.06247C6.01937 2.00747 7.34812 2.46247 8.72437 2.79122C8.65875 5.77934 7.35125 8.27184 4.9975 9.09247C3.77187 8.69559 2.84625 7.86122 2.22062 6.72559C1.61062 5.61934 1.30812 4.23684 1.27562 2.79934C2.7225 2.57997 4.01437 2.06184 5.00688 1.06247H5.0075ZM6.66875 3.73809L4.38937 5.73372L3.34563 4.69122L2.90375 5.13309L4.36 6.58934L7.08125 4.20872L6.66875 3.73809Z"
                            fill="#7D818B"
                          />
                        </g>
                        <defs>
                          <clipPath id="clip0_1342_1041">
                            <rect width="10" height="10" fill="white" />
                          </clipPath>
                        </defs>
                      </svg>
                      {group.facilitator}
                    </p>
                  </div>

                  <button
                    onClick={() => handleJoinGroup(group.id)}
                    className="bg-[#7591B0] text-white px-4 py-2 rounded-lg hover:bg-[#6580a0] transition-colors font-medium">
                    + Join Group
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Privacy Notice Section */}
        <div className="bg-[#F7F9FC] border border-[#D9D9D9] rounded-xl p-6">
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ">
              <svg
                width="18"
                height="18"
                viewBox="0 0 18 18"
                fill="none"
                xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M8.9865 0.416286L8.58037 0.871911C6.85912 2.80466 4.46962 3.71704 1.61888 4.06466L1.125 4.12429V4.62266C1.125 7.52516 1.73925 10.341 3.0105 12.6495C4.28175 14.958 6.2325 16.7592 8.83912 17.5365L9.00675 17.5872L9.17325 17.5298C14.211 15.9019 16.875 10.5987 16.875 4.62266V4.17491L16.4374 4.07141C13.6643 3.43241 11.1071 2.65616 9.40837 0.861786L8.9865 0.415161V0.416286ZM9.0135 1.91254C10.8349 3.61354 13.2266 4.43254 15.7039 5.02429C15.5857 10.4029 13.2323 14.8894 8.9955 16.3665C6.78937 15.6522 5.12325 14.1503 3.99712 12.1062C2.89912 10.1149 2.35462 7.62641 2.29612 5.03891C4.9005 4.64404 7.22587 3.71141 9.01237 1.91254H9.0135Z"
                  fill="#273445"
                />
              </svg>
            </div>
            <div>
              <h3 className="font-semibold text-[16px] text-[#273445] mb-1">
                Your Privacy is Protected
              </h3>
              <p className="text-sm font-[400] text-[#7D818B] leading-relaxed">
                You control what you share in each group. Your individual
                journal entries remain private unless you explicitly choose to
                share them. Group facilitators follow strict privacy guidelines.
              </p>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ClientGroupsPage;
