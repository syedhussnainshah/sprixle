import React from "react";

interface CheckboxSectionProps {
  // Basic props
  name: string;
  value: string[];
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;

  // Display props
  title: string;
  description?: string;
  options: { label: string; value: string }[];

  // Validation props
  required?: boolean;
  disabled?: boolean;
  error?: string;

  // Layout props
  columns?: 1 | 2 | 3 | 4;

  // Styling props
  className?: string;
  containerClassName?: string;
  titleClassName?: string;
  checkboxClassName?: string;

  // Additional props
  [key: string]: unknown;
}

const CheckboxSection: React.FC<CheckboxSectionProps> = ({
  name,
  value,
  onChange,
  title,
  description,
  options,
  required = false,
  disabled = false,
  error,
  columns = 2,
  containerClassName = "",
  titleClassName = "",
  checkboxClassName = "",
  ...props
}) => {
  const gridClasses = {
    1: "grid-cols-1",
    2: "grid-cols-1 md:grid-cols-2",
    3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-1 md:grid-cols-2 lg:grid-cols-4",
  };

  const defaultTitleClasses = `
    w-full min-h-[19px] text-[16px] leading-[16px] font-medium 
    tracking-normal text-[#252525] opacity-100
  `;

  const defaultContainerClasses = `
    w-full min-h-[173px] border border-[#D9D9D9] rounded-[10px] 
    opacity-100 flex flex-col justify-center gap-4 p-8
  `;

  return (
    <div className={`${defaultContainerClasses} ${containerClassName}`}>
      <h4 className={`${defaultTitleClasses} ${titleClassName}`}>
        {title} {required && <span className="text-red-500">*</span>}
      </h4>

      {description && (
        <p className="text-[14px] leading-none font-medium text-gray-600 opacity-100 mb-2">
          {description}
        </p>
      )}

      <div className={`grid ${gridClasses[columns]} gap-6`}>
        {options.map((option) => (
          <label
            key={option.value}
            className={`flex items-center space-x-2 cursor-pointer ${
              disabled ? "cursor-not-allowed" : ""
            } ${checkboxClassName}`}
          >
            <div className="w-[20px] h-[20px]">
              <input
                type="checkbox"
                name={name}
                value={option.value}
                checked={value.includes(option.value)}
                onChange={onChange}
                disabled={disabled}
                className="w-[19px] h-[19px] rounded-xl border border-[#252525] opacity-100 accent-[#252525]"
                {...props}
              />
            </div>

            <span className="min-h-[19px] text-[16px] leading-[16px] font-medium tracking-[-0.02em] text-[#252525] opacity-100 flex items-center">
              {option.label}
            </span>
          </label>
        ))}
      </div>

      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
    </div>
  );
};

export default CheckboxSection;
