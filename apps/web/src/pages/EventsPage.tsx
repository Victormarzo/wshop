import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import Navbar from '@/components/Navbar';
import useAsync from '@/hooks/useAsync';
import { getEvents, type Event } from '@/services/events.service';

export default function EventsPage() {
  const navigate = useNavigate();
  const { data: events, loading, error } = useAsync<Event[]>(getEvents);

  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="max-w-3xl mx-auto px-4 py-8">
        <h2 className="text-2xl font-bold mb-6">Eventos</h2>

        {error && <p className="text-red-500">Erro ao carregar eventos.</p>}

        {events && events.length === 0 && (
          <p className="text-slate-500">Nenhum evento disponível.</p>
        )}

        <div className="flex flex-col gap-4">
          {loading &&
            Array.from({ length: 3 }).map((_, i) => (
              <Card key={i} className="overflow-hidden">
                <Skeleton className="w-full h-40" />
                <CardHeader>
                  <Skeleton className="h-5 w-2/3" />
                </CardHeader>
                <CardContent className="flex flex-col gap-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-4 w-1/3" />
                </CardContent>
              </Card>
            ))}
          {events?.map((event) => (
            <Card
              key={event.id}
              className="cursor-pointer hover:shadow-md transition-shadow overflow-hidden"
              onClick={() => navigate(`/events/${event.id}`)}
            >
              {event.imageUrl && (
                <img src={event.imageUrl} alt={event.title} className="w-full h-40 object-cover" />
              )}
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
