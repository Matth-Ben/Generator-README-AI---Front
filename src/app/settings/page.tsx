'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebaseAuth } from '@/lib/hooks/useFirebaseAuth';
import { UserSettings } from '@/lib/types/user';
import { getOrInitUserSettings, updateUserSettings } from '@/lib/userSettings';
import { UserSettingsForm } from '@/components/UserSettingsForm';

/**
 * Settings Page
 * 
 * Protected page where authenticated users can manage their profile
 * and default preferences for the README generator.
 * 
 * Route: /settings
 * Access: Only authenticated users
 */
export default function SettingsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useFirebaseAuth();

  // Settings state
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /**
   * Load user settings from Firestore
   * Called when user is authenticated
   */
  useEffect(() => {
    if (authLoading) {
      // Still waiting for auth state
      return;
    }

    if (!user) {
      // Not authenticated, redirect to login
      router.push('/login');
      return;
    }

    // Load or initialize settings
    const loadSettings = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const userSettings = await getOrInitUserSettings(
          user.uid,
          user.email || '',
          user.displayName,
        );

        setSettings(userSettings);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load settings';
        setError(message);
        console.error('Error loading settings:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadSettings();
  }, [user, authLoading, router]);

  /**
   * Handle settings save
   */
  const handleSave = async (updatedData: Partial<UserSettings>) => {
    if (!user) return;

    try {
      setError(null);
      await updateUserSettings(user.uid, updatedData);

      // Update local state
      setSettings((prev: UserSettings | null) => {
        if (!prev) return prev;
        return {
          ...prev,
          ...updatedData,
        };
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to save settings';
      setError(message);
      console.error('Error saving settings:', err);
      throw err; // Re-throw for form component to handle
    }
  };

  // Loading state
  if (authLoading || isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mb-4 h-8 w-8 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600 mx-auto"></div>
          <p className="text-gray-600">Chargement des paramètres...</p>
        </div>
      </div>
    );
  }

  // Not authenticated (should have redirected, but just in case)
  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="mb-4 text-2xl font-bold text-gray-900">Accès non autorisé</h1>
          <p className="mb-6 text-gray-600">Vous devez être connecté pour accéder à cette page.</p>
          <button
            onClick={() => router.push('/login')}
            className="rounded-md bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
          >
            Aller à la connexion
          </button>
        </div>
      </div>
    );
  }

  // Error loading settings
  if (error && !settings) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="mb-4 text-2xl font-bold text-gray-900">Erreur</h1>
          <p className="mb-6 text-red-600">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="rounded-md bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  // Render settings form
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Paramètres du compte</h1>
          <p className="mt-2 text-gray-600">
            Gérez votre profil et vos préférences pour la génération de README.
          </p>
        </div>

        {/* Settings Form */}
        {settings && (
          <div className="rounded-lg bg-white p-6 shadow">
            <UserSettingsForm
              settings={settings}
              onSave={handleSave}
              isLoading={isLoading}
            />
          </div>
        )}
      </div>
    </div>
  );
}
