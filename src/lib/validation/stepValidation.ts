'use client';

/**
 * Validation helpers for Q&A steps
 */

export interface ValidationError {
  field: string;
  message: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
}

// Step 1: General Information
export function validateStep1(projectName: string, summary: string): ValidationResult {
  const errors: ValidationError[] = [];

  if (!projectName || projectName.trim().length === 0) {
    errors.push({
      field: 'projectName',
      message: 'Project name is required',
    });
  } else if (projectName.trim().length < 3) {
    errors.push({
      field: 'projectName',
      message: 'Project name must be at least 3 characters',
    });
  }

  if (!summary || summary.trim().length === 0) {
    errors.push({
      field: 'summary',
      message: 'Project summary is required',
    });
  } else if (summary.trim().length < 10) {
    errors.push({
      field: 'summary',
      message: 'Summary must be at least 10 characters',
    });
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

// Step 2: Technology Stack
export function validateStep2(
  stackType: string,
  architecture: string,
  frontendFramework: string,
  backendFramework: string
): ValidationResult {
  const errors: ValidationError[] = [];

  if (!stackType) {
    errors.push({
      field: 'stackType',
      message: 'Stack type is required',
    });
  }

  if (!architecture) {
    errors.push({
      field: 'architecture',
      message: 'Architecture is required',
    });
  }

  if ((stackType === 'frontend' || stackType === 'fullstack') && !frontendFramework) {
    errors.push({
      field: 'frontendFramework',
      message: 'Frontend framework is required',
    });
  }

  if ((stackType === 'backend' || stackType === 'fullstack') && !backendFramework) {
    errors.push({
      field: 'backendFramework',
      message: 'Backend framework is required',
    });
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

// Step 3: Authentication
export function validateStep3(
  authEnabled: boolean,
  methods: string[],
  roles: string[]
): ValidationResult {
  const errors: ValidationError[] = [];

  if (authEnabled) {
    if (methods.length === 0) {
      errors.push({
        field: 'methods',
        message: 'At least one authentication method is required',
      });
    }

    if (roles.length === 0) {
      errors.push({
        field: 'roles',
        message: 'At least one role is required',
      });
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

// Step 4: Features
export function validateStep4(features: Array<{ name: string; description: string }>): ValidationResult {
  const errors: ValidationError[] = [];

  if (features.length === 0) {
    errors.push({
      field: 'features',
      message: 'At least one feature is required',
    });
  }

  // Validate each feature
  features.forEach((feature, idx) => {
    if (!feature.name || feature.name.trim().length === 0) {
      errors.push({
        field: `feature_${idx}_name`,
        message: `Feature ${idx + 1}: Name is required`,
      });
    }
    if (!feature.description || feature.description.trim().length === 0) {
      errors.push({
        field: `feature_${idx}_description`,
        message: `Feature ${idx + 1}: Description is required`,
      });
    }
  });

  return {
    isValid: errors.length === 0,
    errors,
  };
}

// Step 5: Entities
export function validateStep5(entities: Array<{ name: string; description: string }>): ValidationResult {
  const errors: ValidationError[] = [];

  if (entities.length === 0) {
    errors.push({
      field: 'entities',
      message: 'At least one entity is required',
    });
  }

  // Validate each entity
  entities.forEach((entity, idx) => {
    if (!entity.name || entity.name.trim().length === 0) {
      errors.push({
        field: `entity_${idx}_name`,
        message: `Entity ${idx + 1}: Name is required`,
      });
    }
    if (!entity.description || entity.description.trim().length === 0) {
      errors.push({
        field: `entity_${idx}_description`,
        message: `Entity ${idx + 1}: Description is required`,
      });
    }
  });

  return {
    isValid: errors.length === 0,
    errors,
  };
}

// Step 6: API
export function validateStep6(apiType: string): ValidationResult {
  const errors: ValidationError[] = [];

  if (!apiType) {
    errors.push({
      field: 'apiType',
      message: 'API type is required',
    });
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

// Step 7: Tests
export function validateStep7(
  unitTests: boolean,
  integrationTests: boolean,
  e2eTests: boolean,
  manualChecklists: boolean,
  frameworks: string[]
): ValidationResult {
  const errors: ValidationError[] = [];

  const hasAnyTest = unitTests || integrationTests || e2eTests || manualChecklists;
  if (!hasAnyTest) {
    errors.push({
      field: 'testTypes',
      message: 'Select at least one testing type',
    });
  }

  if (hasAnyTest && frameworks.length === 0) {
    errors.push({
      field: 'frameworks',
      message: 'Select at least one testing framework',
    });
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}
