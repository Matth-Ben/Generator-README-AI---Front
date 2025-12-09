'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';
import { useProjectStore } from '@/lib/store/projectStore';
import { useValidationStore } from '@/lib/store/validationStore';
import { validateStep5 } from '@/lib/validation/stepValidation';
import { useRouter } from 'next/navigation';

export default function Step5Page() {
  const router = useRouter();
  const { project, addEntity } = useProjectStore();
  const { setStepStatus, invalidateDependentSteps } = useValidationStore();

  const [entityName, setEntityName] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showErrorAlert, setShowErrorAlert] = useState(false);

  const handleAddEntity = () => {
    const newErrors: string[] = [];

    if (!entityName.trim()) {
      newErrors.push('Entity name is required');
    }
    if (!description.trim()) {
      newErrors.push('Entity description is required');
    }

    if (newErrors.length > 0) {
      setErrors(Object.fromEntries(newErrors.map((e, i) => [i.toString(), e])));
      return;
    }

    addEntity({
      name: entityName,
      description,
      fields: [],
      relations: [],
    });
    invalidateDependentSteps(5); // Mark steps 6-7 as warning

    setEntityName('');
    setDescription('');
    setErrors({});
  };

  const handleNext = () => {
    const validation = validateStep5(project.entities);

    if (!validation.isValid) {
      const errorMap: Record<string, string> = {};
      validation.errors.forEach((err) => {
        errorMap[err.field] = err.message;
      });
      setErrors(errorMap);
      setStepStatus(5, 'invalid');
      setShowErrorAlert(true);
      return;
    }

    setStepStatus(5, 'valid');
    setErrors({});
    setShowErrorAlert(false);
    router.push('/qna/step-6');
  };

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
          <CardTitle>Data Entities</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Add Entity Form */}
          <div className="space-y-4 pb-4 border-b">
            <div className="space-y-2">
              <Label htmlFor="entity-name" className="font-semibold">
                Entity Name
              </Label>
              <Input
                id="entity-name"
                value={entityName}
                onChange={(e) => {
                  setEntityName(e.target.value);
                  setErrors({});
                }}
                placeholder="e.g., User, Product, Order"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="entity-desc" className="font-semibold">
                Description
              </Label>
              <Textarea
                id="entity-desc"
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  setErrors({});
                }}
                placeholder="Describe this entity and its purpose..."
                rows={3}
              />
            </div>

            <Button onClick={handleAddEntity}>
              Add Entity
            </Button>
          </div>

          {/* Entities List */}
          {project.entities.length > 0 && (
            <div className="space-y-3">
              <Label className="font-semibold">Added Entities ({project.entities.length})</Label>
              <div className="space-y-2">
                {project.entities.map((entity) => (
                  <div
                    key={entity.name}
                    className="p-3 bg-gray-50 rounded border border-gray-200"
                  >
                    <h4 className="font-semibold text-sm">{entity.name}</h4>
                    <p className="text-sm text-gray-600 mt-1">{entity.description}</p>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        // Note: removeEntity needs to be implemented in store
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
        <Button variant="outline" onClick={() => router.push('/qna/step-4')}>
          Back
        </Button>
        <Button onClick={handleNext}>
          Next
        </Button>
      </div>
    </div>
  );
}
