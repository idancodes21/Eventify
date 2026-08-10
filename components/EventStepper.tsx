interface StepperProps {
  steps: string[];
  currentStep: number; // 0-indexed: 0 = "Edit" is active
}

export function Stepper({ steps, currentStep }: StepperProps) {
  return (
    <div className="flex items-center w-full">
      {steps.map((step, index) => {
        const isActive = index === currentStep;
        const isCompleted = index < currentStep;
        const isDone = isActive || isCompleted;

        return (
          <div key={step} className="flex items-center flex-1 last:flex-none">
            {/* Dot + label */}
            <div className="flex flex-col items-center gap-2">
              <div
                className={`h-3 w-3 rounded-full border-2 ${
                  isDone
                    ? "bg-slate-900 border-slate-900"
                    : "bg-white border-gray-300"
                } ${isActive ? "ring-4 ring-slate-900/10" : ""}`}
              />
              <span
                className={`text-sm font-medium ${
                  isDone ? "text-slate-900" : "text-gray-400"
                }`}
              >
                {step}
              </span>
            </div>

            {/* Connecting line to next step */}
            {index < steps.length - 1 && (
              <div
                className={`h-[2px] flex-1 mx-2 ${
                  isCompleted ? "bg-slate-900" : "bg-gray-200"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}