import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useUser } from '@/contexts/UserContext';

type NavbarProps = {
  showBack?: boolean;
};

export default function Navbar({ showBack = false }: NavbarProps) {
  const navigate = useNavigate();
  const { userData, setUserData } = useUser();

  function handleSignOut() {
    setUserData({ token: '', user: null });
    navigate('/sign-in');
  }

  if (showBack) {
    return (
      <header className="bg-white border-b px-6 py-4 flex items-center gap-4">
        <Button variant="outline" size="sm" onClick={() => navigate(-1)}>
          ← Voltar
        </Button>
        <h1 className="text-xl font-bold">wshop</h1>
      </header>
    );
  }

  return (
    <header className="bg-white border-b px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <h1 className="text-xl font-bold">wshop</h1>
        <Button variant="ghost" size="sm" onClick={() => navigate('/events')}>
          Eventos
        </Button>
        <Button variant="ghost" size="sm" onClick={() => navigate('/enrollments')}>
          Minhas inscrições
        </Button>
        {userData.user?.isAdmin && (
          <Button variant="ghost" size="sm" onClick={() => navigate('/admin/events')}>
            Admin
          </Button>
        )}
      </div>
      <Button variant="outline" size="sm" onClick={handleSignOut}>
        Sair
      </Button>
    </header>
  );
}
