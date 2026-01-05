"use client";

import React, { useState, useEffect, useRef } from "react";
import ClientNavigation from "./ClientNavigation";
import ReflectTab from "./tabs/ReflectTab";
import InsightsTab from "./tabs/InsightsTab";
import ProgressTab from "./tabs/ProgressTab";
// import moment from "moment-timezone";
import { useUserStreak } from "@/hooks/useUserStreak";
import { useAuth } from "@/contexts/AuthContext";
import ReflectionStatsCards from "./ReflectionStatsCards";
import SettingsTab from "./tabs/SettingsTab";
import WeeklyProgressAndAchievements from "./WeeklyProgressAndAchievements";

const ClientDashboardContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState("reflect");
  const { user, loading: userLoading, intakeForm } = useAuth();
  const { currentStreak: hookCurrentStreak } = useUserStreak();
  const hasInitialized = useRef(false);

  useEffect(() => {
    if (!userLoading && user && !hasInitialized.current) {
      hasInitialized.current = true;
      console.log("Dashboard initialized for user:", user.id);
    }
  }, [user, userLoading]);

  // Render all tabs but hide inactive ones to preserve state
  const renderTabContent = () => (
    <div className="w-full">
      <div className={activeTab === "reflect" ? "block" : "hidden"}>
        <ReflectTab key="reflect-tab" />
      </div>
      <div className={activeTab === "insights" ? "block" : "hidden"}>
        <InsightsTab key="insights-tab" />
      </div>
      <div className={activeTab === "progress" ? "block" : "hidden"}>
        <ProgressTab key="progress-tab" />
      </div>
      <div className={activeTab === "settings" ? "block" : "hidden"}>
        <SettingsTab key="settings-tab" />
      </div>
    </div>
  );

  return (
    <div className="client-dashboard-content py-4 px-8">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-[20px] font-bold text-[#273445]">
              Dashboard
              {/* {getGreeting},{" "}
              <span className="text-[#7591B0]">{displayName}</span> */}
            </h1>
            <div className="flex items-start space-x-3 flex-col">
              <p className="text-[14px] font-[500] text-[#7D818B]">
                Track your wellness journey and stay connected with your goals
              </p>
              <span className="px-3 py-1 bg-[#EC866C] text-[#FFFFFF] text-sm font-medium rounded-full mt-2 flex justify-center items-center gap-2">
                <svg
                  width="10"
                  height="12"
                  viewBox="0 0 10 12"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M5.5542 2.01191C5.10911 2.44941 4.81278 2.87233 4.73053 3.21183C4.71677 3.2666 4.70934 3.32277 4.70836 3.37924C4.70775 3.45585 4.69205 3.53158 4.66217 3.60212C4.63229 3.67266 4.58881 3.73662 4.53421 3.79036C4.47961 3.84409 4.41496 3.88654 4.34395 3.91529C4.27294 3.94404 4.19697 3.95852 4.12036 3.95791C4.04376 3.9573 3.96802 3.9416 3.89749 3.91172C3.82695 3.88184 3.76298 3.83836 3.70925 3.78376C3.65552 3.72915 3.61306 3.6645 3.58431 3.5935C3.55556 3.52249 3.54108 3.44651 3.5417 3.36991C3.5434 3.2244 3.56179 3.07956 3.59653 2.93824C3.7412 2.33916 4.14953 1.75699 4.73695 1.17949C5.07884 0.845122 5.44779 0.539582 5.84003 0.265993C5.93136 0.204287 6.03831 0.16972 6.14848 0.166297C6.25865 0.162874 6.36754 0.190736 6.46253 0.246654C6.55751 0.302572 6.63471 0.384258 6.68518 0.482248C6.73565 0.580239 6.75733 0.690524 6.7477 0.800326C6.65903 1.82174 7.1502 2.82916 8.29936 3.86633C8.95207 4.51895 9.39658 5.35047 9.57669 6.25573C9.7568 7.16099 9.66442 8.09933 9.31123 8.95209C8.95804 9.80484 8.3599 10.5337 7.59246 11.0465C6.82502 11.5593 5.92274 11.833 4.99974 11.833C4.07673 11.833 3.17446 11.5593 2.40702 11.0465C1.63957 10.5337 1.04144 9.80484 0.688244 8.95209C0.335052 8.09933 0.242671 7.16099 0.422782 6.25573C0.602894 5.35047 1.04741 4.51895 1.70011 3.86633C1.76736 3.79914 1.85002 3.7494 1.94088 3.72144C2.03174 3.69349 2.12806 3.68816 2.22145 3.70593C2.31483 3.7237 2.40247 3.76403 2.47671 3.8234C2.55096 3.88277 2.60957 3.95938 2.64745 4.04658C3.26636 5.47108 4.1017 6.30583 5.1587 6.60508C5.23403 6.62444 5.30472 6.65868 5.36662 6.70577C5.42853 6.75286 5.48039 6.81185 5.51916 6.87928C5.55793 6.94671 5.58282 7.02121 5.59237 7.0984C5.60192 7.17559 5.59594 7.25391 5.57478 7.32875C5.55362 7.4036 5.5177 7.47345 5.46915 7.53421C5.42059 7.59497 5.36037 7.64541 5.29204 7.68255C5.2237 7.7197 5.14863 7.7428 5.07123 7.7505C4.99383 7.75821 4.91568 7.75036 4.84136 7.72741C3.66595 7.39491 2.71803 6.59574 2.00228 5.35791C1.55968 6.09006 1.40056 6.95896 1.55501 7.80044C1.70945 8.64191 2.16675 9.39768 2.84051 9.92493C3.51426 10.4522 4.35779 10.7144 5.21172 10.662C6.06565 10.6097 6.87083 10.2464 7.47511 9.64074C8.84186 8.27399 8.84186 6.05849 7.4967 4.71216C6.51203 3.82491 5.89603 2.88516 5.66911 1.90166L5.55478 2.01191H5.5542Z"
                    fill="white"
                  />
                </svg>
                {hookCurrentStreak} Days in a Row – Keep Going!
              </span>
            </div>
          </div>
        </div>
      </div>
      <ReflectionStatsCards
        onViewLastEntry={() => setActiveTab("reflect")}
        weeklyGoalTarget={
          intakeForm?.reflection_frequency == "as_needed" ? 0 : 7
        }
      />
      <WeeklyProgressAndAchievements className="mb-6 mt-6" />
      <ClientNavigation activeTab={activeTab} onTabChange={setActiveTab} />
      {renderTabContent()}
    </div>
  );
};

export default ClientDashboardContent;
