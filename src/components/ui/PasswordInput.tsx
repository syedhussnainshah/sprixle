"use client";
import React, { useState, useEffect } from "react";

interface PasswordInputProps {
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  label?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  className?: string;
  showStrengthIndicator?: boolean;
}

interface PasswordStrength {
  score: number;
  label: string;
  color: string;
  percentage: number;
}

const PasswordInput: React.FC<PasswordInputProps> = ({
  name,
  value,
  onChange,
  label = "Password",
  placeholder = "Password",
  required = false,
  disabled = false,
  error,
  className = "",
  showStrengthIndicator = true,
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [strength, setStrength] = useState<PasswordStrength>({
    score: 0,
    label: "Weak",
    color: "bg-red-500",
    percentage: 0,
  });

  const calculatePasswordStrength = (password: string): PasswordStrength => {
    if (!password) {
      return {
        score: 0,
        label: "Very Weak",
        color: "bg-red-500",
        percentage: 0,
      };
    }

    let score = 0;
    const length = password.length;

    const hasLowercase = /[a-z]/.test(password);
    const hasUppercase = /[A-Z]/.test(password);
    const hasNumber = /\d/.test(password);
    const hasSymbol = /[^A-Za-z0-9]/.test(password);
    const hasMixedCase = hasLowercase && hasUppercase;

    // Length score
    if (length >= 8) score += 1;
    if (length >= 12) score += 1;
    if (length >= 16) score += 1;

    // Variety score
    if (hasLowercase) score += 1;
    if (hasUppercase) score += 1;
    if (hasNumber) score += 1;
    if (hasSymbol) score += 1;
    if (hasMixedCase) score += 1;

    let label = "Very Weak";
    let color = "bg-red-500";
    const percentage = (score / 8) * 100;

    if (score <= 2) {
      label = "Very Weak";
      color = "bg-red-500";
    } else if (score <= 4) {
      label = "Weak";
      color = "bg-yellow-500";
    } else if (score <= 5) {
      label = "Fair";
      color = "bg-yellow-600";
    } else if (score <= 6) {
      label = "Good";
      color = "bg-blue-500";
    } else {
      label = "Strong";
      color = "bg-green-500";
    }

    return {
      score,
      label,
      color,
      percentage: Math.min(100, percentage),
    };
  };

  useEffect(() => {
    if (showStrengthIndicator) {
      setStrength(calculatePasswordStrength(value));
    }
  }, [value, showStrengthIndicator]);

  return (
    <div className={className}>
      {label && (
        <label
          htmlFor={name}
          className="block text-[#1A232E] text-sm font-semibold mb-1">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}

      <div className="relative">
        {/* Lock Icon */}
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
          <svg width="20" height="20" fill="none" viewBox="0 0 24 24">
            <rect
              x="3"
              y="11"
              width="18"
              height="9"
              rx="2"
              stroke="#6B8FBF"
              strokeWidth="1.5"
            />
            <path
              d="M7 11V7a5 5 0 1110 0v4"
              stroke="#6B8FBF"
              strokeWidth="1.5"
            />
          </svg>
        </span>

        {/* Password Input */}
        <input
          type={showPassword ? "text" : "password"}
          id={name}
          name={name}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          required={required}
          disabled={disabled}
          className="w-full pl-10 pr-10 py-3 border border-[#D1D5DB] rounded-lg text-[#1A232E] placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#6B8FBF] disabled:opacity-50"
        />

        {/* Toggle Password Visibility */}
        <button
          type="button"
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
          onClick={() => setShowPassword((prev) => !prev)}
          tabIndex={-1}
          disabled={disabled}>
          {showPassword ? (
            // Eye-off SVG
            <svg width="20" height="20" fill="none" viewBox="0 0 24 24">
              <path
                d="M17.94 17.94A10.06 10.06 0 012 12s3.64-7 10-7c2.03 0 3.87.5 5.44 1.36M22 12s-3.64 7-10 7c-1.13 0-2.21-.13-3.22-.36M9.88 9.88A3 3 0 1112 15a3 3 0 01-2.12-5.12z"
                stroke="#6B8FBF"
                strokeWidth="1.5"
              />
              <path d="M1 1l22 22" stroke="#6B8FBF" strokeWidth="1.5" />
            </svg>
          ) : (
            // Eye SVG
            <svg width="20" height="20" fill="none" viewBox="0 0 24 24">
              <ellipse
                cx="12"
                cy="12"
                rx="10"
                ry="7"
                stroke="#6B8FBF"
                strokeWidth="1.5"
              />
              <circle
                cx="12"
                cy="12"
                r="3"
                stroke="#6B8FBF"
                strokeWidth="1.5"
              />
            </svg>
          )}
        </button>
      </div>

      {/* Password Strength Indicator */}
      {showStrengthIndicator && value && (
        <div className="mt-2">
          {/* Strength Bar */}
          <div className="w-full h-2 rounded-full overflow-hidden">
            <ul className="flex items-center gap-2">
              <li
                className={`w-full h-2  rounded-full ${
                  strength.percentage >= 25 ? "bg-[#7591B0]" : "bg-[#CBD5E1]"
                }`}></li>
              <li
                className={`w-full h-2 rounded-full ${
                  strength.percentage >= 50 ? "bg-[#7591B0]" : "bg-[#CBD5E1]"
                }`}></li>
              <li
                className={`w-full h-2  rounded-full ${
                  strength.percentage >= 75 ? "bg-[#7591B0]" : "bg-[#CBD5E1]"
                }`}></li>
              <li
                className={`w-full h-2  rounded-full ${
                  strength.percentage >= 100 ? "bg-[#7591B0]" : "bg-[#CBD5E1]"
                }`}></li>
            </ul>
          </div>

          {/* Strength Text */}
          <p className="text-sm text-[#1A232E] mt-1">
            Password strength:{" "}
            <span className="font-medium">{strength.label}</span>
          </p>
        </div>
      )}

      {/* Error Message */}
      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
    </div>
  );
};

export default PasswordInput;
