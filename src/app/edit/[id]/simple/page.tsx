'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/context/AuthContext';

interface MarkdownData {
  id: string;
  projectName: string;
  description: string;
  content: string;
  markdown?: string;
  createdAt: string;
  updatedAt: string;
}

export default function SimpleEditPage() {
  const router = useRouter();
  const params = useParams();
  const { user, getIdToken } = useAuth();
  const id = params.id as string;

  const [markdownData, setMarkdownData] = useState<MarkdownData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [saving, setSaving] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  // Form state
  const [projectName, setProjectName] = useState('');
  const [description, setDescription] = useState('');
  const [content, setContent] = useState('');

  useEffect(() => {
    if (!user) {
      setError('You must be logged in to edit markdowns');
      setLoading(false);
      return;
    }

    if (!id) {
      setError('No markdown ID provided');
      setLoading(false);
      return;
    }

    const fetchMarkdown = async () => {
      try {
        const token = await getIdToken();
        if (!token) {
          throw new Error('Unable to get authentication token');
        }

        const response = await fetch(`http://localhost:3001/api/markdowns/${id}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          if (response.status === 404) {
            throw new Error('Markdown not found');
          }
          throw new Error(`Failed to fetch markdown: ${response.statusText}`);
        }

        const data = await response.json();
        const markdown = data.data || data;
        setMarkdownData(markdown);
        
        // Populate form fields
        setProjectName(markdown.projectName || '');
        setDescription(markdown.description || '');
        setContent(markdown.markdown || markdown.content || '');
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchMarkdown();
  }, [id, user, getIdToken]);

  const handleSave = async () => {
    if (!markdownData) return;

    setSaving(true);
    setSaveSuccess(false);

    try {
      const token = await getIdToken();
      if (!token) {
        throw new Error('Unable to get authentication token');
      }

      const response = await fetch(`http://localhost:3001/api/markdowns/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          projectName,
          description,
          markdown: content,
          content: content,
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to save markdown: ${response.statusText}`);
      }

      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mb-4" />
          <p>Loading markdown...</p>
        </div>
      </div>
    );
  }

  if (error && !saveSuccess) {
    return (
      <div className="space-y-6 max-w-4xl mx-auto">
        <Card className="border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="text-red-900">Error</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-red-800">{error}</p>
          </CardContent>
        </Card>
        <Button onClick={() => router.push('/markdowns')} variant="outline">
          Back to Markdowns
        </Button>
      </div>
    );
  }

  if (!markdownData) {
    return (
      <div className="space-y-6 max-w-4xl mx-auto">
        <Card className="border-yellow-200 bg-yellow-50">
          <CardHeader>
            <CardTitle className="text-yellow-900">No Content</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-yellow-800">No markdown content available</p>
          </CardContent>
        </Card>
        <Button onClick={() => router.push('/markdowns')} variant="outline">
          Back to Markdowns
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Edit Markdown Content</h1>
        <p className="text-slate-600 mt-2">Edit your README content directly</p>
      </div>

      {/* Success Message */}
      {saveSuccess && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-md">
          <p className="text-sm text-green-700">✓ Changes saved successfully!</p>
        </div>
      )}

      {/* Form */}
      <Card>
        <CardHeader>
          <CardTitle>Edit Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Project Name */}
          <div className="space-y-2">
            <label htmlFor="projectName" className="block text-sm font-medium text-slate-700">
              Project Name
            </label>
            <input
              id="projectName"
              type="text"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter project name"
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <label htmlFor="description" className="block text-sm font-medium text-slate-700">
              Description
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter project description"
              rows={3}
            />
          </div>

          {/* Markdown Content */}
          <div className="space-y-2">
            <label htmlFor="content" className="block text-sm font-medium text-slate-700">
              Markdown Content
            </label>
            <textarea
              id="content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
              placeholder="Enter markdown content"
              rows={20}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 justify-between pt-4 border-t border-slate-200">
            <Button
              onClick={() => router.push(`/edit/${id}`)}
              variant="outline"
            >
              Back
            </Button>
            <div className="flex gap-2">
              <Button
                onClick={() => router.push(`/result/${id}`)}
                variant="outline"
              >
                Preview
              </Button>
              <Button
                onClick={handleSave}
                disabled={saving}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
