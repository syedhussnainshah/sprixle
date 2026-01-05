"use client";
import React, { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import CompanionLayout from "@/components/companion/CompanionLayout";
import { ModeButton } from "@/components/companion";
import { HelpCard } from "@/components/companion";
import { StatsCard } from "@/components/companion";
import ReflectTab from "@/components/client/tabs/ReflectTab";

const SprixleCompanionPage: React.FC = () => {
  const [activeMode, setActiveMode] = useState<string>("quick-checkin");

  const conversationModes = [
    { id: "quick-checkin", title: "Quick Check-In", icon: "💬" },
    { id: "guided-prompt", title: "Guided Prompt", icon: "🎯" },
    { id: "deep-reflection", title: "Deep Reflection", icon: "📖" },
  ];

  const sessionStats = {
    duration: "15 minutes",
    messages: 8,
    tone: "Reflective",
  };

  return (
    <DashboardLayout>
      <CompanionLayout>
        <div className="flex h-screen bg-gray-50 px-8">
          {/* Main Chat Panel */}
          <div className="flex-1 flex flex-col">
            {/* Header */}
            <div className="bg-white border-b border-gray-200 p-6">
              <div className="flex items-start justify-start gap-2">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center">
                  <svg
                    width="25"
                    height="25"
                    viewBox="0 0 25 25"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M14.7157 17.4047L14.1402 19.3857C13.559 21.3863 13.2685 22.3866 12.821 22.64C12.4346 22.8587 11.9618 22.8587 11.5753 22.64C11.1279 22.3866 10.8373 21.3863 10.2562 19.3857L9.68072 17.4047C9.45972 16.6439 9.34923 16.2636 9.14249 15.951C8.95951 15.6743 8.72258 15.4373 8.44591 15.2543C8.13332 15.0476 7.75293 14.9371 6.99216 14.7162L5.01115 14.1407C3.01056 13.5595 2.01027 13.269 1.75687 12.8215C1.53808 12.4351 1.53808 11.9623 1.75687 11.5758C2.01027 11.1283 3.01056 10.8378 5.01115 10.2567L6.99215 9.6812C7.75292 9.46021 8.13332 9.34971 8.44591 9.14297C8.72258 8.95999 8.95951 8.72306 9.14249 8.44639C9.34923 8.1338 9.45972 7.75341 9.68072 6.99264L10.2562 5.01164C10.8373 3.01104 11.1279 2.01075 11.5753 1.75735C11.9618 1.53856 12.4346 1.53856 12.821 1.75735C13.2685 2.01075 13.559 3.01104 14.1402 5.01164L14.7157 6.99263C14.9367 7.7534 15.0472 8.1338 15.2538 8.44639C15.4368 8.72306 15.6738 8.95999 15.9505 9.14297C16.2631 9.34971 16.6434 9.4602 17.4042 9.6812L19.3852 10.2567C21.3858 10.8378 22.3861 11.1283 22.6395 11.5758C22.8583 11.9623 22.8583 12.4351 22.6395 12.8215C22.3861 13.269 21.3858 13.5595 19.3852 14.1407L17.4042 14.7162C16.6434 14.9371 16.2631 15.0476 15.9505 15.2543C15.6738 15.4373 15.4368 15.6743 15.2538 15.951C15.0472 16.2636 14.9367 16.6439 14.7157 17.4047Z"
                      stroke="black"
                      stroke-width="1.63353"
                    />
                    <path
                      d="M4.08869 4.73812L3.58123 6.28467C3.47912 6.59585 3.03893 6.59585 2.93683 6.28467L2.42937 4.73812C2.32849 4.43069 2.08737 4.18957 1.77993 4.08869L0.233381 3.58123C-0.0777935 3.47912 -0.0777935 3.03893 0.233381 2.93683L1.77993 2.42937C2.08737 2.32849 2.32849 2.08737 2.42937 1.77993L2.93683 0.233381C3.03893 -0.0777935 3.47912 -0.0777935 3.58123 0.233381L4.08869 1.77993C4.18957 2.08737 4.43069 2.32849 4.73812 2.42937L6.28467 2.93683C6.59585 3.03893 6.59585 3.47912 6.28467 3.58123L4.73812 4.08869C4.43069 4.18957 4.18957 4.43069 4.08869 4.73812Z"
                      fill="black"
                    />
                    <path
                      d="M21.9685 22.618L21.4611 24.1646C21.359 24.4757 20.9188 24.4757 20.8167 24.1646L20.3093 22.618C20.2084 22.3106 19.9672 22.0694 19.6598 21.9685L18.1132 21.4611C17.8021 21.359 17.8021 20.9188 18.1132 20.8167L19.6598 20.3093C19.9672 20.2084 20.2084 19.9672 20.3093 19.6598L20.8167 18.1132C20.9188 17.8021 21.359 17.8021 21.4611 18.1132L21.9685 19.6598C22.0694 19.9672 22.3106 20.2084 22.618 20.3093L24.1646 20.8167C24.4757 20.9188 24.4757 21.359 24.1646 21.4611L22.618 21.9685C22.3106 22.0694 22.0694 22.3106 21.9685 22.618Z"
                      fill="black"
                    />
                  </svg>
                </div>
                <div className="flex items-start justify-center flex-col gap-1">
                  <h1 className="text-xl font-[700] text-[#273445]">
                    Sprixle Companion
                  </h1>
                  <p className="text-sm text-gray-500">
                    Your AI companion for reflection and support
                  </p>
                </div>
              </div>

              {/* Conversation Modes */}
              <div className="mt-5 border border-[#D9D9D9] p-5 rounded-xl">
                <h2 className="text-base font-[600] text-[#273445] mb-4">
                  Conversation Modes
                </h2>
                <div className="flex space-x-3">
                  {conversationModes.map((mode) => (
                    <ModeButton
                      key={mode.id}
                      title={mode.title}
                      isActive={activeMode === mode.id}
                      onClick={() => setActiveMode(mode.id)}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="flex-1 flex  gap-3 p-6">
              <div className="flex w-full">
                <ReflectTab showScreens="companion-chat" />
              </div>
              {/* Right Sidebar */}
              <div className=" bg-white  flex flex-col mt-8">
                <div className="flex flex-col gap-3">
                  {/* Help Card */}
                  <HelpCard />

                  {/* Session Stats */}
                  <StatsCard stats={sessionStats} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </CompanionLayout>
    </DashboardLayout>
  );
};

export default SprixleCompanionPage;
