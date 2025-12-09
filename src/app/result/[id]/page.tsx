'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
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

export default function ResultPage() {
  const router = useRouter();
  const params = useParams();
  const { user, getIdToken } = useAuth();
  const id = params.id as string;

  const [markdownData, setMarkdownData] = useState<MarkdownData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (!user) {
      setError('You must be logged in to view markdowns');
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
        // Handle both response.data and direct response
        const markdown = data.data || data;
        setMarkdownData(markdown);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchMarkdown();
  }, [id, user, getIdToken]);

  const handleCopy = async () => {
    if (!markdownData) return;
    try {
      const content = markdownData.markdown || markdownData.content || '';
      await navigator.clipboard.writeText(content);
      alert('README copied to clipboard!');
    } catch {
      alert('Failed to copy to clipboard');
    }
  };

  const handleDownload = () => {
    if (!markdownData) return;
    const content = markdownData.markdown || markdownData.content || '';
    const element = document.createElement('a');
    element.setAttribute(
      'href',
      `data:text/plain;charset=utf-8,${encodeURIComponent(content)}`
    );
    element.setAttribute('download', `${markdownData.projectName || 'README'}.md`);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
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

  if (error) {
    return (
      <div className="space-y-6">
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
      <div className="space-y-6">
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

  const content = markdownData.markdown || markdownData.content || '';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 mb-2">
          {markdownData.projectName}
        </h1>
        {markdownData.description && (
          <p className="text-slate-600">{markdownData.description}</p>
        )}
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Generated README</CardTitle>
            <div className="flex gap-2 flex-wrap justify-end">
              <Button onClick={handleCopy} variant="outline" size="sm">
                Copy to Clipboard
              </Button>
              <Button onClick={handleDownload} variant="outline" size="sm">
                Download
              </Button>
              <Button
                onClick={() => router.push('/markdowns')}
                variant="outline"
                size="sm"
              >
                Back to List
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Markdown Preview */}
          <div className="prose prose-sm max-w-none bg-slate-50 rounded-lg p-6 border border-slate-200">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                h1: ({ node, ...props }) => (
                  <h1 className="text-2xl font-bold mt-6 mb-4" {...props} />
                ),
                h2: ({ node, ...props }) => (
                  <h2 className="text-xl font-bold mt-5 mb-3" {...props} />
                ),
                h3: ({ node, ...props }) => (
                  <h3 className="text-lg font-bold mt-4 mb-2" {...props} />
                ),
                p: ({ node, ...props }) => (
                  <p className="mb-4 text-slate-700" {...props} />
                ),
                ul: ({ node, ...props }) => (
                  <ul className="list-disc list-inside mb-4 space-y-2" {...props} />
                ),
                ol: ({ node, ...props }) => (
                  <ol className="list-decimal list-inside mb-4 space-y-2" {...props} />
                ),
                code: ({ node, inline, ...props }: any) =>
                  inline ? (
                    <code className="bg-slate-200 rounded px-2 py-1 font-mono text-sm" {...props} />
                  ) : (
                    <code className="bg-slate-800 text-slate-100 rounded p-4 block overflow-x-auto font-mono text-sm mb-4" {...props} />
                  ),
                blockquote: ({ node, ...props }) => (
                  <blockquote className="border-l-4 border-slate-300 pl-4 italic text-slate-600 mb-4" {...props} />
                ),
                a: ({ node, ...props }) => (
                  <a className="text-blue-600 hover:underline" {...props} />
                ),
              }}
            >
              {content}
            </ReactMarkdown>
          </div>

          {/* Raw Markdown (in textarea for copy/paste) */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">
              Raw Markdown
            </label>
            <textarea
              value={content}
              readOnly
              className="w-full h-64 p-4 font-mono text-sm border border-slate-200 rounded-lg bg-slate-50"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
