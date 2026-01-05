import React from "react";

type Step = {
  id: number;
  title: string;
  description?: string;
};

type StepperProps = {
  steps: Step[];
  currentStep: number;
};

const Stepper: React.FC<StepperProps> = ({ steps, currentStep }) => {
  return (
    <>
      {/* Progress Indicator */}
      <div className="flex justify-center mb-8 px-2">
        <div className="flex flex-wrap gap-2 ">
          {steps.map((step) => (
            <div
              key={step.id}
              className="flex items-center gap-2 flex-shrink-0 max-w-full"
            >
              <div
                className={`w-8 h-8 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs sm:text-sm font-medium ${
                  step.id < currentStep
                    ? "bg-[#7591B0] text-white"
                    : step.id === currentStep
                    ? "bg-[#7591B0] text-white"
                    : "text-gray-600 border-7 border-[#C9C9C9] bg-white"
                }`}
              >
                {step.id < currentStep ? (
                  <svg
                    width="16"
                    height="12"
                    viewBox="0 0 16 12"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="sm:w-4 sm:h-3"
                  >
                    <path
                      d="M0 6.5105L5.47909 12L16 1.48955L14.4895 0L5.47909 9L1.48954 5.01045L0 6.5105Z"
                      fill="white"
                    />
                  </svg>
                ) : (
                  <span className="text-xs sm:text-sm font-medium text-gray-600 leading-[28px] tracking-normal">
                    {/* {step.id} */}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`text-xs sm:text-sm font-medium leading-[28px] tracking-normal ${
                    step.id < currentStep ? "text-[#000000]" : "text-[#C9C9C9]"
                  }`}
                >
                  Step {step.id}
                </span>
                {step.id !== steps.length && (
                  <div
                    className={`h-0.5 w-8 sm:w-12 ${
                      step.id < currentStep ? "bg-[#000000]" : "bg-gray-200"
                    }`}
                  />
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="text-center mb-8 ">
        <span className="text-sm font-medium text-gray-600">
          Step {currentStep} of {steps.length}: {steps[currentStep - 1]?.title}
        </span>
      </div>
    </>
  );
};

export default Stepper;
