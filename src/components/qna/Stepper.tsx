'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useValidationStore } from '@/lib/store/validationStore';

interface Step {
  id: number;
  label: string;
  href: string;
}

interface StepperProps {
  steps: Step[];
}

export function Stepper({ steps }: StepperProps) {
  const pathname = usePathname();
  const stepErrors = useValidationStore((state) => state.stepErrors);

  // Determine current step
  let currentStep = 0;
  steps.forEach((step, index) => {
    if (pathname.includes(step.href.split('/').pop() || '')) {
      currentStep = index;
    }
  });

  return (
    <nav className="space-y-2">
      <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wide">
        Steps
      </h3>

      <div className="space-y-1">
        {steps.map((step, index) => {
          const stepNumber = step.id;
          const isActive = pathname.includes(step.href.split('/').pop() || '');
          const isCompleted = index < currentStep;

          const hasError = stepErrors[step.id] || false;

          return (
            <Link
              key={step.id}
              href={step.href}
              className={`block px-4 py-2 rounded-lg text-sm font-medium transition ${
                isActive
                  ? hasError
                    ? 'bg-red-100 text-red-900 border border-red-300'
                    : 'bg-blue-100 text-blue-900 border border-blue-300'
                  : hasError
                    ? 'bg-red-50 text-red-700 border border-red-200 hover:bg-red-100'
                    : isCompleted
                      ? 'text-slate-600 hover:bg-slate-100'
                      : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center gap-2">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    hasError
                      ? 'bg-red-600 text-white'
                      : isActive
                        ? 'bg-blue-600 text-white'
                        : isCompleted
                          ? 'bg-green-600 text-white'
                          : 'bg-slate-300 text-slate-700'
                  }`}
                >
                  {hasError ? '⚠' : isCompleted ? '✓' : stepNumber}
                </div>
                <span>{step.label}</span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Progress Indicator */}
      <div className="mt-6 pt-6 border-t border-slate-200">
        <div className="text-xs text-slate-600 mb-2">
          Progress: {currentStep} of {steps.length}
        </div>
        <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
          <div
            className="bg-blue-600 h-full rounded-full transition-all duration-300"
            style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
          />
        </div>
      </div>
    </nav>
  );
}
