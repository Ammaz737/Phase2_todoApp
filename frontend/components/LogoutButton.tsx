// filepath: frontend/components/LogoutButton.tsx
'use client'
// Client Component - Required because: uses onClick handler and navigation

import { useRouter } from 'next/navigation';
import { authClient } from '@/lib/auth';

interface LogoutButtonProps {
  className?: string;
  variant?: 'primary' | 'secondary' | 'danger';
}

export default function LogoutButton({
  className = '',
  variant = 'secondary'
}: LogoutButtonProps) {
  const router = useRouter();

  const handleLogout = () => {
    authClient.logout();
    router.push('/login');
  };

  const variantStyles = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700',
    secondary: 'bg-gray-200 text-gray-800 hover:bg-gray-300',
    danger: 'bg-red-600 text-white hover:bg-red-700',
  };

  return (
    <button
      onClick={handleLogout}
      className={`rounded-md px-4 py-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${variantStyles[variant]} ${className}`}
    >
      Logout
    </button>
  );
}
