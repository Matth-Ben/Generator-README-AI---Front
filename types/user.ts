/**
 * Types for User Settings
 * 
 * This file defines the structure of user settings stored in Firestore
 * under the `users` collection.
 */

/**
 * Read-only language options for README generation
 */
export type ReadmeLanguage = 'fr' | 'en';

/**
 * Supported package managers
 */
export type PackageManager = 'npm' | 'yarn' | 'pnpm';

/**
 * Main user settings interface
 * Stored in Firestore at: users/{uid}
 */
export interface UserSettings {
  // Required fields
  uid: string;
  email: string;

  // Profile information
  displayName: string | null;
  companyName: string | null;
  role: string | null;

  // Default preferences for README generation tool
  defaultReadmeLanguage: ReadmeLanguage;
  defaultPackageManager: PackageManager;
  defaultStack: string | null;

  // Timestamps
  createdAt: any; // Firestore Timestamp
  updatedAt: any; // Firestore Timestamp
}

/**
 * Partial user settings for updates
 * Used when patching user settings without replacing the entire document
 */
export type PartialUserSettings = Partial<Omit<UserSettings, 'uid' | 'email' | 'createdAt'>>;

/**
 * Default values for new user settings
 */
export const DEFAULT_USER_SETTINGS: Omit<UserSettings, 'uid' | 'email' | 'createdAt' | 'updatedAt'> = {
  displayName: null,
  companyName: null,
  role: null,
  defaultReadmeLanguage: 'fr',
  defaultPackageManager: 'npm',
  defaultStack: null,
};
