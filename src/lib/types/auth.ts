// Types for Authentication and Markdown Documents

/**
 * User type extending Firebase Auth User
 */
export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  emailVerified: boolean;
  createdAt: Date;
}

/**
 * Markdown Document type for Firestore
 */
export interface MarkdownDocument {
  id: string;
  userId: string;
  title: string;
  description?: string;
  filePath: string; // Path to the .md file on server
  projectName?: string;
  tags?: string[];
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Auth Context type for managing auth state
 */
export interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
}

/**
 * API Response types for markdown operations
 */
export interface CreateMarkdownRequest {
  title: string;
  description?: string;
  content: string;
  projectName?: string;
  tags?: string[];
}

export interface CreateMarkdownResponse {
  id: string;
  userId: string;
  title: string;
  filePath: string;
  createdAt: string;
  updatedAt: string;
}

export interface GetMarkdownResponse {
  id: string;
  title: string;
  content: string;
  filePath: string;
  createdAt: string;
  updatedAt: string;
  projectName?: string;
  tags?: string[];
}

export interface ListMarkdownsResponse {
  documents: Array<{
    id: string;
    title: string;
    createdAt: string;
    updatedAt: string;
    projectName?: string;
    tags?: string[];
  }>;
}

export interface DeleteMarkdownResponse {
  success: boolean;
  message: string;
}

/**
 * Auth form state
 */
export interface AuthFormState {
  email: string;
  password: string;
  confirmPassword?: string;
  error: string | null;
  loading: boolean;
}
