import React from "react";

interface CheckboxProps {
  // Basic props
  name: string;
  checked: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  value?: string;
  
  // Display props
  label?: string;
  description?: string;
  
  // Validation props
  required?: boolean;
  disabled?: boolean;
  error?: string;
  
  // Variant props
  variant?: "checkbox" | "toggle" | "radio";
  size?: "sm" | "md" | "lg";
  
  // Styling props
  className?: string;
  labelClassName?: string;
  // Additional props
  [key: string]: unknown;
}

const Checkbox: React.FC<CheckboxProps> = ({
  name,
  checked,
  onChange,
  value,
  label,
  description,
  required = false,
  disabled = false,
  error,
  variant = "checkbox",
  size = "md",
  className = "",
  labelClassName = "",
  ...props
}) => {
  const sizeClasses = {
    sm: "w-4 h-4",
    md: "w-5 h-5",
    lg: "w-6 h-6",
  };

  const toggleClasses = {
    sm: "w-9 h-5",
    md: "w-11 h-6",
    lg: "w-14 h-7",
  };

  const renderCheckbox = () => {
    if (variant === "toggle") {
      return (
        <label className={`relative inline-flex items-center cursor-pointer ${disabled ? "cursor-not-allowed" : ""}`}>
          <input
            type="checkbox"
            name={name}
            checked={checked}
            onChange={onChange}
            value={value}
            disabled={disabled}
            className="sr-only peer"
            {...props}
          />
          <div className={`
            ${toggleClasses[size]} bg-gray-200 peer-focus:outline-none peer-focus:ring-4 
            peer-focus:ring-transparent rounded-full peer peer-checked:after:translate-x-full 
            peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] 
            after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full 
            after:transition-all peer-checked:bg-[var(--focus-ring)]
            ${disabled ? "opacity-50" : ""}
          `}></div>
        </label>
      );
    }

    if (variant === "radio") {
      return (
        <label className={`flex items-center space-x-2 cursor-pointer ${disabled ? "cursor-not-allowed" : ""}`}>
          <input
            type="radio"
            name={name}
            checked={checked}
            onChange={onChange}
            value={value}
            disabled={disabled}
            className={`${sizeClasses[size]} rounded-xl border border-[#252525] opacity-100 accent-[#252525]`}
            {...props}
          />
          <span className={`min-h-[19px] text-[16px] leading-[16px] font-medium tracking-[-0.02em] text-[#252525] opacity-100 ${labelClassName}`}>
            {label}
          </span>
        </label>
      );
    }

    // Default checkbox
    return (
      <label className={`flex items-center space-x-2 cursor-pointer ${disabled ? "cursor-not-allowed" : ""}`}>
        <input
          type="checkbox"
          name={name}
          checked={checked}
          onChange={onChange}
          value={value}
          disabled={disabled}
          className={`${sizeClasses[size]} rounded-xl border border-[#252525] opacity-100 accent-[#252525]`}
          {...props}
        />
        <span className={`min-h-[19px] text-[16px] leading-[16px] font-medium tracking-[-0.02em] text-[#252525] opacity-100 ${labelClassName}`}>
          {label}
        </span>
      </label>
    );
  };

  return (
    <div className={className}>
      {variant === "toggle" && (label || description) && (
        <div className="flex items-center justify-between">
          <div className="flex flex-col gap-2">
            {label && (
              <label className="block text-[18px] font-medium leading-none text-black font-inter opacity-100">
                {label} {required && <span className="text-red-500">*</span>}
              </label>
            )}
            {description && (
              <span className="text-[16px] leading-none font-medium text-gray-600 font-inter tracking-[-0.02em] opacity-100">
                {description}
              </span>
            )}
          </div>
          {renderCheckbox()}
        </div>
      )}
      
      {variant !== "toggle" && renderCheckbox()}
      
      {error && (
        <p className="text-red-500 text-sm mt-1">{error}</p>
      )}
    </div>
  );
};

export default Checkbox; 