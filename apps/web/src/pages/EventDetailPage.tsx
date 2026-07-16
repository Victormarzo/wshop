import { useState, useEffect, useRef } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import Navbar from '@/components/Navbar';
import ActivityCalendar, { ACTIVITY_TYPE_COLOR } from '@/components/ActivityCalendar';
import { getEvent, type Event, type Activity } from '@/services/events.service';
import {
  getEnrollments,
  enroll,
  cancelEnrollment,
  type Enrollment,
} from '@/services/enrollments.service';

const ACTIVITY_TYPE_LABEL: Record<string, string> = {
  PALESTRA: 'Palestra',
  OFICINA: 'Oficina',
  VISITA_TECNICA: 'Visita Técnica',
};

const ALL_ACTIVITY_TYPES = Object.keys(ACTIVITY_TYPE_LABEL) as Activity['type'][];

export default function EventDetailPage() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();

  const [event, setEvent] = useState<Event | null>(null);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [enrolling, setEnrolling] = useState<number | null>(null);
  const [canceling, setCanceling] = useState<number | null>(null);
  const [highlightedId, setHighlightedId] = useState<number | null>(null);
  const [selectedTypes, setSelectedTypes] = useState<Set<Activity['type']>>(
    new Set(ALL_ACTIVITY_TYPES),
  );
  const activityRefs = useRef<Record<number, HTMLDivElement | null>>({});

  useEffect(() => {
    getEvent(Number(id))
      .then(setEvent)
      .catch(() => setError('Erro ao carregar evento.'))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    getEnrollments().then(setEnrollments);
  }, [location.key]);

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
      toast.success('Inscrição realizada!');
    } catch (err: unknown) {
      const response = (err as { response?: { status?: number; data?: { message?: string } } })
        ?.response;
      const status = response?.status;
      const apiMessage = response?.data?.message;
      const message =
        status === 409
          ? 'Você já está inscrito nesta atividade.'
          : status === 400 && apiMessage === 'Time conflict with another enrolled activity'
            ? 'Você já está inscrito em outra atividade nesse mesmo horário.'
            : status === 400
              ? 'Atividade sem vagas disponíveis.'
              : 'Erro ao realizar inscrição.';
      toast.error(message);
    } finally {
      setEnrolling(null);
    }
  }

  async function handleCancel(activityId: number) {
    const enrollment = enrollments.find((e) => e.activityId === activityId);
    if (!enrollment) return;

    setCanceling(activityId);
    try {
      await cancelEnrollment(enrollment.id);
      setEnrollments((prev) => prev.filter((e) => e.id !== enrollment.id));
      setEvent((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          activities: prev.activities?.map((a) =>
            a.id === activityId
              ? { ...a, _count: { enrollments: Math.max((a._count?.enrollments ?? 1) - 1, 0) } }
              : a,
          ),
        };
      });
      toast.success('Inscrição cancelada.');
    } catch {
      toast.error('Erro ao cancelar inscrição.');
    } finally {
      setCanceling(null);
    }
  }

  function handleSelectActivity(activity: Activity) {
    activityRefs.current[activity.id]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setHighlightedId(activity.id);
    setTimeout(() => setHighlightedId((id) => (id === activity.id ? null : id)), 1500);
  }

  function toggleType(type: Activity['type']) {
    setSelectedTypes((prev) => {
      const next = new Set(prev);
      if (next.has(type)) next.delete(type);
      else next.add(type);
      return next;
    });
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

  if (!loading && (error || !event))
    return <div className="p-8 text-red-500">{error || 'Evento não encontrado.'}</div>;

  const filteredActivities = event?.activities?.filter((a) => selectedTypes.has(a.type)) ?? [];

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar showBack />

      <main className="max-w-3xl mx-auto px-4 py-8">
        {loading ? (
          <>
            <Skeleton className="w-full h-52 rounded-xl mb-6" />
            <div className="mb-8 flex flex-col gap-2">
              <Skeleton className="h-7 w-1/2" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-4 w-1/4 mt-2" />
            </div>
            <Skeleton className="h-5 w-24 mb-4" />
            <div className="flex flex-col gap-4">
              {Array.from({ length: 2 }).map((_, i) => (
                <Card key={i}>
                  <CardHeader className="pb-2">
                    <Skeleton className="h-5 w-2/3" />
                  </CardHeader>
                  <CardContent className="flex flex-col gap-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-8 w-24 mt-1" />
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        ) : (
          <>
            {event!.imageUrl && (
              <img
                src={event!.imageUrl}
                alt={event!.title}
                className="w-full h-52 object-cover rounded-xl mb-6"
              />
            )}

            <div className="mb-8">
              <h2 className="text-2xl font-bold mb-1">{event!.title}</h2>
              <p className="text-slate-600 mb-4">{event!.description}</p>
              <p className="text-sm text-slate-500">{event!.location}</p>
            </div>

            {event!.activities && event!.activities.length > 0 && (
              <>
                <div className="flex flex-wrap gap-2 mb-4">
                  {ALL_ACTIVITY_TYPES.map((type) => {
                    const active = selectedTypes.has(type);
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => toggleType(type)}
                        className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full border transition-colors ${
                          active
                            ? 'border-transparent text-white'
                            : 'border-slate-300 text-slate-500 bg-white'
                        }`}
                        style={active ? { backgroundColor: ACTIVITY_TYPE_COLOR[type] } : undefined}
                      >
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{
                            backgroundColor: active ? 'white' : ACTIVITY_TYPE_COLOR[type],
                          }}
                        />
                        {ACTIVITY_TYPE_LABEL[type]}
                      </button>
                    );
                  })}
                </div>

                <ActivityCalendar
                  activities={filteredActivities}
                  eventStartDate={new Date(event!.startDate)}
                  eventEndDate={new Date(event!.endDate)}
                  onSelectActivity={handleSelectActivity}
                />
              </>
            )}

            <h3 className="text-lg font-semibold mb-4">Atividades</h3>

            {event!.activities?.length === 0 && (
              <p className="text-slate-500">Nenhuma atividade cadastrada.</p>
            )}

            {event!.activities &&
              event!.activities.length > 0 &&
              filteredActivities.length === 0 && (
                <p className="text-slate-500">Nenhuma atividade encontrada para esse filtro.</p>
              )}

            <div className="flex flex-col gap-4">
              {filteredActivities.map((activity) => {
                const enrolled = isEnrolled(activity.id);
                return (
                  <Card
                    key={activity.id}
                    ref={(el) => {
                      activityRefs.current[activity.id] = el;
                    }}
                    className={
                      highlightedId === activity.id
                        ? 'ring-2 ring-blue-500 transition-shadow'
                        : 'transition-shadow'
                    }
                  >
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
                          {activity.capacity - (activity._count?.enrollments ?? 0)} vagas
                          disponíveis
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        {enrolled ? (
                          <Button
                            size="sm"
                            variant="destructive"
                            disabled={canceling === activity.id}
                            onClick={() => handleCancel(activity.id)}
                          >
                            {canceling === activity.id ? 'Cancelando...' : 'Cancelar inscrição'}
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            disabled={enrolling === activity.id}
                            onClick={() => handleEnroll(activity.id)}
                          >
                            {enrolling === activity.id ? 'Inscrevendo...' : 'Inscrever-se'}
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
