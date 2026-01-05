"use client";
import React, { useRef, useState, useEffect } from "react";

interface Option {
  label: string;
  value: string;
}

interface MultiSelectProps {
  options: Option[];
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  label?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}

const MultiSelect: React.FC<MultiSelectProps> = ({
  options,
  value,
  onChange,
  placeholder = "Select...",
  label,
  required = false,
  disabled = false,
  className = "",
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  // Keyboard accessibility
  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
      e.preventDefault();
      setOpen((prev) => !prev);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const toggleOption = (optionValue: string) => {
    if (value.includes(optionValue)) {
      onChange(value.filter((v) => v !== optionValue));
    } else {
      onChange([...value, optionValue]);
    }
  };

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      {label && (
        <label className="w-full min-h-[22px] text-[#1A232E] text-[18px] leading-[18px] font-medium tracking-normal opacity-100">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <button
        type="button"
        className={`w-full text-left border border-gray-300 rounded-lg px-4 py-2 flex flex-wrap gap-2 items-center bg-white focus:outline-none  ${
          disabled ? "opacity-50 cursor-not-allowed" : ""
        }`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-disabled={disabled}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        disabled={disabled}
      >
        {value.length === 0 ? (
          <span className="text-gray-400">{placeholder}</span>
        ) : (
          value.map((val) => {
            const opt = options.find((o) => o.value === val);
            return (
              <span
                key={val}
                className="inline-flex items-center px-3 py-1 rounded bg-[#7591B0] text-[#FFFFFF] text-sm "
              >
                {opt ? opt.label : val}
                <button
                  type="button"
                  className="ml-2 text-[#FFFFFF] hover:text-[#FFFFFF] focus:outline-none"
                  tabIndex={-1}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleOption(val);
                  }}
                  aria-label={`Remove ${opt ? opt.label : val}`}
                  disabled={disabled}
                >
                  ×
                </button>
              </span>
            );
          })
        )}
        <span className="ml-auto">
          {open ? (
            // Upward arrow
            <svg
              className="w-5 h-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 15l-7-7-7 7"
              />
            </svg>
          ) : (
            // Downward arrow
            <svg
              className="w-5 h-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          )}
        </span>
      </button>
      {open && !disabled && (
        <ul
          className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-auto"
          role="listbox"
        >
          {options.map((opt) => (
            <li
              key={opt.value}
              className={`px-4 py-2 gap-2 flex items-center cursor-pointer hover:bg-gray-100 text-[#1A232E] ${
                value.includes(opt.value) ? "bg-[#F3F5F8]" : ""
              }`}
              aria-selected={value.includes(opt.value)}
              role="option"
              tabIndex={-1}
              onClick={() => toggleOption(opt.value)}
            >
              {value.includes(opt.value) ? (
                <svg
                  width="14"
                  height="10"
                  viewBox="0 0 14 10"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M1 5L5 8.5L12.5 1"
                    stroke="#252525"
                    strokeWidth="1.5"
                  />
                </svg>
              ) : (
                <svg
                  width="14"
                  height="10"
                  viewBox="0 0 14 10"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                ></svg>
              )}

              <input
                type="checkbox"
                checked={value.includes(opt.value)}
                readOnly
                hidden
                className="mr-2 accent-blue-600"
                tabIndex={-1}
              />
              <span>{opt.label}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default MultiSelect;
