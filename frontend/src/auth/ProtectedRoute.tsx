import type { ReactNode } from 'react';
import { useAuth } from './AuthContext';
import { Button } from '@/components/ui/button';

interface ProtectedRouteProps {
  children: ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, login } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4">
        <h1 className="text-2xl font-bold">Pilot Service</h1>
        <p className="text-muted-foreground">Please sign in to continue</p>
        <Button onClick={login}>Sign In</Button>
      </div>
    );
  }

  return <>{children}</>;
}
