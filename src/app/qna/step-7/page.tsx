'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';
import { useProjectStore } from '@/lib/store/projectStore';
import { useValidationStore } from '@/lib/store/validationStore';
import { validateStep7 } from '@/lib/validation/stepValidation';
import { useRouter } from 'next/navigation';

const TEST_FRAMEWORKS = {
  unit: ['Jest', 'Vitest', 'Mocha'],
  integration: ['Jest', 'Supertest', 'Playwright'],
  e2e: ['Cypress', 'Playwright', 'Selenium'],
};

export default function Step7Page() {
  const router = useRouter();
  const { project, updateTests } = useProjectStore();
  const { setStepStatus } = useValidationStore();

  const [unitTests, setUnitTests] = useState<boolean>(project.tests.unit);
  const [integrationTests, setIntegrationTests] = useState<boolean>(project.tests.integration);
  const [e2eTests, setE2eTests] = useState<boolean>(project.tests.e2e);
  const [manualChecklists, setManualChecklists] = useState<boolean>(
    project.tests.manualChecklists
  );
  const [frameworks, setFrameworks] = useState<string[]>(project.tests.frameworks);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showErrorAlert, setShowErrorAlert] = useState(false);

  const toggleFramework = (framework: string) => {
    setFrameworks((prev) =>
      prev.includes(framework) ? prev.filter((f) => f !== framework) : [...prev, framework]
    );
    setErrors({});
  };

  const handleNext = () => {
    const validation = validateStep7(unitTests, integrationTests, e2eTests, manualChecklists, frameworks);

    if (!validation.isValid) {
      const errorMap: Record<string, string> = {};
      validation.errors.forEach((err) => {
        errorMap[err.field] = err.message;
      });
      setErrors(errorMap);
      setStepStatus(7, 'invalid');
      setShowErrorAlert(true);
      return;
    }

    setStepStatus(7, 'valid');
    setErrors({});
    setShowErrorAlert(false);

    updateTests({
      unit: unitTests,
      integration: integrationTests,
      e2e: e2eTests,
      manualChecklists,
      frameworks,
    });

    router.push('/qna/summary');
  };

  const getApplicableFrameworks = () => {
    const applicable = new Set<string>();
    if (unitTests) TEST_FRAMEWORKS.unit.forEach((f) => applicable.add(f));
    if (integrationTests) TEST_FRAMEWORKS.integration.forEach((f) => applicable.add(f));
    if (e2eTests) TEST_FRAMEWORKS.e2e.forEach((f) => applicable.add(f));
    return Array.from(applicable);
  };

  const applicableFrameworks = getApplicableFrameworks();

  return (
    <div className="space-y-6">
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
          <CardTitle>Testing Strategy</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Test Types */}
          <div className="space-y-3">
            <Label className="font-semibold">Testing Types</Label>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="unit-tests"
                  checked={unitTests}
                  onCheckedChange={(checked) => {
                    setUnitTests(checked as boolean);
                    setErrors({});
                  }}
                />
                <Label htmlFor="unit-tests" className="font-normal cursor-pointer">
                  Unit Tests
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="integration-tests"
                  checked={integrationTests}
                  onCheckedChange={(checked) => {
                    setIntegrationTests(checked as boolean);
                    setErrors({});
                  }}
                />
                <Label htmlFor="integration-tests" className="font-normal cursor-pointer">
                  Integration Tests
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="e2e-tests"
                  checked={e2eTests}
                  onCheckedChange={(checked) => {
                    setE2eTests(checked as boolean);
                    setErrors({});
                  }}
                />
                <Label htmlFor="e2e-tests" className="font-normal cursor-pointer">
                  End-to-End Tests
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="manual-checklists"
                  checked={manualChecklists}
                  onCheckedChange={(checked) => {
                    setManualChecklists(checked as boolean);
                    setErrors({});
                  }}
                />
                <Label htmlFor="manual-checklists" className="font-normal cursor-pointer">
                  Manual Test Checklists
                </Label>
              </div>
            </div>
          </div>

          {/* Frameworks */}
          {applicableFrameworks.length > 0 && (
            <div className="space-y-3">
              <Label className="font-semibold">Testing Frameworks</Label>
              <div className="grid grid-cols-2 gap-3">
                {applicableFrameworks.map((framework) => (
                  <div key={framework} className="flex items-center space-x-2">
                    <Checkbox
                      id={`framework-${framework}`}
                      checked={frameworks.includes(framework)}
                      onCheckedChange={() => toggleFramework(framework)}
                    />
                    <Label
                      htmlFor={`framework-${framework}`}
                      className="font-normal cursor-pointer"
                    >
                      {framework}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Info */}
          <div className="p-3 bg-blue-50 border border-blue-200 rounded">
            <p className="text-sm text-blue-900">
              {!unitTests && !integrationTests && !e2eTests && !manualChecklists
                ? 'No automated tests will be generated'
                : 'Selected tests will be generated as part of your project'}
            </p>
          </div>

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
        <Button variant="outline" onClick={() => router.push('/qna/step-6')}>
          Back
        </Button>
        <Button onClick={handleNext}>
          Next
        </Button>
      </div>
    </div>
  );
}
