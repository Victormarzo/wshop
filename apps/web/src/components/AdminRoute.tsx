import { Navigate } from 'react-router-dom';
import { useUser } from '@/contexts/UserContext';

export default function AdminRoute({ children }: { children: React.ReactNode }) {
  const { userData } = useUser();
  if (!userData.token) return <Navigate to="/sign-in" replace />;
  if (!userData.user?.isAdmin) return <Navigate to="/events" replace />;
  return <>{children}</>;
}
