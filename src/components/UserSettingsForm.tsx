'use client';

import { FormEvent, useState } from 'react';
import { UserSettings, ReadmeLanguage, PackageManager } from '@/lib/types/user';
import { validateUserSettings } from '@/lib/userSettings';

interface UserSettingsFormProps {
  settings: UserSettings;
  onSave: (settings: Partial<UserSettings>) => Promise<void>;
  isLoading?: boolean;
}

type FormErrors = Record<string, string>;

export function UserSettingsForm({
  settings: initialSettings,
  onSave,
  isLoading = false,
}: UserSettingsFormProps) {
  // Form state
  const [formData, setFormData] = useState({
    displayName: initialSettings.displayName || '',
    companyName: initialSettings.companyName || '',
    role: initialSettings.role || '',
    defaultReadmeLanguage: initialSettings.defaultReadmeLanguage,
    defaultPackageManager: initialSettings.defaultPackageManager,
    defaultStack: initialSettings.defaultStack || '',
  });

  // UI state
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  /**
   * Handle input field changes
   */
  const handleChange = (
    field: keyof typeof formData,
    value: string | ReadmeLanguage | PackageManager,
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    // Clear error for this field
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  /**
   * Handle form submission
   */
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    // Validate
    const validation = validateUserSettings(formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setIsSaving(true);

    try {
      // Prepare data for save (convert empty strings to null)
      const dataToSave = {
        displayName: formData.displayName || null,
        companyName: formData.companyName || null,
        role: formData.role || null,
        defaultReadmeLanguage: formData.defaultReadmeLanguage,
        defaultPackageManager: formData.defaultPackageManager,
        defaultStack: formData.defaultStack || null,
      };

      await onSave(dataToSave);
      setSuccessMessage('✅ Paramètres mis à jour avec succès');

      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Une erreur est survenue';
      setErrorMessage(`❌ Erreur: ${message}`);
      console.error('Settings save error:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const isSubmitting = isSaving || isLoading;

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Error message */}
      {errorMessage && (
        <div className="rounded-md bg-red-50 p-4 text-sm text-red-700">
          {errorMessage}
        </div>
      )}

      {/* Success message */}
      {successMessage && (
        <div className="rounded-md bg-green-50 p-4 text-sm text-green-700">
          {successMessage}
        </div>
      )}

      {/* Email (read-only) */}
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-gray-700">
          Email (lecture seule)
        </label>
        <input
          id="email"
          type="email"
          value={initialSettings.email}
          disabled
          className="mt-1 block w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-gray-500 shadow-sm"
        />
      </div>

      {/* Profile Section */}
      <fieldset className="space-y-4 border-t pt-6">
        <legend className="text-lg font-semibold text-gray-900">Profil</legend>

        {/* Display Name */}
        <div>
          <label htmlFor="displayName" className="block text-sm font-medium text-gray-700">
            Nom d'affichage
          </label>
          <input
            id="displayName"
            type="text"
            value={formData.displayName}
            onChange={(e) => handleChange('displayName', e.target.value)}
            placeholder="Votre nom complet"
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
          />
          {errors.displayName && (
            <p className="mt-1 text-sm text-red-600">{errors.displayName}</p>
          )}
        </div>

        {/* Company Name */}
        <div>
          <label htmlFor="companyName" className="block text-sm font-medium text-gray-700">
            Entreprise / Organisation
          </label>
          <input
            id="companyName"
            type="text"
            value={formData.companyName}
            onChange={(e) => handleChange('companyName', e.target.value)}
            placeholder="Nom de votre entreprise"
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
          />
          {errors.companyName && (
            <p className="mt-1 text-sm text-red-600">{errors.companyName}</p>
          )}
        </div>

        {/* Role */}
        <div>
          <label htmlFor="role" className="block text-sm font-medium text-gray-700">
            Rôle / Poste
          </label>
          <input
            id="role"
            type="text"
            value={formData.role}
            onChange={(e) => handleChange('role', e.target.value)}
            placeholder="Ex: Développeur Full-Stack"
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
          />
          {errors.role && <p className="mt-1 text-sm text-red-600">{errors.role}</p>}
        </div>
      </fieldset>

      {/* Preferences Section */}
      <fieldset className="space-y-4 border-t pt-6">
        <legend className="text-lg font-semibold text-gray-900">
          Préférences par défaut (Générateur de README)
        </legend>

        {/* Language Select */}
        <div>
          <label htmlFor="defaultReadmeLanguage" className="block text-sm font-medium text-gray-700">
            Langue des README
          </label>
          <select
            id="defaultReadmeLanguage"
            value={formData.defaultReadmeLanguage}
            onChange={(e) => handleChange('defaultReadmeLanguage', e.target.value as ReadmeLanguage)}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
          >
            <option value="fr">Français</option>
            <option value="en">English</option>
          </select>
          {errors.defaultReadmeLanguage && (
            <p className="mt-1 text-sm text-red-600">{errors.defaultReadmeLanguage}</p>
          )}
        </div>

        {/* Package Manager Select */}
        <div>
          <label htmlFor="defaultPackageManager" className="block text-sm font-medium text-gray-700">
            Gestionnaire de paquets par défaut
          </label>
          <select
            id="defaultPackageManager"
            value={formData.defaultPackageManager}
            onChange={(e) => handleChange('defaultPackageManager', e.target.value as PackageManager)}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
          >
            <option value="npm">npm</option>
            <option value="yarn">yarn</option>
            <option value="pnpm">pnpm</option>
          </select>
          {errors.defaultPackageManager && (
            <p className="mt-1 text-sm text-red-600">{errors.defaultPackageManager}</p>
          )}
        </div>

        {/* Default Stack */}
        <div>
          <label htmlFor="defaultStack" className="block text-sm font-medium text-gray-700">
            Stack technologique par défaut
          </label>
          <textarea
            id="defaultStack"
            value={formData.defaultStack}
            onChange={(e) => handleChange('defaultStack', e.target.value)}
            placeholder="Ex: Next.js / NestJS / PostgreSQL&#10;Cela sera utilisé par défaut dans la génération"
            rows={3}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
          />
          {errors.defaultStack && (
            <p className="mt-1 text-sm text-red-600">{errors.defaultStack}</p>
          )}
        </div>
      </fieldset>

      {/* Submit Button */}
      <div className="border-t pt-6">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center rounded-md bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          {isSubmitting ? (
            <>
              <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
              {isSaving ? 'Sauvegarde en cours...' : 'Chargement...'}
            </>
          ) : (
            'Enregistrer'
          )}
        </button>
      </div>
    </form>
  );
}
