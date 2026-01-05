"use client";

import React, { useState, useMemo } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { HomeworkAssignmentCard } from "@/components/therapist/homework-journey/HomeworkAssignmentCard";
import { HomeworkJourneyHeader } from "@/components/therapist/homework-journey/HomeworkJourneyHeader";
import { HOMEWORK_ASSIGNMENTS } from "./constant";
import type {  AssignmentFilter } from "@/types/dashboard";

export default function HomeworkJourney() {
  const [activeTab, setActiveTab] = useState<AssignmentFilter>("all");
  const [searchTerm, setSearchTerm] = useState("");

  const filteredAssignments = useMemo(() => {
    let filtered = HOMEWORK_ASSIGNMENTS || [];

    if (activeTab === "completed") {
      filtered = filtered.filter(
        (assignment): assignment is typeof assignment & { status: "completed" } =>
          assignment.status === "completed"
      );
    } else if (activeTab === "scheduled") {
      filtered = filtered.filter(
        (assignment): assignment is typeof assignment & { status: "scheduled" } =>
          assignment.status === "scheduled"
      );
    }

    if (searchTerm.trim()) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (assignment) =>
          assignment.title.toLowerCase().includes(searchLower) ||
          assignment.description.toLowerCase().includes(searchLower)
      );
    }

    return filtered;
  }, [activeTab, searchTerm]);

  const handleStartExercise = (assignmentId: string) => {
    console.log("Starting exercise:", assignmentId);
  };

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

          {filteredAssignments && filteredAssignments.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredAssignments.map((assignment) => (
                <HomeworkAssignmentCard
                  key={assignment.id}
                  assignment={assignment}
                  onStartExercise={handleStartExercise}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 bg-white rounded-lg border border-[#D9D9D9]">
              <p className="text-[#626784] text-sm font-medium mb-2">
                No assignments found
              </p>
              <p className="text-[#8C8F94] text-xs">
                {searchTerm
                  ? "Try adjusting your search terms"
                  : "No assignments match the selected filter"}
              </p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
