import React from "react";
import { GroupSessionsProps } from "@/types/dashboard";
import { PlusIcon } from "@heroicons/react/24/outline";
import geryPerformance from "../../../../public/images/svg/grey-performance.svg";
import Image from "next/image";

export default function GroupSessions({
  hasActiveSessions,
  onCreateSession,
}: GroupSessionsProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-[#D9D9D9]">
      <div className="p-6 ">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <h2 className="text-[22px] font-bold text-[#273445]">
              Group Journaling Sessions
            </h2>
          </div>
          {hasActiveSessions && (
            <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">
              Active
            </span>
          )}
        </div>
      </div>

      <div className="p-6">
        {!hasActiveSessions ? (
          <div className="text-center py-12">
            {/* Empty State Icon */}
            <div className=" flex items-center justify-center mx-auto mb-4">
              <Image src={geryPerformance} alt="Icon" width={50} height={50} />
            </div>

            <h3 className="text-base font-semibold text-[#7591B0] mb-2">
              No active group sessions
            </h3>

            <button
              onClick={onCreateSession}
              className="mt-2 inline-flex items-center space-x-2 px-4 py-2 bg-[#F9FAFB] font-medium text-sm text-[#273445] border border-[#D9D9D9] rounded-lg hover:bg-[#bcbdbe] transition-colors"
            >
              <span>Create New Group Session</span>
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Active Sessions List */}
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <h4 className="text-sm font-medium text-blue-900">
                      Anxiety Support Group
                    </h4>
                    <span className="px-2 py-1 text-xs font-medium bg-blue-200 text-blue-800 rounded-full">
                      5 Members
                    </span>
                  </div>
                  <p className="text-sm text-blue-700 mb-3">
                    Weekly check-ins and coping strategies sharing
                  </p>
                  <div className="flex items-center space-x-4 text-xs text-blue-600">
                    <span>• Next session: Tomorrow 3:00 PM</span>
                    <span>• 12 entries this week</span>
                  </div>
                </div>
                <button className="text-sm text-blue-700 hover:text-blue-800 font-medium">
                  Manage
                </button>
              </div>
            </div>

            <div className="p-4 bg-green-50 rounded-lg border border-green-200">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <h4 className="text-sm font-medium text-green-900">
                      Mindfulness Circle
                    </h4>
                    <span className="px-2 py-1 text-xs font-medium bg-green-200 text-green-800 rounded-full">
                      8 Members
                    </span>
                  </div>
                  <p className="text-sm text-green-700 mb-3">
                    Daily mindfulness practices and reflections
                  </p>
                  <div className="flex items-center space-x-4 text-xs text-green-600">
                    <span>• Next session: Friday 10:00 AM</span>
                    <span>• 24 entries this week</span>
                  </div>
                </div>
                <button className="text-sm text-green-700 hover:text-green-800 font-medium">
                  Manage
                </button>
              </div>
            </div>

            {/* Create New Session Button */}
            <button
              onClick={onCreateSession}
              className="w-full flex items-center justify-center space-x-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-blue-400 hover:text-blue-600 transition-colors"
            >
              <PlusIcon className="h-5 w-5" />
              <span className="font-medium">Create New Group Session</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
