import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useUser } from '@/contexts/UserContext';
import useAsync from '@/hooks/useAsync';
import { getEvents, type Event } from '@/services/events.service';

export default function EventsPage() {
  const navigate = useNavigate();
  const { setUserData } = useUser();
  const { data: events, loading, error } = useAsync<Event[]>(getEvents);

  function handleSignOut() {
    setUserData({ token: '', user: null });
    navigate('/sign-in');
  }

  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold">wshop</h1>
          <Button variant="ghost" size="sm" onClick={() => navigate('/events')}>
            Eventos
          </Button>
          <Button variant="ghost" size="sm" onClick={() => navigate('/enrollments')}>
            Minhas inscrições
          </Button>
        </div>
        <Button variant="outline" size="sm" onClick={handleSignOut}>
          Sair
        </Button>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8">
        <h2 className="text-2xl font-bold mb-6">Eventos</h2>

        {loading && <p className="text-slate-500">Carregando...</p>}
        {error && <p className="text-red-500">Erro ao carregar eventos.</p>}

        {events && events.length === 0 && (
          <p className="text-slate-500">Nenhum evento disponível.</p>
        )}

        <div className="flex flex-col gap-4">
          {events?.map((event) => (
            <Card
              key={event.id}
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => navigate(`/events/${event.id}`)}
            >
              <CardHeader>
                <CardTitle>{event.title}</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-1 text-sm text-slate-600">
                <p>{event.description}</p>
                <p className="mt-2">
                  {formatDate(event.startDate)} — {formatDate(event.endDate)}
                </p>
                <p>{event.location}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>
    </div>
  );
}
