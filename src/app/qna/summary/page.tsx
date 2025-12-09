'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useProjectStore } from '@/lib/store/projectStore';
import { useValidationStore } from '@/lib/store/validationStore';
import { useFirebaseAuth } from '@/lib/hooks/useFirebaseAuth';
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
  const { user, getIdToken } = useFirebaseAuth();
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState<string>('');

  const handleGenerate = async () => {
    try {
      // Check if user is authenticated
      if (!user) {
        alert('You must be logged in to generate a project');
        router.push('/login');
        return;
      }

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

      // Start generation
      setIsGenerating(true);
      setGenerationProgress('Validating project structure...');

      // Log what we're sending
      console.log('Sending project data:', project);

      setGenerationProgress('Connecting to API...');

      // Get Firebase token
      const token = await getIdToken();
      if (!token) {
        throw new Error('Unable to get authentication token');
      }

      // Call backend to generate README and project structure
      const response = await fetch('http://localhost:3001/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(project),
      });

      setGenerationProgress('Generating README with AI...');

      const data = await response.json();

      if (!response.ok) {
        console.error('Backend error:', data);
        setIsGenerating(false);
        setGenerationProgress('');
        if (response.status === 429) {
          throw new Error('Your OpenAI quota has been exceeded. Please check your billing at platform.openai.com');
        }
        throw new Error(data.error || 'Failed to generate project');
      }

      setGenerationProgress('Saving project...');
      router.push(`/result?id=${data.id}`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('Generation error:', errorMessage);
      setIsGenerating(false);
      setGenerationProgress('');
      alert(`Failed to generate project: ${errorMessage}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Loading Overlay */}
      {isGenerating && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md mx-4">
            <CardContent className="pt-6">
              <div className="flex flex-col items-center gap-4">
                {/* Spinner */}
                <div className="relative w-16 h-16">
                  <div className="absolute inset-0 rounded-full border-4 border-gray-200"></div>
                  <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-blue-600 animate-spin"></div>
                </div>
                
                {/* Progress Text */}
                <div className="text-center">
                  <h3 className="font-semibold text-lg text-gray-900">Generating Project...</h3>
                  <p className="text-sm text-gray-600 mt-2">{generationProgress}</p>
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-blue-600 h-2 rounded-full animate-pulse" style={{ width: '100%' }}></div>
                </div>

                <p className="text-xs text-gray-500 text-center">
                  This may take a minute depending on your project complexity...
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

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
        <Button 
          variant="outline" 
          onClick={() => router.push('/qna/step-7')}
          disabled={isGenerating}
        >
          Back
        </Button>
        <Button 
          onClick={handleGenerate} 
          className="flex-1"
          disabled={isGenerating}
        >
          {isGenerating ? (
            <span className="flex items-center gap-2">
              <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              Generating...
            </span>
          ) : (
            'Generate README & Project'
          )}
        </Button>
      </div>
    </div>
  );
}
