import React from "react";

interface LoaderProps {
  title?: string;
  message?: string;
  size?: "sm" | "md" | "lg";
  showProgress?: boolean;
  overlay?: boolean;
  spinnerColor?: string;
  backgroundColor?: string;
  textColor?: string;
  className?: string;
}

export const Loader: React.FC<LoaderProps> = ({
  title = "Logging you out...",
  message = "Please wait while we securely sign you out",
  size = "md",
  showProgress = true,
  overlay = true,
  spinnerColor = "#7591B0",
  backgroundColor = "white",
  textColor = "gray-900",
  className = "",
}) => {
  const sizeClasses = {
    sm: "min-w-[250px] p-6",
    md: "min-w-[300px] p-8",
    lg: "min-w-[400px] p-10",
  };

  const spinnerSizes = {
    sm: "w-12 h-12 border-3",
    md: "w-16 h-16 border-4",
    lg: "w-20 h-20 border-4",
  };

  const textSizes = {
    sm: "text-sm",
    md: "text-base",
    lg: "text-lg",
  };

  return (
    <div
      className={`${
        overlay
          ? "fixed inset-0 z-[9999] bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center"
          : "flex items-center justify-center"
      } ${className}`}>
      <div
        className={`bg-${backgroundColor} rounded-2xl flex flex-col items-center justify-center shadow-2xl ${sizeClasses[size]}`}>
        {/* Loading Spinner */}
        <div className="relative">
          <div
            className={`${spinnerSizes[size]} border-[${spinnerColor}] border-opacity-20 rounded-full animate-spin`}>
            <div
              className={`absolute top-0 left-0 ${spinnerSizes[size]} border-4 border-transparent border-t-[${spinnerColor}] rounded-full animate-spin`}></div>
          </div>
        </div>

        {/* Loading Text */}
        <div className="mt-6 text-center">
          <h3
            className={`font-semibold text-${textColor} mb-2 ${textSizes[size]}`}>
            {title}
          </h3>
          {message && (
            <p
              className={`text-gray-600 ${
                size === "sm" ? "text-xs" : "text-sm"
              }`}>
              {message}
            </p>
          )}
        </div>

        {/* Progress Animation */}
        {showProgress && (
          <div className="w-full mt-6">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-[#7591B0] h-2 rounded-full animate-pulse"
                style={{
                  animation: "loading-progress 2s ease-in-out infinite",
                }}></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Pre-styled variants for common use cases
export const LogoutLoader: React.FC<Partial<LoaderProps>> = (props) => (
  <Loader
    title="Logging you out..."
    message="Please wait while we securely sign you out"
    size="md"
    showProgress={true}
    overlay={true}
    {...props}
  />
);

export const LoadingLoader: React.FC<Partial<LoaderProps>> = (props) => (
  <Loader
    title="Loading..."
    message="Please wait while we load your content"
    size="md"
    showProgress={true}
    overlay={true}
    {...props}
  />
);

export const SavingLoader: React.FC<Partial<LoaderProps>> = (props) => (
  <Loader
    title="Saving..."
    message="Please wait while we save your changes"
    size="md"
    showProgress={true}
    overlay={true}
    {...props}
  />
);

export const ProcessingLoader: React.FC<Partial<LoaderProps>> = (props) => (
  <Loader
    title="Processing..."
    message="Please wait while we process your request"
    size="md"
    showProgress={true}
    overlay={true}
    {...props}
  />
);

export default Loader;
