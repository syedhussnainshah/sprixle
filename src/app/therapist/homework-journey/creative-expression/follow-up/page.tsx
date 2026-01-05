"use client";

import React, { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import FollowUpPrompts from "@/components/therapist/homework-journey/FollowUpPrompts";
import { HomeworkJourneyHeader } from "@/components/therapist/homework-journey/HomeworkJourneyHeader";
import type { AssignmentFilter } from "@/types/dashboard";

export default function FollowUpPromptsPage() {
  const [activeTab, setActiveTab] = useState<AssignmentFilter>("scheduled");
  const [searchTerm, setSearchTerm] = useState("");

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-[#F7F9FC] px-6 py-8">
        <div className="max-w-[1032px] mx-auto">
          <HomeworkJourneyHeader
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
          />
          <FollowUpPrompts />
        </div>
      </div>
    </DashboardLayout>
  );
}


