"use client";

import Image from "next/image";
import React, { useState } from "react";

type TemplateType =
  | "goals-and-fears"
  | "identity-exploration"
  | "values-vs-expectations";

interface VennDiagramFormData {
  leftField: string;
  rightField: string;
  overlapField: string;
}

interface TemplateConfig {
  id: TemplateType;
  label: string;
  leftLabel: string;
  rightLabel: string;
  overlapLabel: string;
  leftPlaceholder: string;
  rightPlaceholder: string;
  overlapPlaceholder: string;
}

const TEMPLATES: TemplateConfig[] = [
  {
    id: "goals-and-fears",
    label: "Goals and Fears",
    leftLabel: "What I want",
    rightLabel: "What I fear",
    overlapLabel: "The path forward",
    leftPlaceholder: "Describe this aspect.",
    rightPlaceholder: "Describe this aspect.",
    overlapPlaceholder: "What connects these two? What remains true?",
  },
  {
    id: "identity-exploration",
    label: "Identity Exploration",
    leftLabel: "Who I am",
    rightLabel: "Who I want to be",
    overlapLabel: "The path forward",
    leftPlaceholder: "Describe this aspect.",
    rightPlaceholder: "Describe this aspect.",
    overlapPlaceholder: "What connects these two? What remains true?",
  },
  {
    id: "values-vs-expectations",
    label: "Values vs Expectations",
    leftLabel: "My values",
    rightLabel: "Others' expectations",
    overlapLabel: "The path forward",
    leftPlaceholder: "Describe this aspect.",
    rightPlaceholder: "Describe this aspect.",
    overlapPlaceholder: "What connects these two? What remains true?",
  },
];

