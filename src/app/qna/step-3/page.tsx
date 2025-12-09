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
import { validateStep3 } from '@/lib/validation/stepValidation';
import { useRouter } from 'next/navigation';

const AUTH_METHODS = ['JWT', 'OAuth2', 'Session', 'API Key', 'Basic Auth'];
const ROLES = ['Admin', 'User', 'Guest', 'Moderator', 'Editor'];

export default function Step3Page() {
  const router = useRouter();
  const { project, updateAuth } = useProjectStore();
  const { setStepStatus, invalidateDependentSteps } = useValidationStore();

  const [enabled, setEnabled] = useState<boolean>(project.auth.enabled);
  const [methods, setMethods] = useState<string[]>(project.auth.methods);
  const [roles, setRoles] = useState<string[]>(project.auth.roles);
  const [passwordPolicy, setPasswordPolicy] = useState<string>(
    project.auth.security.passwordPolicy || 'medium'
  );
  const [rateLimiting, setRateLimiting] = useState<boolean>(project.auth.security.rateLimiting);
  const [twoFactorAuth, setTwoFactorAuth] = useState<boolean>(project.auth.security.twoFactorAuth);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showErrorAlert, setShowErrorAlert] = useState(false);

  const toggleMethod = (method: string) => {
    setMethods((prev) =>
      prev.includes(method) ? prev.filter((m) => m !== method) : [...prev, method]
    );
    invalidateDependentSteps(3); // Mark steps 4-7 as warning
    setErrors({});
  };

  const toggleRole = (role: string) => {
    setRoles((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]
    );
    invalidateDependentSteps(3); // Mark steps 4-7 as warning
    setErrors({});
  };

  const handleNext = () => {
    const validation = validateStep3(enabled, methods, roles);

    if (!validation.isValid) {
      const errorMap: Record<string, string> = {};
      validation.errors.forEach((err) => {
        errorMap[err.field] = err.message;
      });
      setErrors(errorMap);
      setStepStatus(3, 'invalid');
      setShowErrorAlert(true);
      return;
    }

    setStepStatus(3, 'valid');
    setErrors({});
    setShowErrorAlert(false);

    updateAuth({
      enabled,
      methods,
      roles,
      permissions: project.auth.permissions,
      security: {
        passwordPolicy: enabled ? passwordPolicy : null,
        rateLimiting,
        twoFactorAuth,
      },
    });

    router.push('/qna/step-4');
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
          <CardTitle>Authentication & Security</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Enable Auth */}
          <div className="flex items-center space-x-2">
            <Checkbox
              id="enable-auth"
              checked={enabled}
              onCheckedChange={(checked) => {
                setEnabled(checked as boolean);
                invalidateDependentSteps(3); // Mark steps 4-7 as warning
                setErrors({});
              }}
            />
            <Label htmlFor="enable-auth" className="font-semibold cursor-pointer">
              Enable Authentication
            </Label>
          </div>

          {enabled && (
            <>
              {/* Auth Methods */}
              <div className="space-y-3">
                <Label className="font-semibold">Authentication Methods</Label>
                <div className="grid grid-cols-2 gap-3">
                  {AUTH_METHODS.map((method) => (
                    <div key={method} className="flex items-center space-x-2">
                      <Checkbox
                        id={`method-${method}`}
                        checked={methods.includes(method)}
                        onCheckedChange={() => toggleMethod(method)}
                      />
                      <Label htmlFor={`method-${method}`} className="font-normal cursor-pointer">
                        {method}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Roles */}
              <div className="space-y-3">
                <Label className="font-semibold">User Roles</Label>
                <div className="grid grid-cols-2 gap-3">
                  {ROLES.map((role) => (
                    <div key={role} className="flex items-center space-x-2">
                      <Checkbox
                        id={`role-${role}`}
                        checked={roles.includes(role)}
                        onCheckedChange={() => toggleRole(role)}
                      />
                      <Label htmlFor={`role-${role}`} className="font-normal cursor-pointer">
                        {role}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Password Policy */}
              <div className="space-y-3">
                <Label htmlFor="password-policy" className="font-semibold">
                  Password Policy
                </Label>
                <select
                  id="password-policy"
                  value={passwordPolicy}
                  onChange={(e) => {
                    setPasswordPolicy(e.target.value);
                    setErrors({});
                  }}
                  className="w-full px-3 py-2 border rounded-md border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="weak">Weak</option>
                  <option value="medium">Medium</option>
                  <option value="strong">Strong</option>
                </select>
              </div>

              {/* Security Features */}
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="rate-limiting"
                    checked={rateLimiting}
                    onCheckedChange={(checked) => {
                      setRateLimiting(checked as boolean);
                      invalidateDependentSteps(3);
                    }}
                  />
                  <Label htmlFor="rate-limiting" className="font-normal cursor-pointer">
                    Rate Limiting
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="two-factor"
                    checked={twoFactorAuth}
                    onCheckedChange={(checked) => {
                      setTwoFactorAuth(checked as boolean);
                      invalidateDependentSteps(3);
                    }}
                  />
                  <Label htmlFor="two-factor" className="font-normal cursor-pointer">
                    Two-Factor Authentication
                  </Label>
                </div>
              </div>
            </>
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
        <Button variant="outline" onClick={() => router.push('/qna/step-2')}>
          Back
        </Button>
        <Button onClick={handleNext}>
          Next
        </Button>
      </div>
    </div>
  );
}
