import { Navigate } from 'react-router-dom';
import { useUser } from '@/contexts/UserContext';

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { userData } = useUser();
  if (!userData.token) return <Navigate to="/sign-in" replace />;
  return <>{children}</>;
}
