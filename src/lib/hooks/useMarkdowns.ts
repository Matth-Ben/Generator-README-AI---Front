'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';

export interface Markdown {
  id: string;
  projectName: string;
  description: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  userId: string;
}

interface UseMarkdownsReturn {
  markdowns: Markdown[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

/**
 * Custom hook for fetching markdowns from the backend
 * Usage: const { markdowns, loading, error } = useMarkdowns();
 */
export function useMarkdowns(): UseMarkdownsReturn {
  const { user, getIdToken } = useAuth();
  const [markdowns, setMarkdowns] = useState<Markdown[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMarkdowns = async () => {
    if (!user) {
      setMarkdowns([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const token = await getIdToken();
      if (!token) {
        throw new Error('Unable to get authentication token');
      }

      const response = await fetch('http://localhost:3001/api/markdowns', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        if (response.status === 404) {
          // No markdowns found
          setMarkdowns([]);
        } else {
          throw new Error(`Failed to fetch markdowns: ${response.statusText}`);
        }
      } else {
        const data = await response.json();
        // Handle different response formats
        const markdownsData = Array.isArray(data) 
          ? data 
          : data.data || data.markdowns || [];
        
        setMarkdowns(markdownsData);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch markdowns';
      setError(errorMessage);
      console.error('Error fetching markdowns:', err);
      setMarkdowns([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch markdowns when user changes
  useEffect(() => {
    fetchMarkdowns();
  }, [user]);

  const refetch = async () => {
    await fetchMarkdowns();
  };

  return {
    markdowns,
    loading,
    error,
    refetch,
  };
}
