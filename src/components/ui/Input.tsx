import React from "react";

interface InputProps {
  // Basic props
  name: string;
  value: string | number;
  onChange: (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => void;

  // Display props
  label?: string;
  placeholder?: string;
  type?: "text" | "email" | "password" | "number" | "tel" | "url";

  // Validation props
  required?: boolean;
  disabled?: boolean;
  error?: string;

  // Textarea props
  rows?: number;
  isTextarea?: boolean;

  // Select props
  isSelect?: boolean;
  options?: { label: string; value: string }[];

  // Styling props
  className?: string;
  inputClassName?: string;
  labelClassName?: string;

  // Additional props
  labelFont?: string;
  [key: string]: unknown;
}

const Input: React.FC<InputProps> = ({
  name,
  value,
  onChange,
  label,
  placeholder,
  type = "text",
  required = false,
  disabled = false,
  error,
  rows = 3,
  isTextarea = false,
  isSelect = false,
  options = [],
  className = "",
  inputClassName = "",
  labelClassName = "",
  labelFont = "font-medium",
  ...props
}) => {
  const baseInputClasses = `
    w-full border border-[#D9D9D9] rounded-[10px] px-4 text-base text-[#1A232E]
    placeholder-[#929292] placeholder-opacity-100
    focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring)]
    transition-colors
    ${disabled ? "opacity-50 cursor-not-allowed bg-gray-50" : "bg-white"}
    ${error ? "border-red-500 focus:ring-red-500" : ""}
    ${inputClassName}
  `;

  const labelClasses = `
    w-full min-h-[22px] text-[#252525] text-[18px] leading-[18px] 
    ${labelFont} tracking-normal opacity-100 block mb-[11px]
    ${labelClassName}
  `;

  const renderInput = () => {
    if (isTextarea) {
      return (
        <textarea
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          rows={rows}
          disabled={disabled}
          className={`${baseInputClasses} py-2 resize-none`}
          {...props}
        />
      );
    }

    if (isSelect) {
      return (
        <select
          name={name}
          value={value}
          onChange={onChange}
          disabled={disabled}
          className={`${baseInputClasses} h-[50px]`}
          {...props}
        >
          <option value="">{placeholder || "Select an option"}</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      );
    }

    return (
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        className={`${baseInputClasses} h-[50px]`}
        {...props}
      />
    );
  };

  return (
    <div className={className}>
      {label && (
        <label className={labelClasses}>
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}

      {renderInput()}

      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
    </div>
  );
};

export default Input;
