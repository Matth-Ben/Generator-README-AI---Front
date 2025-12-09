'use client';

/**
 * Validation Store - Zustand store for step validation states
 */

import { create } from 'zustand';

interface StepValidationState {
  stepErrors: Record<number, boolean>; // step number -> has errors
  setStepError: (stepNumber: number, hasError: boolean) => void;
  clearErrors: () => void;
}

export const useValidationStore = create<StepValidationState>((set) => ({
  stepErrors: {},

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
}));
