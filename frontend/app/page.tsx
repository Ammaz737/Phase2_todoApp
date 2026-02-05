// filepath: frontend/app/page.tsx
'use client'
// Premium landing page

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { authClient } from '@/lib/auth';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    if (authClient.isAuthenticated()) {
      router.push('/dashboard');
    }
  }, [router]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden" style={{ background: 'var(--background)' }}>
      {/* Subtle background gradient */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div 
          className="absolute top-1/3 left-1/3 w-96 h-96 rounded-full opacity-10 blur-3xl"
          style={{ background: 'radial-gradient(circle, var(--primary) 0%, transparent 70%)' }}
        />
        <div 
          className="absolute bottom-1/3 right-1/3 w-96 h-96 rounded-full opacity-10 blur-3xl"
          style={{ background: 'radial-gradient(circle, var(--primary-hover) 0%, transparent 70%)' }}
        />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-4xl mx-auto text-center">
        {/* Logo */}
        <div className="inline-flex items-center gap-2 mb-6">
          <div 
            className="w-12 h-12 rounded-xl flex items-center justify-center"
            style={{ background: 'var(--primary)' }}
          >
            <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold" style={{ color: 'var(--foreground)' }}>
            Todoly
          </h1>
        </div>

        {/* Hero text */}
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4" style={{ color: 'var(--foreground)' }}>
          Enterprise Task Management
        </h2>
        <p className="text-lg sm:text-xl mb-8 sm:mb-12 max-w-2xl mx-auto" style={{ color: 'var(--foreground-muted)' }}>
          The premium task management platform for modern teams. Simple, powerful, and beautifully designed.
        </p>

        {/* CTA buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 mb-12 sm:mb-16 w-full sm:w-auto px-4 sm:px-0">
          <Link href="/signup" className="btn-primary px-6 py-3 text-base w-full sm:w-auto">
            Get Started
          </Link>
          <Link href="/login" className="btn-secondary px-6 py-3 text-base w-full sm:w-auto">
            Sign In
          </Link>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8 max-w-3xl mx-auto">
          <div className="text-center">
            <div className="w-12 h-12 rounded-lg mx-auto mb-4 flex items-center justify-center" style={{ background: 'var(--background-elevated)', border: '1px solid var(--border)' }}>
              <svg className="w-6 h-6" style={{ color: 'var(--primary)' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h3 className="text-sm font-semibold mb-2" style={{ color: 'var(--foreground)' }}>Lightning Fast</h3>
            <p className="text-sm" style={{ color: 'var(--foreground-muted)' }}>Optimized for speed and performance</p>
          </div>

          <div className="text-center">
            <div className="w-12 h-12 rounded-lg mx-auto mb-4 flex items-center justify-center" style={{ background: 'var(--background-elevated)', border: '1px solid var(--border)' }}>
              <svg className="w-6 h-6" style={{ color: 'var(--success)' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <h3 className="text-sm font-semibold mb-2" style={{ color: 'var(--foreground)' }}>Secure</h3>
            <p className="text-sm" style={{ color: 'var(--foreground-muted)' }}>Enterprise-grade security</p>
          </div>

          <div className="text-center">
            <div className="w-12 h-12 rounded-lg mx-auto mb-4 flex items-center justify-center" style={{ background: 'var(--background-elevated)', border: '1px solid var(--border)' }}>
              <svg className="w-6 h-6" style={{ color: 'var(--warning)' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
              </svg>
            </div>
            <h3 className="text-sm font-semibold mb-2" style={{ color: 'var(--foreground)' }}>Beautiful</h3>
            <p className="text-sm" style={{ color: 'var(--foreground-muted)' }}>Thoughtfully designed interface</p>
          </div>
        </div>

        {/* Footer */}
        <p className="mt-16 text-xs" style={{ color: 'var(--foreground-subtle)' }}>
          © 2026 Todoly. All rights reserved.
        </p>
      </div>
    </div>
  );
}
