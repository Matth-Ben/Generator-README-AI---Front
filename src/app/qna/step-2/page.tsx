'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';
import { useProjectStore } from '@/lib/store/projectStore';
import { useValidationStore } from '@/lib/store/validationStore';
import { validateStep2 } from '@/lib/validation/stepValidation';
import { useRouter } from 'next/navigation';

const STACK_TYPES = [
  { id: 'frontend', label: 'Frontend' },
  { id: 'backend', label: 'Backend' },
  { id: 'fullstack', label: 'Full Stack' },
];

const ARCHITECTURES = [
  { id: 'monolith', label: 'Monolith' },
  { id: 'microservices', label: 'Microservices' },
  { id: 'serverless', label: 'Serverless' },
  { id: 'event-driven', label: 'Event-Driven' },
];

const FRAMEWORKS = {
  frontend: ['React', 'Vue', 'Angular', 'Svelte', 'Next.js'],
  backend: ['Express', 'Fastify', 'Django', 'Flask', 'Spring'],
};

const DATABASES = ['PostgreSQL', 'MongoDB', 'Redis', 'MySQL', 'None'];

export default function Step2Page() {
  const router = useRouter();
  const { project, updateStack } = useProjectStore();
  const { setStepStatus, invalidateDependentSteps } = useValidationStore();
  
  const [stackType, setStackType] = useState<string>(project.stack.type);
  const [architecture, setArchitecture] = useState<string>(project.stack.architecture);
  const [frontendFramework, setFrontendFramework] = useState<string>(
    project.stack.frontend.framework || ''
  );
  const [backendFramework, setBackendFramework] = useState<string>(
    project.stack.backend.framework || ''
  );
  const [database, setDatabase] = useState<string>(project.stack.database.type || 'None');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showErrorAlert, setShowErrorAlert] = useState(false);

  const handleStackTypeChange = (type: string) => {
    setStackType(type);
    invalidateDependentSteps(2); // Mark steps 3-7 as warning
  };

  const handleArchitectureChange = (arch: string) => {
    setArchitecture(arch);
    invalidateDependentSteps(2); // Mark steps 3-7 as warning
  };

  const handleFrontendFrameworkChange = (fw: string) => {
    setFrontendFramework(fw);
    invalidateDependentSteps(2); // Mark steps 3-7 as warning
  };

  const handleBackendFrameworkChange = (fw: string) => {
    setBackendFramework(fw);
    invalidateDependentSteps(2); // Mark steps 3-7 as warning
  };

  const handleDatabaseChange = (db: string) => {
    setDatabase(db);
    invalidateDependentSteps(2); // Mark steps 3-7 as warning
  };

  const handleNext = () => {
    const validation = validateStep2(stackType, architecture, frontendFramework, backendFramework);

    if (!validation.isValid) {
      const errorMap: Record<string, string> = {};
      validation.errors.forEach((err) => {
        errorMap[err.field] = err.message;
      });
      setErrors(errorMap);
      setShowErrorAlert(true);
      setStepStatus(2, 'invalid');
      return;
    }

    setStepStatus(2, 'valid');
    setErrors({});
    setShowErrorAlert(false);

    updateStack({
      type: stackType as 'frontend' | 'backend' | 'fullstack',
      architecture: architecture as 'monolith' | 'microservices' | 'serverless' | 'event-driven',
      frontend: {
        ...project.stack.frontend,
        framework: frontendFramework,
      },
      backend: {
        ...project.stack.backend,
        framework: backendFramework,
      },
      database: {
        ...project.stack.database,
        type: database === 'None' ? null : database,
      },
    });

    router.push('/qna/step-3');
  };

  return (
    <div className="space-y-6">
      {/* Error Alert */}
      {showErrorAlert && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Validation Errors</AlertTitle>
          <AlertDescription>
            <ul className="mt-2 ml-2 list-disc space-y-1">
              {Object.values(errors).map((error, index) => (
                <li key={index}>{error}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Technologies Stack</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Stack Type */}
          <div className="space-y-3">
            <Label className="font-semibold">Stack Type</Label>
            <div className="grid grid-cols-3 gap-2">
              {STACK_TYPES.map((type) => (
                <button
                  key={type.id}
                  onClick={() => handleStackTypeChange(type.id)}
                  className={`p-3 rounded border-2 transition ${
                    stackType === type.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          {/* Architecture */}
          <div className="space-y-3">
            <Label className="font-semibold">Architecture</Label>
            <div className="grid grid-cols-2 gap-2">
              {ARCHITECTURES.map((arch) => (
                <button
                  key={arch.id}
                  onClick={() => handleArchitectureChange(arch.id)}
                  className={`p-3 rounded border-2 transition ${
                    architecture === arch.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {arch.label}
                </button>
              ))}
            </div>
          </div>

          {/* Frontend Framework */}
          {(stackType === 'frontend' || stackType === 'fullstack') && (
            <div className="space-y-3">
              <Label htmlFor="frontend-framework" className="font-semibold">
                Frontend Framework
              </Label>
              <select
                id="frontend-framework"
                value={frontendFramework}
                onChange={(e) => handleFrontendFrameworkChange(e.target.value)}
                className="w-full px-3 py-2 border rounded-md border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select a framework...</option>
                {FRAMEWORKS.frontend.map((fw) => (
                  <option key={fw} value={fw}>
                    {fw}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Backend Framework */}
          {(stackType === 'backend' || stackType === 'fullstack') && (
            <div className="space-y-3">
              <Label htmlFor="backend-framework" className="font-semibold">
                Backend Framework
              </Label>
              <select
                id="backend-framework"
                value={backendFramework}
                onChange={(e) => handleBackendFrameworkChange(e.target.value)}
                className="w-full px-3 py-2 border rounded-md border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select a framework...</option>
                {FRAMEWORKS.backend.map((fw) => (
                  <option key={fw} value={fw}>
                    {fw}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Database */}
          <div className="space-y-3">
            <Label htmlFor="database" className="font-semibold">
              Database
            </Label>
            <select
              id="database"
              value={database}
              onChange={(e) => handleDatabaseChange(e.target.value)}
              className="w-full px-3 py-2 border rounded-md border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {DATABASES.map((db) => (
                <option key={db} value={db}>
                  {db}
                </option>
              ))}
            </select>
          </div>

          {/* Errors */}
          {Object.keys(errors).length > 0 && (
            <div className="text-red-500 text-sm space-y-1">
              {Object.entries(errors).map(([field, message]) => (
                <p key={field}>{message}</p>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex gap-4">
        <Button variant="outline" onClick={() => router.push('/qna/step-1')}>
          Back
        </Button>
        <Button onClick={handleNext}>
          Next
        </Button>
      </div>
    </div>
  );
}
