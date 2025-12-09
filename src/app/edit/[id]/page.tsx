'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/context/AuthContext';
import { useProjectStore } from '@/lib/store/projectStore';
import Link from 'next/link';

interface EditState {
  markdownId: string;
  loading: boolean;
  error: string | null;
  hasProjectSpec: boolean;
  mode: 'spec-editor' | 'simple-editor';
}

export default function EditPage() {
  const router = useRouter();
  const params = useParams();
  const { user, getIdToken } = useAuth();
  const { loadProject } = useProjectStore();
  const id = params.id as string;

  const [editState, setEditState] = useState<EditState>({
    markdownId: id,
    loading: true,
    error: null,
    hasProjectSpec: false,
    mode: 'simple-editor',
  });

  useEffect(() => {
    if (!user) {
      setEditState(prev => ({
        ...prev,
        loading: false,
        error: 'You must be logged in to edit markdowns',
      }));
      return;
    }

    if (!id) {
      setEditState(prev => ({
        ...prev,
        loading: false,
        error: 'No markdown ID provided',
      }));
      return;
    }

    const checkProjectSpec = async () => {
      try {
        const token = await getIdToken();
        if (!token) {
          throw new Error('Unable to get authentication token');
        }

        const response = await fetch(`http://localhost:3001/api/markdowns/${id}/spec`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          loadProject(data.data);
          setEditState(prev => ({
            ...prev,
            hasProjectSpec: true,
            mode: 'spec-editor',
            loading: false,
          }));
        } else if (response.status === 400) {
          setEditState(prev => ({
            ...prev,
            hasProjectSpec: false,
            mode: 'simple-editor',
            loading: false,
          }));
        } else {
          throw new Error('Failed to load project specification');
        }
      } catch (err) {
        setEditState(prev => ({
          ...prev,
          hasProjectSpec: false,
          mode: 'simple-editor',
          loading: false,
        }));
      }
    };

    checkProjectSpec();
  }, [id, user, getIdToken]);

  if (editState.loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mb-4" />
          <p>Loading markdown...</p>
        </div>
      </div>
    );
  }

  if (editState.error) {
    return (
      <div className="space-y-6 max-w-4xl mx-auto">
        <Card className="border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="text-red-900">Error</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-red-800">{editState.error}</p>
          </CardContent>
        </Card>
        <Button onClick={() => router.push('/markdowns')} variant="outline">
          Back to Markdowns
        </Button>
      </div>
    );
  }

  // Mode 1: Édition via le système QNA (Step 1-7)
  if (editState.mode === 'spec-editor' && editState.hasProjectSpec) {
    return (
      <div className="space-y-6 max-w-4xl mx-auto">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Edit with Project Steps</h1>
          <p className="text-slate-600 mt-2">Edit your project using the same step-by-step system as creation</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Editing Options</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-slate-600">
              This markdown has a full project specification. You can edit it step-by-step just like when creating a new project.
            </p>
            
            <div className="space-y-3">
              {[1, 2, 3, 4, 5, 6, 7].map(step => (
                <Link key={step} href={`/edit/${editState.markdownId}/step-${step}`}>
                  <Button className="w-full justify-start bg-blue-600 hover:bg-blue-700 text-white">
                    Edit Step {step}
                  </Button>
                </Link>
              ))}
            </div>

            <div className="border-t border-slate-200 pt-4 mt-4">
              <Link href={`/edit/${editState.markdownId}/simple`}>
                <Button variant="outline" className="w-full">
                  Or use Simple Editor (edit markdown directly)
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        <Button onClick={() => router.push('/markdowns')} variant="ghost">
          Back to Markdowns
        </Button>
      </div>
    );
  }

  // Mode 2: Édition simple (directement le markdown)
  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Edit Markdown</h1>
        <p className="text-slate-600 mt-2">
          {editState.hasProjectSpec 
            ? 'Simple editor mode - Edit the markdown content directly'
            : 'Edit your README content directly'}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Note</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-slate-600 text-sm">
            This markdown does not have a full project specification, so you can only edit the content directly.
            {editState.hasProjectSpec && (
              <>
                {' '}<Link href={`/edit/${editState.markdownId}`} className="text-blue-600 hover:underline">
                  Click here to use the step-by-step editor
                </Link>
              </>
            )}
          </p>
        </CardContent>
      </Card>

      <Link href={`/edit/${editState.markdownId}/simple`}>
        <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white">
          Edit Markdown Content
        </Button>
      </Link>

      <Button onClick={() => router.push('/markdowns')} variant="outline">
        Back to Markdowns
      </Button>
    </div>
  );
}
