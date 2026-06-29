import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { getEvent, type Event } from '@/services/events.service';
import { getEnrollments, enroll, type Enrollment } from '@/services/enrollments.service';

const ACTIVITY_TYPE_LABEL: Record<string, string> = {
  PALESTRA: 'Palestra',
  OFICINA: 'Oficina',
  VISITA_TECNICA: 'Visita Técnica',
};

export default function EventDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [event, setEvent] = useState<Event | null>(null);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [enrolling, setEnrolling] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<Record<number, string>>({});

  useEffect(() => {
    async function load() {
      try {
        const [eventData, enrollmentsData] = await Promise.all([
          getEvent(Number(id)),
          getEnrollments(),
        ]);
        setEvent(eventData);
        setEnrollments(enrollmentsData);
      } catch {
        setError('Erro ao carregar evento.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  async function handleEnroll(activityId: number) {
    setEnrolling(activityId);
    try {
      const enrollment = await enroll(activityId);
      setEnrollments((prev) => [...prev, enrollment]);
      setEvent((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          activities: prev.activities?.map((a) =>
            a.id === activityId
              ? { ...a, _count: { enrollments: (a._count?.enrollments ?? 0) + 1 } }
              : a,
          ),
        };
      });
      setFeedback((prev) => ({ ...prev, [activityId]: 'Inscrição realizada!' }));
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      const message =
        status === 409
          ? 'Você já está inscrito.'
          : status === 400
            ? 'Atividade sem vagas.'
            : 'Erro ao realizar inscrição.';
      setFeedback((prev) => ({ ...prev, [activityId]: message }));
    } finally {
      setEnrolling(null);
    }
  }

  function isEnrolled(activityId: number) {
    return enrollments.some((e) => e.activityId === activityId);
  }

  function formatDateTime(dateStr: string) {
    return new Date(dateStr).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  if (loading) return <div className="p-8 text-slate-500">Carregando...</div>;
  if (error || !event)
    return <div className="p-8 text-red-500">{error || 'Evento não encontrado.'}</div>;

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b px-6 py-4 flex items-center gap-4">
        <Button variant="outline" size="sm" onClick={() => navigate('/events')}>
          ← Voltar
        </Button>
        <h1 className="text-xl font-bold">wshop</h1>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-1">{event.title}</h2>
          <p className="text-slate-600 mb-4">{event.description}</p>
          <p className="text-sm text-slate-500">{event.location}</p>
        </div>

        <h3 className="text-lg font-semibold mb-4">Atividades</h3>

        {event.activities?.length === 0 && (
          <p className="text-slate-500">Nenhuma atividade cadastrada.</p>
        )}

        <div className="flex flex-col gap-4">
          {event.activities?.map((activity) => {
            const enrolled = isEnrolled(activity.id);
            return (
              <Card key={activity.id}>
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-4">
                    <CardTitle className="text-base">{activity.title}</CardTitle>
                    <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded-full whitespace-nowrap">
                      {ACTIVITY_TYPE_LABEL[activity.type]}
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="flex flex-col gap-3">
                  <p className="text-sm text-slate-600">{activity.description}</p>
                  <div className="text-xs text-slate-500 flex flex-col gap-0.5">
                    <p>
                      {formatDateTime(activity.startTime)} — {formatDateTime(activity.endTime)}
                    </p>
                    <p>{activity.location}</p>
                    <p>
                      {activity.capacity - (activity._count?.enrollments ?? 0)} vagas disponíveis
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Button
                      size="sm"
                      disabled={enrolled || enrolling === activity.id}
                      onClick={() => handleEnroll(activity.id)}
                    >
                      {enrolled
                        ? 'Inscrito'
                        : enrolling === activity.id
                          ? 'Inscrevendo...'
                          : 'Inscrever-se'}
                    </Button>
                    {feedback[activity.id] && (
                      <p className="text-sm text-slate-600">{feedback[activity.id]}</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </main>
    </div>
  );
}
