'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

function ResultContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get('id');

  const [readme, setReadme] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (!id) {
      setError('No project ID provided');
      setLoading(false);
      return;
    }

    const fetchResult = async () => {
      try {
        const response = await fetch(`http://localhost:3001/api/result/${id}`);
        if (!response.ok) {
          throw new Error('Failed to fetch result');
        }
        const data = await response.json();
        setReadme(data.readme);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchResult();
  }, [id]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(readme);
      alert('README copied to clipboard!');
    } catch {
      alert('Failed to copy to clipboard');
    }
  };

  const handleDownload = () => {
    const element = document.createElement('a');
    element.setAttribute('href', `data:text/plain;charset=utf-8,${encodeURIComponent(readme)}`);
    element.setAttribute('download', 'README.md');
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
          <p>Generating your README...</p>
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
        <Button onClick={() => router.push('/')}>
          Back to Home
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Generated README</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2 flex-wrap">
            <Button onClick={handleCopy} variant="outline">
              Copy to Clipboard
            </Button>
            <Button onClick={handleDownload} variant="outline">
              Download as .md
            </Button>
            <Button onClick={() => router.push('/')} variant="outline">
              Create Another
            </Button>
          </div>

          {/* README Preview - Professional Style */}
          <div className="mt-6 overflow-auto max-h-[700px] bg-white rounded-lg border border-gray-200 p-8">
            <ReactMarkdown 
              remarkPlugins={[remarkGfm]}
              components={{
                h1: ({...props}) => (
                  <h1 className="text-4xl font-bold text-gray-900 border-b-2 border-gray-300 pb-4 mb-6 mt-0" {...props} />
                ),
                h2: ({...props}) => (
                  <h2 className="text-3xl font-bold text-gray-800 border-b border-gray-200 pb-3 mb-4 mt-8" {...props} />
                ),
                h3: ({...props}) => (
                  <h3 className="text-2xl font-bold text-gray-700 mb-3 mt-6" {...props} />
                ),
                h4: ({...props}) => (
                  <h4 className="text-xl font-semibold text-gray-700 mb-2 mt-4" {...props} />
                ),
                h5: ({...props}) => (
                  <h5 className="text-lg font-semibold text-gray-700 mb-2 mt-3" {...props} />
                ),
                h6: ({...props}) => (
                  <h6 className="text-base font-semibold text-gray-700 mb-2 mt-2" {...props} />
                ),
                p: ({...props}) => (
                  <p className="text-base text-gray-700 leading-8 mb-4" {...props} />
                ),
                a: ({...props}) => (
                  <a className="text-blue-600 hover:text-blue-800 underline hover:underline-offset-2 transition-colors" {...props} />
                ),
                strong: ({...props}) => (
                  <strong className="font-semibold text-gray-900" {...props} />
                ),
                em: ({...props}) => (
                  <em className="italic text-gray-700" {...props} />
                ),
                code: ({className, ...props}: { className?: string; children?: React.ReactNode }) => 
                  className?.includes('language-') ? 
                    <code className="block bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto text-sm font-mono my-4 shadow-md" {...props} /> :
                    <code className="bg-slate-100 text-red-600 px-2 py-1 rounded font-mono text-sm" {...props} />,
                pre: ({...props}) => (
                  <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto text-sm my-4 shadow-md border border-slate-800" {...props} />
                ),
                table: ({...props}) => (
                  <table className="border-collapse w-full my-6 text-sm" {...props} />
                ),
                thead: ({...props}) => (
                  <thead className="bg-slate-100 border-b-2 border-slate-300" {...props} />
                ),
                th: ({...props}) => (
                  <th className="border border-slate-300 px-4 py-3 text-left font-semibold text-gray-900" {...props} />
                ),
                tbody: ({...props}) => (
                  <tbody className="divide-y divide-slate-200" {...props} />
                ),
                td: ({...props}) => (
                  <td className="border border-slate-300 px-4 py-3 text-gray-700" {...props} />
                ),
                tr: ({...props}) => (
                  <tr className="hover:bg-slate-50 transition-colors" {...props} />
                ),
                ul: ({...props}) => (
                  <ul className="list-disc list-outside ml-6 mb-4 space-y-2" {...props} />
                ),
                ol: ({...props}) => (
                  <ol className="list-decimal list-outside ml-6 mb-4 space-y-2" {...props} />
                ),
                li: ({...props}) => (
                  <li className="text-gray-700 leading-7" {...props} />
                ),
                blockquote: ({...props}) => (
                  <blockquote className="border-l-4 border-slate-400 pl-4 py-3 my-4 italic text-gray-600 bg-slate-50" {...props} />
                ),
                hr: ({...props}) => (
                  <hr className="my-8 border-t-2 border-gray-300" {...props} />
                ),
              }}
            >
              {readme}
            </ReactMarkdown>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default ResultContent;
