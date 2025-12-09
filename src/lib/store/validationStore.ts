'use client';

/**
 * Validation Store - Zustand Store for Validation State Management
 * Manages validation state and dependencies between QNA steps
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type StepStatus = 'pristine' | 'valid' | 'warning' | 'invalid';

interface StepValidation {
  status: StepStatus;
  errorCount: number;
}

interface ValidationStore {
  // State: validation status for each step (1-7)
  steps: Record<number, StepValidation>;

  // Actions
  setStepStatus: (stepNumber: number, status: StepStatus) => void;
  setStepErrorCount: (stepNumber: number, errorCount: number) => void;
  
  // Mark dependent steps as warning (e.g., if step 1 changes, invalidate step 2+)
  invalidateDependentSteps: (changedStepNumber: number) => void;
  
  // Reset all validation state
  resetValidation: () => void;

  // Legacy methods for backwards compatibility
  stepErrors: Record<number, boolean>;
  setStepError: (stepNumber: number, hasError: boolean) => void;
  clearErrors: () => void;
}

// Dependencies: if step X changes, warn steps Y, Z, ...
const STEP_DEPENDENCIES: Record<number, number[]> = {
  1: [2, 3, 4, 5, 6, 7], // General Info affects all subsequent steps
  2: [3, 4, 5, 6, 7],    // Stack affects everything after
  3: [4, 5, 6, 7],       // Auth affects features, entities, API, tests
  4: [5, 6, 7],          // Features affect entities, API, tests
  5: [6, 7],             // Entities affect API, tests
  6: [7],                // API affects tests
  7: [],                 // Tests has no dependents
};

const defaultSteps: Record<number, StepValidation> = {
  1: { status: 'pristine', errorCount: 0 },
  2: { status: 'pristine', errorCount: 0 },
  3: { status: 'pristine', errorCount: 0 },
  4: { status: 'pristine', errorCount: 0 },
  5: { status: 'pristine', errorCount: 0 },
  6: { status: 'pristine', errorCount: 0 },
  7: { status: 'pristine', errorCount: 0 },
};

export const useValidationStore = create<
  ValidationStore,
  [['zustand/persist', ValidationStore]]
>(
  persist(
    (set, get) => ({
      steps: defaultSteps,
      stepErrors: {},

      setStepStatus: (stepNumber, status) => {
        set((state) => ({
          steps: {
            ...state.steps,
            [stepNumber]: {
              ...state.steps[stepNumber],
              status,
            },
          },
        }));
      },

      setStepErrorCount: (stepNumber, errorCount) => {
        set((state) => ({
          steps: {
            ...state.steps,
            [stepNumber]: {
              ...state.steps[stepNumber],
              errorCount,
            },
          },
        }));
      },

      invalidateDependentSteps: (changedStepNumber) => {
        const dependents = STEP_DEPENDENCIES[changedStepNumber] || [];
        
        set((state) => {
          const newSteps = { ...state.steps };
          
          dependents.forEach((stepNum) => {
            // Only change status if it was previously valid
            // If it's already invalid, keep the current status
            if (newSteps[stepNum].status === 'valid') {
              newSteps[stepNum] = {
                ...newSteps[stepNum],
                status: 'warning',
              };
            }
          });
          
          return { steps: newSteps };
        });
      },

      resetValidation: () => {
        set({ steps: defaultSteps, stepErrors: {} });
      },

      // Legacy methods for backwards compatibility
      setStepError: (stepNumber: number, hasError: boolean) => {
        set((state) => ({
          stepErrors: {
            ...state.stepErrors,
            [stepNumber]: hasError,
          },
        }));
      },

      clearErrors: () => {
        set({ stepErrors: {} });
      },
    }),
    {
      name: 'validation-store',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
