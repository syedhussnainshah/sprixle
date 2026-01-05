"use client";

import React from "react";
import { useRouter } from "next/navigation";
import type { HomeworkAssignment } from "@/types/dashboard";
import Image from "next/image";

interface HomeworkAssignmentCardProps {
  assignment: HomeworkAssignment;
  onStartExercise: (assignmentId: string) => void;
}

export function HomeworkAssignmentCard({
  assignment,
  onStartExercise,
}: HomeworkAssignmentCardProps) {
  const router = useRouter();

  const handleCardClick = () => {
    // Navigate to specific subpage based on assignment ID
    if (assignment.id === "cbt-thought-log") {
      router.push("/therapist/homework-journey/cbt");
    } else if (assignment.id === "emdr-reflection") {
      router.push("/therapist/homework-journey/emdr");
    } else if (assignment.id === "venn-diagram-journaling") {
      router.push("/therapist/homework-journey/venn-diagram");
    } else if (assignment.id === "creative-expression") {
      router.push("/therapist/homework-journey/creative-expression");
    } else if (assignment.id === "undoing-prompts") {
      router.push("/therapist/homework-journey/undoing-prompts");
    } else {
      // For other assignments, use the existing handler
      onStartExercise(assignment.id);
    }
  };

  return (
    <div className="bg-white rounded-lg border border-[#D9D9D9] p-6 shadow-sm hover:shadow-md transition-shadow relative">
      <div className="absolute top-4 right-4">
        <Image
          src="/images/homework-badge.svg"
          alt="Homework Badge"
          width={32}
          height={32}
        />
      </div>

      <div
        className={`w-[50px] h-[50px] rounded-2xl flex items-center justify-center mb-4 ${
          assignment.iconBgColor || "bg-[#EDECF1]"
        }`}>
        {assignment.icon}
      </div>
      <h3 className="text-lg font-bold text-[#273445] mb-2">
        {assignment.title}
      </h3>
      <p className="text-base font-medium text-[#7D818B] font-['Inter'] mb-6 line-clamp-2">
        {assignment.description}
      </p>

      <button
        type="button"
        onClick={handleCardClick}
        className="w-full flex items-center justify-between bg-[#7591B0] text-white text-sm font-medium py-2.5 px-4 rounded-[9px] hover:bg-[#6581A0] transition-colors">
        <span>Start Exercise</span>

        <svg
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
          className="w-5 h-5"
          fill="none">
          <path
            d="M5 12H19M19 12L13 6M19 12L13 18"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </div>
  );
}
