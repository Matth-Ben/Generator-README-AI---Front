/**
 * Date formatting utilities for Firestore Timestamps
 * 
 * Handles conversion and formatting of Firestore Timestamp objects
 * which can be in various formats (Timestamp objects, ISO strings, Date objects)
 */

/**
 * Convert Firestore Timestamp to JavaScript Date
 * Handles multiple formats: Timestamp object, ISO string, or Date
 * 
 * @param timestamp - Value from Firestore (can be Timestamp, string, or Date)
 * @returns JavaScript Date object
 */
export function toDate(timestamp: any): Date {
  if (!timestamp) {
    return new Date();
  }

  // If it's already a Date object
  if (timestamp instanceof Date) {
    return timestamp;
  }

  // If it's a Firestore Timestamp object (has seconds and nanoseconds)
  if (timestamp.seconds !== undefined) {
    return new Date(timestamp.seconds * 1000);
  }

  // If it's an ISO string
  if (typeof timestamp === 'string') {
    return new Date(timestamp);
  }

  // If it's a number (milliseconds since epoch)
  if (typeof timestamp === 'number') {
    return new Date(timestamp);
  }

  // Fallback to current date
  return new Date();
}

/**
 * Format a Firestore timestamp to a readable date string (locale-specific)
 * 
 * @param timestamp - Value from Firestore
 * @returns Formatted date string (e.g., "12/9/2025")
 */
export function formatDate(timestamp: any): string {
  const date = toDate(timestamp);
  return date.toLocaleDateString();
}

/**
 * Format a Firestore timestamp to a readable date+time string
 * 
 * @param timestamp - Value from Firestore
 * @returns Formatted date+time string (e.g., "12/9/2025, 3:45 PM")
 */
export function formatDateTime(timestamp: any): string {
  const date = toDate(timestamp);
  return date.toLocaleString();
}

/**
 * Format a Firestore timestamp to a relative time string
 * (e.g., "2 hours ago", "3 days ago")
 * 
 * @param timestamp - Value from Firestore
 * @returns Relative time string
 */
export function formatRelativeTime(timestamp: any): string {
  const date = toDate(timestamp);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)} days ago`;
  if (seconds < 2592000) return `${Math.floor(seconds / 604800)} weeks ago`;
  if (seconds < 31536000) return `${Math.floor(seconds / 2592000)} months ago`;
  
  return `${Math.floor(seconds / 31536000)} years ago`;
}

/**
 * Get time difference between now and a timestamp (for display)
 * Returns both absolute and relative formats
 * 
 * @param timestamp - Value from Firestore
 * @returns Object with formatted and relative times
 */
export function formatTimestamp(timestamp: any) {
  return {
    absolute: formatDate(timestamp),
    relative: formatRelativeTime(timestamp),
    full: formatDateTime(timestamp),
    raw: toDate(timestamp),
  };
}
