'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { checkBackendHealth } from '@/lib/api/backendClient';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function Home() {
  const [backendStatus, setBackendStatus] = useState<'checking' | 'ok' | 'error'>('checking');

  useEffect(() => {
    checkBackendHealth()
      .then((isHealthy) => setBackendStatus(isHealthy ? 'ok' : 'error'))
      .catch(() => setBackendStatus('error'));
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800">
      {/* Navigation */}
      <nav className="border-b border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                📝 Generator README AI
              </div>
            </div>
            <div className="text-xs">
              Backend:{' '}
              <span
                className={
                  backendStatus === 'ok'
                    ? 'text-green-400'
                    : 'text-red-400'
                }
              >
                {backendStatus === 'checking' && '⏳ Checking...'}
                {backendStatus === 'ok' && '✅ Connected'}
                {backendStatus === 'error' && '❌ Disconnected'}
              </span>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">
            Generate Professional README in Minutes
          </h1>
          <p className="text-xl text-slate-300 mb-8">
            Answer simple questions about your project and let AI generate comprehensive documentation
          </p>

          {backendStatus !== 'ok' && (
            <div className="bg-red-900/20 border border-red-500 text-red-300 px-4 py-3 rounded mb-8">
              ⚠️ Backend service is not available. Make sure it's running on http://localhost:3001
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              asChild
              size="lg"
              disabled={backendStatus !== 'ok'}
              className={backendStatus === 'ok' ? 'bg-blue-600 hover:bg-blue-700' : ''}
            >
              <Link href="/qna">
                🚀 Start Generating
              </Link>
            </Button>
            <Button
              variant="outline"
              size="lg"
              asChild
              className="text-slate-300 border-slate-500 hover:border-slate-400"
            >
              <a href="#features">
                Learn More
              </a>
            </Button>
          </div>
        </div>

        {/* Features Section */}
        <section id="features" className="grid md:grid-cols-3 gap-8 my-16">
          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <div className="text-3xl mb-2">🤖</div>
              <CardTitle className="text-white">AI-Powered</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-300">
                Uses GPT-4 to generate professional, customized README files
              </p>
            </CardContent>
          </Card>

          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <div className="text-3xl mb-2">🔍</div>
              <CardTitle className="text-white">Smart Validation</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-300">
                Detect configuration conflicts and get suggestions for improvements
              </p>
            </CardContent>
          </Card>
        </section>

        {/* How It Works */}
        <Card className="bg-slate-800 border-slate-700 my-16">
          <CardHeader>
            <CardTitle className="text-white text-3xl">How It Works</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {[
                {
                  step: 1,
                  title: 'Answer Questions',
                  description: 'Fill out a simple questionnaire about your project details',
                },
                {
                  step: 2,
                  title: 'Define Structure',
                  description: 'Specify entities, features, API endpoints, and more',
                },
                {
                  step: 3,
                  title: 'Validate & Review',
                  description: 'System checks for inconsistencies and suggests improvements',
                },
                {
                  step: 4,
                  title: 'Generate',
                  description: 'AI generates a professional README ready to use',
                },
                {
                  step: 5,
                  title: 'Download',
                  description: 'Copy or download your README in markdown format',
                },
              ].map((item) => (
                <div key={item.step} className="flex gap-4">
                  <div className="flex items-center justify-center w-12 h-12 rounded-full bg-blue-600 text-white font-bold flex-shrink-0">
                    {item.step}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">{item.title}</h3>
                    <p className="text-slate-300">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* CTA Button */}
        <div className="text-center mt-16">
          <Button
            asChild
            size="lg"
            disabled={backendStatus !== 'ok'}
            className={`text-lg ${backendStatus === 'ok' ? 'bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700' : ''}`}
          >
            <Link href="/qna">
              Get Started Now →
            </Link>
          </Button>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-700 mt-16 py-8 bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 text-center text-slate-400">
          <p>Generator README AI © 2024 - Powered by GPT-4</p>
        </div>
      </footer>
    </div>
  );
}
