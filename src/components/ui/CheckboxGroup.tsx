import React from "react";

interface CheckboxGroupProps {
  // Basic props
  name: string;
  value: string[];
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;

  // Display props
  label?: string;
  subtitle?: string;
  description?: string;
  options: { label: string; value: string; description?: string }[];

  // Validation props
  required?: boolean;
  disabled?: boolean;
  error?: string;

  // Layout props
  columns?: 1 | 2 | 3 | 4;
  maxHeight?: string;
  width?: string;
  showScrollbar?: boolean;

  // Styling props
  className?: string;
  containerClassName?: string;
  checkboxClassName?: string;
  borderColor?: string;
  labelFont?: string;
  containerPadding?: string;
  gap?: string;
}

const CheckboxGroup: React.FC<CheckboxGroupProps> = ({
  name,
  value,
  onChange,
  label,
  subtitle,
  description,
  options,
  required = false,
  disabled = false,
  error,
  columns = 2,
  maxHeight = "min-h-[411px]",
  showScrollbar = true,
  className = "",
  containerClassName = "",
  checkboxClassName = "",
  borderColor = "border-[#D9D9D9]",
  labelFont = "font-medium",
  containerPadding = "p-3",
  gap = "gap-6",
  ...props
}) => {
  const gridClasses = {
    1: "grid-cols-1",
    2: "grid-cols-1 md:grid-cols-2",
    3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-1 md:grid-cols-2 lg:grid-cols-4",
  };

  const labelClasses = `
    w-full min-h-[22px] text-[#252525] text-[22px] leading-[18px] 
     ${labelFont} tracking-normal opacity-100 block  flex flex-col gap-2
  `;

  const containerClasses = `
    flex flex-wrap gap-5 ${maxHeight} 
    ${showScrollbar ? "overflow-y-auto" : ""} 
    border ${borderColor} rounded-md ${containerPadding} 
    ${containerClassName}

  `;

  return (
    <div className={className}>
      {label && (
        <label className={labelClasses}>
          <span>
            {label} {required && <span className="text-red-500">*</span>}
          </span>
          {subtitle && (
            <h3 className="w-full text-[#6B7280] min-h-[19px] text-[16px] leading-[16px] font-medium tracking-[-0.02em] opacity-100">
              {subtitle}
            </h3>
          )}
        </label>
      )}

      {description && (
        <p className="text-[16px] leading-none font-medium text-gray-600 font-inter tracking-[-0.02em] opacity-100 mb-2">
          {description}
        </p>
      )}

      <div className={containerClasses}>
        <div className={`grid ${gridClasses[columns]} ${gap}  w-full`}>
          {options.map((option) => (
            <label
              key={option.value}
              className={`flex items-start space-x-2 w-full cursor-pointer ${
                disabled ? "cursor-not-allowed" : ""
              } ${checkboxClassName}`}>
              <input
                type="checkbox"
                name={name}
                value={option.value}
                checked={value.includes(option.value)}
                onChange={onChange}
                disabled={disabled}
                className="w-[19px] h-[19px] rounded-xl border border-[#252525] opacity-100 accent-[#252525]  flex-shrink-0"
                {...props}
              />
              <div className="flex flex-col">
                <span className="min-h-[19px] text-[16px] leading-[16px] font-medium tracking-[-0.02em] text-[#252525] opacity-100">
                  {option.label}
                </span>
                {option.description && (
                  <span className="text-[14px] leading-[16px] text-[#929292] font-normal mt-1">
                    {option.description}
                  </span>
                )}
              </div>
            </label>
          ))}
        </div>
      </div>

      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
    </div>
  );
};

export default CheckboxGroup;
