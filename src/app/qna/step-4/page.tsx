'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useProjectStore } from '@/lib/store/projectStore';
import { useValidationStore } from '@/lib/store/validationStore';
import { validateStep4 } from '@/lib/validation/stepValidation';
import { useRouter } from 'next/navigation';

export default function Step4Page() {
  const router = useRouter();
  const { project, addFeature } = useProjectStore();
  const setStepError = useValidationStore((state) => state.setStepError);

  const [featureName, setFeatureName] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleAddFeature = () => {
    const newErrors: string[] = [];

    if (!featureName.trim()) {
      newErrors.push('Feature name is required');
    }
    if (!description.trim()) {
      newErrors.push('Feature description is required');
    }

    if (newErrors.length > 0) {
      setErrors(Object.fromEntries(newErrors.map((e, i) => [i.toString(), e])));
      return;
    }

    addFeature({
      id: `feature-${Date.now()}`,
      name: featureName,
      description,
      entities: [],
      dependencies: [],
      settings: {},
    });

    setFeatureName('');
    setDescription('');
    setErrors({});
  };

  const handleNext = () => {
    const validation = validateStep4(project.features);

    if (!validation.isValid) {
      const errorMap: Record<string, string> = {};
      validation.errors.forEach((err) => {
        errorMap[err.field] = err.message;
      });
      setErrors(errorMap);
      setStepError(4, true);

      const errorMessages = validation.errors.map((e) => e.message).join('\n');
      alert(`Please fix the following errors:\n\n${errorMessages}`);
      return;
    }

    setStepError(4, false);
    router.push('/qna/step-5');
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Features</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Add Feature Form */}
          <div className="space-y-4 pb-4 border-b">
            <div className="space-y-2">
              <Label htmlFor="feature-name" className="font-semibold">
                Feature Name
              </Label>
              <Input
                id="feature-name"
                value={featureName}
                onChange={(e) => {
                  setFeatureName(e.target.value);
                  setErrors({});
                }}
                placeholder="e.g., User Authentication, Payment Processing"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="feature-desc" className="font-semibold">
                Description
              </Label>
              <Textarea
                id="feature-desc"
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  setErrors({});
                }}
                placeholder="Describe what this feature does..."
                rows={3}
              />
            </div>

            <Button onClick={handleAddFeature}>
              Add Feature
            </Button>
          </div>

          {/* Features List */}
          {project.features.length > 0 && (
            <div className="space-y-3">
              <Label className="font-semibold">Added Features ({project.features.length})</Label>
              <div className="space-y-2">
                {project.features.map((feature) => (
                  <div
                    key={feature.id}
                    className="p-3 bg-gray-50 rounded border border-gray-200"
                  >
                    <h4 className="font-semibold text-sm">{feature.name}</h4>
                    <p className="text-sm text-gray-600 mt-1">{feature.description}</p>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        // Note: removeFeature needs to be implemented in store
                      }}
                      className="mt-2 text-red-500 hover:text-red-700"
                    >
                      Remove
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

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
        <Button variant="outline" onClick={() => router.push('/qna/step-3')}>
          Back
        </Button>
        <Button onClick={handleNext}>
          Next
        </Button>
      </div>
    </div>
  );
}
