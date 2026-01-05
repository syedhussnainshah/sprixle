"use client";

import React from "react";
import type { HomeworkAssignment } from "@/types/dashboard";
import Image from "next/image";

export const HOMEWORK_ASSIGNMENTS: HomeworkAssignment[] = [
  {
    id: "cbt-thought-log",
    title: "CBT Thought Log",
    description: "Record and reframe your automatic thoughts",
    icon: (
      <Image
        src="/images/brain.svg"
        alt="CBT Thought Log"
        width={30}
        height={30}
      />
    ),
    status: "available",
    iconBgColor: "bg-[#EDECF1]",
  },
  {
    id: "undoing-prompts",
    title: "Undoing Prompts",
    description: "Challenge and reframe rigid beliefs step by step",
    icon: (
      <Image
        src="/images/undoing-prompts.svg"
        alt="Undoing Prompts"
        width={30}
        height={30}
      />
    ),
    status: "available",
    iconBgColor: "bg-[#E2E9FE]",
  },
  {
    id: "emdr-reflection",
    title: "EMDR-Style Reflection",
    description: "Balance emotions through dual-column writing",
    icon: (
      <Image
        src="/images/emdr.svg"
        alt="EMDR-Style Reflection"
        width={30}
        height={30}
      />
    ),
    status: "available",
    iconBgColor: "bg-[#E3E5E8]",
  },
  {
    id: "venn-diagram-journaling",
    title: "Venn Diagram Journaling",
    description: "Explore conflicting values and identities",
    icon: (
      <Image
        src="/images/venn-diagram.svg"
        alt="Venn Diagram Journaling"
        width={30}
        height={30}
      />
    ),
    iconBgColor: "bg-[#B1CDEC]",
    status: "available",
  },
  {
    id: "creative-expression",
    title: "Creative Expression",
    description: "Explore through imagery and role-play",
    icon: (
      <Image
        src="/images/creative.svg"
        alt="Creative Expression"
        width={30}
        height={30}
      />
    ),
    iconBgColor: "bg-[#EAE8D4]",
    status: "available",
  },
];

