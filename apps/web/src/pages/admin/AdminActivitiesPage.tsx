import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import Navbar from '@/components/Navbar';
import { getEvent, type Event } from '@/services/events.service';
import { deleteActivity } from '@/services/admin-activities.service';

const ACTIVITY_TYPE_LABEL: Record<string, string> = {
  PALESTRA: 'Palestra',
  OFICINA: 'Oficina',
  VISITA_TECNICA: 'Visita Técnica',
};

export default function AdminActivitiesPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [confirmId, setConfirmId] = useState<number | null>(null);

  useEffect(() => {
    getEvent(Number(id))
      .then(setEvent)
      .finally(() => setLoading(false));
  }, [id]);

  async function handleDelete() {
    if (!confirmId) return;
    setDeleting(confirmId);
    setConfirmId(null);
    try {
      await deleteActivity(confirmId);
      setEvent((prev) =>
        prev ? { ...prev, activities: prev.activities?.filter((a) => a.id !== confirmId) } : prev,
      );
      toast.success('Atividade excluída.');
    } catch {
      toast.error('Erro ao excluir atividade.');
    } finally {
      setDeleting(null);
    }
  }

  function formatDateTime(dateStr: string) {
    return new Date(dateStr).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  if (!loading && !event) return <div className="p-8 text-red-500">Evento não encontrado.</div>;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar showBack />

      <main className="max-w-3xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold">Atividades</h2>
            <p className="text-slate-500 text-sm">{event?.title}</p>
          </div>
          <Button onClick={() => navigate(`/admin/events/${id}/activities/new`)}>
            Nova Atividade
          </Button>
        </div>

        {!loading && event?.activities?.length === 0 && (
          <p className="text-slate-500">Nenhuma atividade cadastrada.</p>
        )}

        <div className="flex flex-col gap-4">
          {loading &&
            Array.from({ length: 3 }).map((_, i) => (
              <Card key={i}>
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-4">
                    <Skeleton className="h-5 w-2/3" />
                    <div className="flex gap-2">
                      <Skeleton className="h-8 w-16" />
                      <Skeleton className="h-8 w-16" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="flex flex-col gap-1">
                  <Skeleton className="h-4 w-1/4 rounded-full" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-4 w-1/3" />
                </CardContent>
              </Card>
            ))}
          {event?.activities?.map((activity) => (
            <Card key={activity.id}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-4">
                  <CardTitle className="text-base">{activity.title}</CardTitle>
                  <div className="flex gap-2 shrink-0">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        navigate(`/admin/activities/${activity.id}/edit`, { state: { activity } })
                      }
                    >
                      Editar
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-red-600 hover:text-red-700"
                      disabled={deleting === activity.id}
                      onClick={() => setConfirmId(activity.id)}
                    >
                      Excluir
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="text-sm text-slate-600 flex flex-col gap-1">
                <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full w-fit">
                  {ACTIVITY_TYPE_LABEL[activity.type]}
                </span>
                <p>
                  {formatDateTime(activity.startTime)} — {formatDateTime(activity.endTime)}
                </p>
                <p>
                  {activity.location} · {activity.capacity} vagas
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>

      <AlertDialog open={confirmId !== null} onOpenChange={() => setConfirmId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir atividade?</AlertDialogTitle>
            <AlertDialogDescription>
              Todas as inscrições nesta atividade serão removidas permanentemente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction className="bg-red-600 hover:bg-red-700" onClick={handleDelete}>
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
