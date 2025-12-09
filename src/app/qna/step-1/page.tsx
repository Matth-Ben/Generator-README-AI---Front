'use client';

import Link from 'next/link';
import { useProjectStore } from '@/lib/store/projectStore';
import { useValidationStore } from '@/lib/store/validationStore';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';
import { validateStep1 } from '@/lib/validation/stepValidation';

export default function Step1Page() {
  const router = useRouter();
  const { project, updateMeta, updateStack } = useProjectStore();
  const { setStepStatus, invalidateDependentSteps } = useValidationStore();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showErrorAlert, setShowErrorAlert] = useState(false);

  const handleProjectNameChange = (value: string) => {
    updateMeta({ projectName: value });
    invalidateDependentSteps(1); // Mark steps 2-7 as warning
    if (errors.projectName) setErrors({ ...errors, projectName: '' });
  };

  const handleSummaryChange = (value: string) => {
    updateMeta({ summary: value });
    invalidateDependentSteps(1); // Mark steps 2-7 as warning
    if (errors.summary) setErrors({ ...errors, summary: '' });
  };

  const handleProjectTypeChange = (value: 'frontend' | 'backend' | 'fullstack') => {
    updateStack({ type: value });
    invalidateDependentSteps(1); // Mark steps 2-7 as warning
  };

  const handleNext = () => {
    const validation = validateStep1(project.meta.projectName, project.meta.summary);

    if (!validation.isValid) {
      const errorMap: Record<string, string> = {};
      validation.errors.forEach((err) => {
        errorMap[err.field] = err.message;
      });
      setErrors(errorMap);
      setShowErrorAlert(true);
      setStepStatus(1, 'invalid');
      return;
    }

    setErrors({});
    setShowErrorAlert(false);
    setStepStatus(1, 'valid'); // Mark step 1 as valid
    router.push('/qna/step-2');
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Step 1: General Information</h2>
        <p className="text-slate-600">Tell us about your project</p>
      </div>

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
          <CardTitle>Project Details</CardTitle>
          <CardDescription>Provide basic information about your project</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleNext();
            }}
            className="space-y-6"
          >
            {/* Project Name */}
            <div className="space-y-2">
              <Label htmlFor="projectName">Project Name *</Label>
              <Input
                id="projectName"
                type="text"
                value={project.meta.projectName}
                onChange={(e) => handleProjectNameChange(e.target.value)}
                placeholder="e.g., My Awesome Project"
                className={errors.projectName ? 'border-red-500' : ''}
              />
              {errors.projectName && (
                <p className="text-red-600 text-sm">{errors.projectName}</p>
              )}
            </div>

            {/* Project Summary */}
            <div className="space-y-2">
              <Label htmlFor="summary">Project Summary *</Label>
              <Textarea
                id="summary"
                value={project.meta.summary}
                onChange={(e) => handleSummaryChange(e.target.value)}
                placeholder="Describe your project in 1-3 sentences..."
                rows={4}
                className={errors.summary ? 'border-red-500' : ''}
              />
              {errors.summary && (
                <p className="text-red-600 text-sm">{errors.summary}</p>
              )}
            </div>

            {/* Project Type */}
            <div className="space-y-3">
              <Label>Project Type</Label>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { value: 'frontend' as const, label: '🎨 Frontend', desc: 'React, Vue, etc.' },
                  { value: 'backend' as const, label: '⚙️ Backend', desc: 'Node, Python, etc.' },
                  { value: 'fullstack' as const, label: '🚀 Full Stack', desc: 'Complete app' },
                ].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleProjectTypeChange(option.value)}
                    className={`p-4 rounded-lg border-2 text-left transition ${
                      project.stack.type === option.value
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="font-semibold text-slate-900">{option.label}</div>
                    <div className="text-xs text-slate-600">{option.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Navigation */}
            <div className="flex justify-between gap-4 pt-6 border-t">
              <Button variant="outline" asChild>
                <Link href="/">← Back</Link>
              </Button>
              <Button type="submit">
                Next →
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
