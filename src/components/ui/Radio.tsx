import React from "react";

interface RadioOption {
  label: string;
  value: string;
  description?: string;
}

interface RadioProps {
  // Basic props
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  options: RadioOption[];

  // Display props
  label?: string;
  description?: string;

  // Validation props
  required?: boolean;
  disabled?: boolean;
  error?: string;

  // Layout props
  layout?: "vertical" | "horizontal" | "grid";
  columns?: number;
  design?: "design1" | "design2";

  // Styling props
  className?: string;
  optionClassName?: string;
  borderColor?: string;

  // Additional props
  [key: string]: unknown;
}

const Radio: React.FC<RadioProps> = ({
  name,
  value,
  onChange,
  options = [],
  label,
  description,
  required = false,
  disabled = false,
  error,
  layout = "vertical",
  columns = 2,
  design = "design1",
  className = "",
  optionClassName = "",
  borderColor = "border-gray-300",
  ...props
}) => {
  const containerClasses = `
    ${layout === "horizontal" ? "flex flex-wrap gap-4" : ""}
    ${layout === "grid" ? `grid grid-cols-1 md:grid-cols-${columns} gap-5` : ""}
    ${layout === "vertical" ? "space-y-3" : ""}
  `;

  const optionClasses = `
    flex items-center  space-x-3  p-4 border rounded-lg cursor-pointer hover:bg-gray-50
    ${borderColor}
    ${disabled ? "opacity-50 cursor-not-allowed" : ""}
    ${optionClassName}
  `;

  const optionClassesDesign2 = `
    flex flex-col items-center text-center p-4 border rounded-lg cursor-pointer hover:bg-gray-50
    ${borderColor}
    ${disabled ? "opacity-50 cursor-not-allowed" : ""}
    ${optionClassName}
  `;

  const labelClasses = `
    font-inter w-full min-h-[22px] text-[#252525] text-[22px] leading-[22px]
    font-medium block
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
          <label 
            key={option.value} 
            className={design === "design2" ? optionClassesDesign2 : optionClasses} 
            {...props}
          >
            {design === "design2" ? (
              // Design 2: Centered radio button with title and description below
              <>
                <input
                  type="radio"
                  name={name}
                  value={option.value}
                  checked={value === option.value}
                  onChange={onChange}
                  disabled={disabled}
                  className={`
                    appearance-none w-4 h-4 rounded-full border border-gray-400
                    checked:bg-[#273445] checked:border-white
                    focus:outline-none focus:ring-2 focus:ring-[#273445]
                    disabled:opacity-50 disabled:cursor-not-allowed
                    mb-3
                  `}
                />
                <div className="flex flex-col items-center">
                  <div className="font-inter w-full min-h-[22px] text-[#252525] text-[18px] leading-[18px] font-medium block text-center mb-2">
                    {option.label}
                  </div>
                  {option.description && (
                    <div className="text-[16px] leading-[16px] tracking-[-0.01em] text-[#929292] font-normal font-inter text-center">
                      {option.description}
                    </div>
                  )}
                </div>
              </>
            ) : (
              // Design 1: Original layout (radio button on left, content on right)
              <>
                <input
                  type="radio"
                  name={name}
                  value={option.value}
                  checked={value === option.value}
                  onChange={onChange}
                  disabled={disabled}
                  className={`
                    appearance-none w-4 h-4 rounded-full border border-gray-400
                    checked:bg-[#273445] checked:border-white
                    focus:outline-none focus:ring-2 focus:ring-[#273445]
                    disabled:opacity-50 disabled:cursor-not-allowed
                  `}
                />
                <div className="flex-1">
                  <div
                    className="font-inter w-full min-h-[22px] text-[#252525] text-[18px] leading-[18px]
                     font-medium block ">
                    {option.label}
                  </div>
                  {option.description && (
                    <div className="text-[16px] leading-[16px] tracking-[-0.01em] text-[#929292] font-normal font-inter">
                      {option.description}
                    </div>
                  )}
                </div>
              </>
            )}
          </label>
        ))}
      </div>

      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
    </div>
  );
};

export default Radio;