const VennDiagramDashboard = () => {
  const [selectedTemplate, setSelectedTemplate] =
    useState<TemplateType>("goals-and-fears");
  const [formData, setFormData] = useState<VennDiagramFormData>({
    leftField: "",
    rightField: "",
    overlapField: "",
  });

  const currentTemplate =
    TEMPLATES.find((t) => t.id === selectedTemplate) || TEMPLATES[0];

  const handleInputChange = (
    field: keyof VennDiagramFormData,
    value: string
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleTemplateChange = (templateId: TemplateType) => {
    setSelectedTemplate(templateId);
    // Reset form data when template changes
    setFormData({
      leftField: "",
      rightField: "",
      overlapField: "",
    });
  };

  const handleSave = () => {
    // TODO: Implement save functionality
    console.log("Saving Venn Diagram:", {
      template: selectedTemplate,
      ...formData,
    });
  };

  return (
    <div className="w-full flex flex-col items-center">
      <div className="w-full min-h-[816px] bg-white border border-[#F5F5F5] rounded-[22px] shadow-sm p-8">
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="w-[58px] h-[58px]  rounded-[13px] bg-[#B1CDEC] flex items-center justify-center">
              <Image
                src="/images/venn-diagram-icon.svg"
                alt="Venn Diagram Icon"
                width={32}
                height={32}
              />
            </div>
            <div>
              <h1 className="font-['Inter'] font-bold text-[22px] text-[#273445] tracking-[-0.002em]">
                Venn Diagram Journaling
              </h1>
              <p className="font-['Inter'] font-medium text-[16px] tracking-[-0.005em] text-[#7D818B]">
                Explore conflicting values and identities
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="flex items-center gap-2 px-4 py-2 bg-[#EDEFF2] rounded-[10px_6px_10px_10px] hover:bg-[#E3E5E8] transition-colors"
              aria-label="Comment">
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true">
                <path
                  d="M8 2C4.68629 2 2 4.46243 2 7.42857C2 9.17714 2.91429 10.7429 4.28571 11.7143L3.42857 14.2857L6.28571 13.4286C6.85714 13.5429 7.42857 13.6 8 13.6C11.3137 13.6 14 11.1376 14 8.17143C14 5.20529 11.3137 2.74286 8 2.74286V2Z"
                  stroke="#626784"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="font-['Inter'] font-medium text-[14px] text-[#626784]">
                Comment
              </span>
            </button>
            <button
              type="button"
              className="flex items-center gap-2 px-4 py-2 bg-[#EDECF1] rounded-[10px_6px_10px_10px] hover:bg-[#E3E5E8] transition-colors"
              aria-label="Flag">
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true">
                <path
                  d="M3.33333 2V14M3.33333 2H12.6667C13.403 2 14 2.59695 14 3.33333V9.33333C14 10.0697 13.403 10.6667 12.6667 10.6667H3.33333V2Z"
                  stroke="#626784"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="font-['Inter'] font-medium text-[14px] text-[#626784]">
                Flag
              </span>
            </button>
          </div>
        </div>

        <hr className="border-[2px] border-t border-[#F5F5F5] mb-6" />

        {/* Template Selection */}
        <div className="mb-6">
          <h2 className="font-['Inter'] font-semibold text-[18px] text-[#273445] tracking-[-0.003em] mb-4">
            Choose Template
          </h2>
          <div className="flex flex-col gap-2">
            {TEMPLATES.map((template) => {
              const isSelected = selectedTemplate === template.id;

              return (
                <button
                  key={template.id}
                  type="button"
                  onClick={() => handleTemplateChange(template.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-[10px] border transition-colors text-left
                    ${
                      isSelected
                        ? "bg-[#7591B0] text-white border-[#7591B0]"
                        : "bg-white text-[#273445] border-[#E6E8EC] hover:bg-[#F5F5F5]"
                    }
                  `}>
                  {/* Tick Icon */}
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 16 16"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg">
                    {isSelected ? (
                      <path
                        d="M13.3333 4L6 11.3333L2.66667 8"
                        stroke="white"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    ) : (
                      <path
                        d="M13.3333 4L6 11.3333L2.66667 8"
                        stroke="#273445"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        opacity="0.3"
                      />
                    )}
                  </svg>

                  <span className="font-['Inter'] font-medium text-[14px]">
                    {template.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Venn Diagram Visualization */}
        <div className="mb-6 flex justify-center">
          <div className="relative w-full max-w-[700px] h-[300px] flex items-center justify-center">
            <Image
              src="/images/venn-diagram-image.svg"
              alt="Venn Diagram"
              fill
              className="object-contain"
            />
          </div>
        </div>

        {/* Input Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Left Field */}
          <div>
            <label
              htmlFor="leftField"
              className="font-['Inter'] font-semibold text-[16px] text-[#273445] tracking-[-0.003em] block mb-2">
              {currentTemplate.leftLabel}
            </label>
            <textarea
              id="leftField"
              placeholder={currentTemplate.leftPlaceholder}
              value={formData.leftField}
              onChange={(e) => handleInputChange("leftField", e.target.value)}
              className="w-full min-h-[150px] bg-[#F5F5F5] rounded-[10px] placeholder-[#626784] px-4 py-3 text-[#1D2026] focus:outline-none focus:ring-2 focus:ring-[#7591B0] transition-colors resize-y"
            />
          </div>

          {/* Right Field */}
          <div>
            <label
              htmlFor="rightField"
              className="font-['Inter'] font-semibold text-[16px] text-[#273445] tracking-[-0.003em] block mb-2">
              {currentTemplate.rightLabel}
            </label>
            <textarea
              id="rightField"
              placeholder={currentTemplate.rightPlaceholder}
              value={formData.rightField}
              onChange={(e) => handleInputChange("rightField", e.target.value)}
              className="w-full min-h-[150px] bg-[#F5F5F5] rounded-[10px] placeholder-[#626784] px-4 py-3 text-[#1D2026] focus:outline-none focus:ring-2 focus:ring-[#7591B0] transition-colors resize-y"
            />
          </div>
        </div>

        {/* Overlap Field */}
        <div className="mb-6">
          <label
            htmlFor="overlapField"
            className="font-['Inter'] font-semibold text-[16px] text-[#273445] tracking-[-0.003em] block mb-2">
            {currentTemplate.overlapLabel}
          </label>
          <textarea
            id="overlapField"
            placeholder={currentTemplate.overlapPlaceholder}
            value={formData.overlapField}
            onChange={(e) => handleInputChange("overlapField", e.target.value)}
            className="w-full min-h-[120px] bg-[#F5F5F5] rounded-[10px] placeholder-[#626784] px-4 py-3 text-[#1D2026] focus:outline-none focus:ring-2 focus:ring-[#7591B0] transition-colors resize-y"
          />
        </div>

        {/* Save Button */}
        <button
          type="button"
          onClick={handleSave}
          className="w-full flex items-center justify-center gap-2 bg-[#7591B0] text-white text-[14px] font-medium tracking-[-0.004em] py-3 rounded-[10px] hover:bg-[#6581A0] transition-colors">
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true">
            <path
              d="M9.36138 10.8144L9.05025 11.8854C8.73605 12.967 8.57898 13.5078 8.33705 13.6448C8.12812 13.7631 7.87252 13.7631 7.66358 13.6448C7.42165 13.5078 7.26458 12.967 6.95038 11.8854L6.63927 10.8144C6.51979 10.4031 6.46006 10.1975 6.34828 10.0285C6.24936 9.8789 6.12126 9.75076 5.97168 9.65183C5.80268 9.5401 5.59703 9.48036 5.18573 9.3609L4.11472 9.04976C3.03312 8.73556 2.49232 8.5785 2.35532 8.33656C2.23703 8.12763 2.23703 7.87203 2.35532 7.66309C2.49232 7.42116 3.03312 7.2641 4.11472 6.9499L5.18572 6.63878C5.59702 6.51931 5.80268 6.45957 5.97168 6.34779C6.12126 6.24887 6.24936 6.12078 6.34828 5.9712C6.46006 5.8022 6.51979 5.59654 6.63927 5.18524L6.95038 4.11423C7.26458 3.03263 7.42165 2.49183 7.66358 2.35483C7.87252 2.23654 8.12812 2.23654 8.33705 2.35483C8.57898 2.49183 8.73605 3.03263 9.05025 4.11423L9.36138 5.18524C9.48085 5.59654 9.54058 5.8022 9.65232 5.9712C9.75125 6.12078 9.87938 6.24887 10.029 6.34779C10.198 6.45957 10.4036 6.5193 10.8149 6.63878L11.8859 6.9499C12.9675 7.2641 13.5083 7.42116 13.6453 7.66309C13.7636 7.87203 13.7636 8.12763 13.6453 8.33656C13.5083 8.5785 12.9675 8.73556 11.8859 9.04976L10.8149 9.3609C10.4036 9.48036 10.198 9.5401 10.029 9.65183C9.87938 9.75076 9.75125 9.8789 9.65232 10.0285C9.54058 10.1975 9.48085 10.4031 9.36138 10.8144Z"
              stroke="white"
              strokeWidth="1.5"
            />
            <path
              d="M3.6148 3.96641L3.34045 4.80253C3.28525 4.97077 3.04727 4.97077 2.99207 4.80253L2.71771 3.96641C2.66317 3.80019 2.53281 3.66983 2.3666 3.61529L1.53047 3.34094C1.36224 3.28574 1.36224 3.04775 1.53047 2.99255L2.3666 2.7182C2.53281 2.66366 2.66317 2.5333 2.71771 2.36709L2.99207 1.53096C3.04727 1.36273 3.28525 1.36273 3.34045 1.53096L3.6148 2.36709C3.66935 2.5333 3.79971 2.66366 3.96592 2.7182L4.80204 2.99255C4.97028 3.04775 4.97028 3.28574 4.80204 3.34094L3.96592 3.61529C3.79971 3.66983 3.66935 3.80019 3.6148 3.96641Z"
              fill="white"
            />
            <path
              d="M13.2818 13.6329L13.0074 14.469C12.9522 14.6372 12.7142 14.6372 12.659 14.469L12.3847 13.6329C12.3302 13.4667 12.1998 13.3363 12.0336 13.2818L11.1974 13.0074C11.0292 12.9522 11.0292 12.7142 11.1974 12.659L12.0336 12.3847C12.1998 12.3302 12.3302 12.1998 12.3847 12.0336L12.659 11.1974C12.7142 11.0292 12.9522 11.0292 13.0074 11.1974L13.2818 12.0336C13.3363 12.1998 13.4667 12.3302 13.6329 12.3847L14.469 12.659C14.6372 12.7142 14.6372 12.9522 14.469 13.0074L13.6329 13.2818C13.4667 13.3363 13.3363 13.4667 13.2818 13.6329Z"
              fill="white"
            />
          </svg>
          Save Venn Diagram
        </button>
      </div>
    </div>
  );
};

export default VennDiagramDashboard;
