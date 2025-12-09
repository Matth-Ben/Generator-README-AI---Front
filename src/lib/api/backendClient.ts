/**
 * Backend Client - API Communication Layer
 * Handles all communication with the backend services
 */

import { ProjectSpec, IntegrityResult, TestsPlan } from '../types/project';

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';

export interface GenerateResponse {
  readme: string;
  integrity: IntegrityResult;
}

export interface ApiError {
  error: string;
}

/**
 * Generate README from project specification
 * @param project The project specification
 * @returns Generated README markdown and integrity result
 */
export async function generateReadme(
  project: ProjectSpec
): Promise<GenerateResponse> {
  try {
    const response = await fetch(`${BACKEND_URL}/api/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(project),
    });

    if (!response.ok) {
      const error = (await response.json()) as ApiError;
      throw new Error(error.error || 'Failed to generate README');
    }

    return await response.json() as GenerateResponse;
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : 'Unknown error generating README'
    );
  }
}

/**
 * Detect conflicts in project specification
 * @param project The project specification
 * @returns Integrity result with conflicts, warnings, and suggestions
 */
export async function detectConflicts(
  project: ProjectSpec
): Promise<IntegrityResult> {
  try {
    const response = await fetch(`${BACKEND_URL}/api/detect-conflicts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(project),
    });

    if (!response.ok) {
      const error = (await response.json()) as ApiError;
      throw new Error(error.error || 'Failed to detect conflicts');
    }

    return await response.json() as IntegrityResult;
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : 'Unknown error detecting conflicts'
    );
  }
}

/**
 * Generate test plan from project specification
 * @param project The project specification
 * @returns Test plan with unit, integration, E2E, and manual tests
 */
export async function generateTestsPlan(
  project: ProjectSpec
): Promise<TestsPlan> {
  try {
    const response = await fetch(`${BACKEND_URL}/api/tests-plan`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(project),
    });

    if (!response.ok) {
      const error = (await response.json()) as ApiError;
      throw new Error(error.error || 'Failed to generate test plan');
    }

    return await response.json() as TestsPlan;
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : 'Unknown error generating test plan'
    );
  }
}

/**
 * Check backend health
 * @returns true if backend is available
 */
export async function checkBackendHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${BACKEND_URL}/health`, {
      method: 'GET',
    });
    return response.ok;
  } catch {
    return false;
  }
}

/**
 * Get backend info
 * @returns Backend information
 */
export async function getBackendInfo(): Promise<Record<string, unknown>> {
  try {
    const response = await fetch(`${BACKEND_URL}/api/info`, {
      method: 'GET',
    });

    if (!response.ok) {
      throw new Error('Failed to get backend info');
    }

    return await response.json() as Record<string, unknown>;
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : 'Unknown error getting backend info'
    );
  }
}
