/**
 * User Settings Utilities
 * 
 * This module provides helper functions to interact with user settings
 * stored in Firestore (users collection).
 */

import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '@/lib/firebaseClient';
import { UserSettings, PartialUserSettings, DEFAULT_USER_SETTINGS } from '@/lib/types/user';

/**
 * Fetch user settings from Firestore
 * Returns the user document if it exists, null otherwise
 * 
 * @param uid - Firebase user UID
 * @returns UserSettings object or null if not found
 */
export async function getUserSettings(uid: string): Promise<UserSettings | null> {
  try {
    const userRef = doc(db, 'users', uid);
    const userSnap = await getDoc(userRef);

    if (userSnap.exists()) {
      return userSnap.data() as UserSettings;
    }

    return null;
  } catch (error) {
    console.error('Error fetching user settings:', error);
    throw error;
  }
}

/**
 * Initialize user settings in Firestore with default values
 * Creates a new document if it doesn't exist
 * 
 * @param uid - Firebase user UID
 * @param email - User's email from Firebase Auth
 * @param displayName - Optional display name from Firebase Auth
 * @returns The newly created UserSettings
 */
export async function initUserSettings(
  uid: string,
  email: string,
  displayName?: string | null,
): Promise<UserSettings> {
  try {
    const now = serverTimestamp();

    const newSettings: UserSettings = {
      uid,
      email,
      ...DEFAULT_USER_SETTINGS,
      displayName: displayName || null,
      createdAt: now,
      updatedAt: now,
    };

    const userRef = doc(db, 'users', uid);
    await setDoc(userRef, newSettings, { merge: true });

    return newSettings;
  } catch (error) {
    console.error('Error initializing user settings:', error);
    throw error;
  }
}

/**
 * Get or initialize user settings
 * If the user document doesn't exist, it will be created with default values
 * 
 * @param uid - Firebase user UID
 * @param email - User's email from Firebase Auth
 * @param displayName - Optional display name from Firebase Auth
 * @returns UserSettings (either fetched or newly created)
 */
export async function getOrInitUserSettings(
  uid: string,
  email: string,
  displayName?: string | null,
): Promise<UserSettings> {
  const existing = await getUserSettings(uid);

  if (existing) {
    return existing;
  }

  return initUserSettings(uid, email, displayName);
}

/**
 * Update user settings in Firestore
 * Only updates the specified fields, preserving others
 * Automatically updates the 'updatedAt' timestamp
 * 
 * @param uid - Firebase user UID
 * @param data - Partial settings to update
 * @returns Promise that resolves when update is complete
 */
export async function updateUserSettings(
  uid: string,
  data: PartialUserSettings,
): Promise<void> {
  try {
    const userRef = doc(db, 'users', uid);

    // Add updatedAt timestamp
    const updateData = {
      ...data,
      updatedAt: serverTimestamp(),
    };

    await updateDoc(userRef, updateData);
  } catch (error) {
    console.error('Error updating user settings:', error);
    throw error;
  }
}

/**
 * Validate user settings fields
 * Simple validation to ensure required fields are present and valid
 * 
 * @param settings - Settings to validate
 * @returns Object with validation result and error messages
 */
export function validateUserSettings(settings: Partial<UserSettings>) {
  const errors: Record<string, string> = {};

  // Validate defaultReadmeLanguage
  if (settings.defaultReadmeLanguage && !['fr', 'en'].includes(settings.defaultReadmeLanguage)) {
    errors.defaultReadmeLanguage = 'Language must be "fr" or "en"';
  }

  // Validate defaultPackageManager
  if (settings.defaultPackageManager && !['npm', 'yarn', 'pnpm'].includes(settings.defaultPackageManager)) {
    errors.defaultPackageManager = 'Package manager must be "npm", "yarn", or "pnpm"';
  }

  // Validate displayName length (if provided)
  if (settings.displayName && settings.displayName.length > 100) {
    errors.displayName = 'Display name must be less than 100 characters';
  }

  // Validate companyName length (if provided)
  if (settings.companyName && settings.companyName.length > 100) {
    errors.companyName = 'Company name must be less than 100 characters';
  }

  // Validate defaultStack length (if provided)
  if (settings.defaultStack && settings.defaultStack.length > 500) {
    errors.defaultStack = 'Default stack must be less than 500 characters';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
