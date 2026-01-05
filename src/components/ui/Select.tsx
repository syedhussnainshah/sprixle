import React from "react";

interface SelectOption {
  label: string;
  value: string;
  description?: string;
}

interface SelectProps {
  // Basic props
  name: string;
  value: string | string[];
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;

  // Display props
  label?: string;
  placeholder?: string;
  options: SelectOption[] | string[];

  // Validation props
  required?: boolean;
  disabled?: boolean;
  error?: string;

  // Multi-select props
  multiple?: boolean;
  size?: number;

  // Styling props
  className?: string;
  selectClassName?: string;

  // Additional props
  [key: string]: unknown;
}

const Select: React.FC<SelectProps> = ({
  name,
  value,
  onChange,
  label,
  placeholder = "Select an option",
  options = [],
  required = false,
  disabled = false,
  error,
  multiple = false,
  size,
  className = "",
  selectClassName = "",
  ...props
}) => {
  const baseSelectClasses = `
  w-full border border-[#D9D9D9] rounded-[10px] px-4 pr-12 text-base text-[#1A232E]
  focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring)] 
  opacity-100 transition-colors appearance-none
  ${disabled ? "opacity-50 cursor-not-allowed bg-gray-50" : "bg-white"}
  ${error ? "border-red-500 focus:ring-red-500" : ""}
  ${selectClassName}
`;

  const labelClasses = `
    w-full min-h-[22px] text-[#252525] text-[18px] leading-[18px] 
    font-medium tracking-normal opacity-100 block mb-2
  `;

  // Convert string array options to SelectOption format
  const normalizedOptions: SelectOption[] = options.map((option) => {
    if (typeof option === "string") {
      return { label: option, value: option };
    }else if (typeof option === "object" && "label" in option && "value" in option) {
      return option as SelectOption;
    }

    return option;
  });

  // Track open/close state
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <div className={className}>
      {label && (
        <label className={labelClasses}>
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}

      <div className="relative">
        <select
          name={name}
          value={value}
          onChange={onChange}
          disabled={disabled}
          multiple={multiple}
          size={size}
          className={`${baseSelectClasses} ${multiple ? "py-2" : "h-[50px]"}`}
          onClick={() => setIsOpen(!isOpen)}
          onBlur={() => setIsOpen(false)}
          {...props}
        >
          {!multiple && <option value="">{placeholder}</option>}
          {normalizedOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        {/* Custom dropdown icon */}
        <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
          {isOpen ? (
            // Upward arrow
            <svg
              className="w-5 h-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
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
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          )}
        </div>
      </div>

      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
    </div>
  );
};

export default Select;
