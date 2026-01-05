"use client";

import React, { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import VennDiagramDashboard from "@/components/therapist/homework-journey/VennDiagram";
import { HomeworkJourneyHeader } from "@/components/therapist/homework-journey/HomeworkJourneyHeader";
import type { AssignmentFilter } from "@/types/dashboard";

export default function VennDiagramPage() {
  const [activeTab, setActiveTab] = useState<AssignmentFilter>("all");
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
          <VennDiagramDashboard />
        </div>
      </div>
    </DashboardLayout>
  );
}

