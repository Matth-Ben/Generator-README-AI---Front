'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useProjectStore } from '@/lib/store/projectStore';
import { useValidationStore } from '@/lib/store/validationStore';
import { validateStep6 } from '@/lib/validation/stepValidation';
import { useRouter } from 'next/navigation';

const API_TYPES = ['rest', 'graphql', 'none'];
const DOCUMENTATION_TYPES = ['swagger', 'postman', 'none'];

export default function Step6Page() {
  const router = useRouter();
  const { project, updateApi } = useProjectStore();
  const setStepError = useValidationStore((state) => state.setStepError);

  const [apiType, setApiType] = useState<string>(project.api.type);
  const [documentationType, setDocumentationType] = useState<string>(project.api.documentation);
  const [basePath, setBasePath] = useState<string>('/api');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleNext = () => {
    const validation = validateStep6(apiType);

    if (!validation.isValid) {
      const errorMap: Record<string, string> = {};
      validation.errors.forEach((err) => {
        errorMap[err.field] = err.message;
      });
      setErrors(errorMap);
      setStepError(6, true);

      const errorMessages = validation.errors.map((e) => e.message).join('\n');
      alert(`Please fix the following errors:\n\n${errorMessages}`);
      return;
    }

    setStepError(6, false);
    setErrors({});

    updateApi({
      type: apiType as 'rest' | 'graphql' | 'none',
      endpoints: project.api.endpoints,
      documentation: documentationType as 'swagger' | 'postman' | 'none',
    });

    router.push('/qna/step-7');
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>API Configuration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* API Type */}
          <div className="space-y-3">
            <Label className="font-semibold">API Type</Label>
            <div className="grid grid-cols-3 gap-2">
              {API_TYPES.map((type) => (
                <button
                  key={type}
                  onClick={() => {
                    setApiType(type);
                    setErrors({});
                  }}
                  className={`p-3 rounded border-2 transition capitalize ${
                    apiType === type
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* API Base Path */}
          {apiType !== 'none' && (
            <div className="space-y-2">
              <Label htmlFor="base-path" className="font-semibold">
                API Base Path
              </Label>
              <Input
                id="base-path"
                value={basePath}
                onChange={(e) => {
                  setBasePath(e.target.value);
                  setErrors({});
                }}
                placeholder="/api"
              />
            </div>
          )}

          {/* Documentation Type */}
          {apiType !== 'none' && (
            <div className="space-y-3">
              <Label className="font-semibold">API Documentation</Label>
              <div className="grid grid-cols-3 gap-2">
                {DOCUMENTATION_TYPES.map((doc) => (
                  <button
                    key={doc}
                    onClick={() => {
                      setDocumentationType(doc);
                      setErrors({});
                    }}
                    className={`p-3 rounded border-2 transition capitalize ${
                      documentationType === doc
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    {doc}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* API Info Box */}
          <div className="p-3 bg-blue-50 border border-blue-200 rounded">
            <p className="text-sm text-blue-900">
              {apiType === 'rest'
                ? 'RESTful API with standard HTTP methods'
                : apiType === 'graphql'
                  ? 'GraphQL API for flexible queries'
                  : 'No API will be generated'}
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
        <Button variant="outline" onClick={() => router.push('/qna/step-5')}>
          Back
        </Button>
        <Button onClick={handleNext}>
          Next
        </Button>
      </div>
    </div>
  );
}
