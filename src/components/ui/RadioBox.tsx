import React from "react";

interface RadioBoxOption {
  label: string;
  value: string;
  description?: string;
}

interface RadioBoxProps {
  // Basic props
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  options: RadioBoxOption[];

  // Display props
  label?: string;
  description?: string;

  // Validation props
  required?: boolean;
  disabled?: boolean;
  error?: string;

  // Layout props
  columns?: number;
  gap?: number;

  // Styling props
  className?: string;
  optionClassName?: string;
  borderColor?: string;

  // Additional props
  labelFont?: string;
  [key: string]: unknown;
  labelTextSize?: string;
}

const RadioBox: React.FC<RadioBoxProps> = ({
  name,
  value,
  onChange,
  options = [],
  label,
  description,
  required = false,
  disabled = false,
  error,
  columns = 2,
  gap = 2,
  className = "",
  optionClassName = "",
  borderColor = "border-gray-300",
  labelFont = "font-medium",
  labelTextSize = "text-[22px]",
  checkedColor = "checked:bg-[#273445]",
  focusedRingColor = "focus:ring-[#273445]",
  ...props
}) => {
  const containerClasses = `grid grid-cols-1 md:grid-cols-${columns} gap-${gap} mt-6`;

  const optionClasses = `
    flex items-center space-x-3  border rounded-lg cursor-pointer hover:bg-gray-50
    ${borderColor}
    ${disabled ? "opacity-50 cursor-not-allowed" : ""}
    ${optionClassName}
  `;

  const labelClasses = `
    font-inter w-full min-h-[22px] text-[#252525] leading-[22px]
     block mb-2 ${labelFont} ${labelTextSize}
  `;

  return (
    <div className={className}>
      <div className="flex flex-col gap-4.5 mb-5">
        {label && (
          <label className={labelClasses}>
            {label} {required && <span className="text-red-500">*</span>}
          </label>
        )}

        {description && (
          <p className="text-[18px]  leading-[18px] font-medium text-[#252525]  font-inter">
            {description}
          </p>
        )}
      </div>

      <div className={containerClasses}>
        {options.map((option) => (
          <label key={option.value} className={optionClasses} {...props}>
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={onChange}
              disabled={disabled}
              className={`
                appearance-none w-4 h-4 rounded-full border border-gray-400 checked:border-white
                focus:outline-none focus:ring-2
                disabled:opacity-50 disabled:cursor-not-allowed
                ${checkedColor}
                ${focusedRingColor}
              `}
            />
            <div className="flex-1">
              <div className="font-inter w-full min-h-[22px] text-[#252525] text-[18px] leading-[18px] font-normal block">
                {option.label}
              </div>
              {option.description && (
                <div className="text-[16px] leading-[16px] tracking-[-0.01em] text-[#929292] font-normal font-inter">
                  {option.description}
                </div>
              )}
            </div>
          </label>
        ))}
      </div>

      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
    </div>
  );
};

export default RadioBox;
