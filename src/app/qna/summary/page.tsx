'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useProjectStore } from '@/lib/store/projectStore';
import { useValidationStore } from '@/lib/store/validationStore';
import {
  validateStep1,
  validateStep2,
  validateStep3,
  validateStep4,
  validateStep5,
  validateStep6,
  validateStep7,
} from '@/lib/validation/stepValidation';
import { useRouter } from 'next/navigation';

export default function SummaryPage() {
  const router = useRouter();
  const { project } = useProjectStore();
  const clearErrors = useValidationStore((state) => state.clearErrors);

  const handleGenerate = async () => {
    try {
      // Validate all steps before submission
      const validations = [
        validateStep1(project.meta.projectName, project.meta.summary),
        validateStep2(project.stack.type, project.stack.architecture, project.stack.frontend.framework || '', project.stack.backend.framework || ''),
        validateStep3(project.auth.enabled, project.auth.methods, project.auth.roles),
        validateStep4(project.features),
        validateStep5(project.entities),
        validateStep6(project.api.type),
        validateStep7(project.tests.unit, project.tests.integration, project.tests.e2e, project.tests.manualChecklists, project.tests.frameworks),
      ];

      // Check for any validation errors
      const allErrors = validations.flatMap((v) => v.errors);
      if (allErrors.length > 0) {
        const errorMessages = allErrors.map((e) => `${e.field}: ${e.message}`).join('\n');
        alert(`Please fix the following validation errors before generating:\n\n${errorMessages}`);
        return;
      }

      clearErrors();

      // Log what we're sending
      console.log('Sending project data:', project);

      // Call backend to generate README and project structure
      const response = await fetch('http://localhost:3001/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(project),
      });

      const data = await response.json();

      if (!response.ok) {
        console.error('Backend error:', data);
        if (response.status === 429) {
          throw new Error('Your OpenAI quota has been exceeded. Please check your billing at platform.openai.com');
        }
        throw new Error(data.error || 'Failed to generate project');
      }

      router.push(`/result?id=${data.id}`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('Generation error:', errorMessage);
      alert(`Failed to generate project: ${errorMessage}`);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Project Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Meta */}
          <div className="space-y-2">
            <h3 className="font-semibold text-base">Project Information</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-600">Name</p>
                <p className="font-semibold">{project.meta.projectName}</p>
              </div>
              <div>
                <p className="text-gray-600">Summary</p>
                <p className="font-semibold">{project.meta.summary}</p>
              </div>
            </div>
          </div>

          {/* Stack */}
          <div className="space-y-2 pt-4 border-t">
            <h3 className="font-semibold text-base">Technology Stack</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-600">Type</p>
                <p className="font-semibold capitalize">{project.stack.type}</p>
              </div>
              <div>
                <p className="text-gray-600">Architecture</p>
                <p className="font-semibold capitalize">{project.stack.architecture}</p>
              </div>
              {project.stack.frontend.framework && (
                <div>
                  <p className="text-gray-600">Frontend</p>
                  <p className="font-semibold">{project.stack.frontend.framework}</p>
                </div>
              )}
              {project.stack.backend.framework && (
                <div>
                  <p className="text-gray-600">Backend</p>
                  <p className="font-semibold">{project.stack.backend.framework}</p>
                </div>
              )}
              {project.stack.database.type && (
                <div>
                  <p className="text-gray-600">Database</p>
                  <p className="font-semibold">{project.stack.database.type}</p>
                </div>
              )}
            </div>
          </div>

          {/* Auth */}
          {project.auth.enabled && (
            <div className="space-y-2 pt-4 border-t">
              <h3 className="font-semibold text-base">Authentication</h3>
              <div className="text-sm">
                <p className="text-gray-600">Methods</p>
                <p className="font-semibold">{project.auth.methods.join(', ')}</p>
              </div>
            </div>
          )}

          {/* Features */}
          {project.features.length > 0 && (
            <div className="space-y-2 pt-4 border-t">
              <h3 className="font-semibold text-base">Features ({project.features.length})</h3>
              <div className="space-y-2">
                {project.features.map((feature) => (
                  <div key={feature.id} className="text-sm">
                    <p className="font-semibold">{feature.name}</p>
                    <p className="text-gray-600">{feature.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Entities */}
          {project.entities.length > 0 && (
            <div className="space-y-2 pt-4 border-t">
              <h3 className="font-semibold text-base">Entities ({project.entities.length})</h3>
              <div className="space-y-2">
                {project.entities.map((entity) => (
                  <div key={entity.name} className="text-sm">
                    <p className="font-semibold">{entity.name}</p>
                    <p className="text-gray-600">{entity.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* API */}
          {project.api.type !== 'none' && (
            <div className="space-y-2 pt-4 border-t">
              <h3 className="font-semibold text-base">API Configuration</h3>
              <div className="text-sm">
                <p className="text-gray-600">Type</p>
                <p className="font-semibold capitalize">{project.api.type}</p>
              </div>
            </div>
          )}

          {/* Tests */}
          {(project.tests.unit ||
            project.tests.integration ||
            project.tests.e2e ||
            project.tests.manualChecklists) && (
            <div className="space-y-2 pt-4 border-t">
              <h3 className="font-semibold text-base">Testing Configuration</h3>
              <div className="text-sm space-y-1">
                {project.tests.unit && <p>✓ Unit Tests</p>}
                {project.tests.integration && <p>✓ Integration Tests</p>}
                {project.tests.e2e && <p>✓ End-to-End Tests</p>}
                {project.tests.manualChecklists && <p>✓ Manual Checklists</p>}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex gap-4">
        <Button variant="outline" onClick={() => router.push('/qna/step-7')}>
          Back
        </Button>
        <Button onClick={handleGenerate} className="flex-1">
          Generate README & Project
        </Button>
      </div>
    </div>
  );
}
