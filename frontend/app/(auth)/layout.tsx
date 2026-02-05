// filepath: frontend/app/(auth)/layout.tsx
// Server Component - Minimal layout for full-screen auth pages

import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Todoly - Sign In',
  description: 'Enterprise-grade task management',
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
