import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useUser } from '@/contexts/UserContext';
import { getEnrollments, cancelEnrollment, type Enrollment } from '@/services/enrollments.service';

const ACTIVITY_TYPE_LABEL: Record<string, string> = {
  PALESTRA: 'Palestra',
  OFICINA: 'Oficina',
  VISITA_TECNICA: 'Visita Técnica',
};

export default function EnrollmentsPage() {
  const navigate = useNavigate();
  const { setUserData } = useUser();
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [canceling, setCanceling] = useState<number | null>(null);

  useEffect(() => {
    getEnrollments()
      .then(setEnrollments)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  function handleSignOut() {
    setUserData({ token: '', user: null });
    navigate('/sign-in');
  }

  async function handleCancel(e: React.MouseEvent, enrollmentId: number) {
    e.stopPropagation();
    setCanceling(enrollmentId);
    try {
      await cancelEnrollment(enrollmentId);
      setEnrollments((prev) => prev.filter((en) => en.id !== enrollmentId));
    } finally {
      setCanceling(null);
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
        <h2 className="text-2xl font-bold mb-6">Minhas inscrições</h2>

        {loading && <p className="text-slate-500">Carregando...</p>}
        {error && <p className="text-red-500">Erro ao carregar inscrições.</p>}

        {!loading && enrollments.length === 0 && (
          <p className="text-slate-500">Você ainda não se inscreveu em nenhuma atividade.</p>
        )}

        <div className="flex flex-col gap-4">
          {enrollments.map((enrollment) => (
            <Card
              key={enrollment.id}
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => navigate(`/events/${enrollment.activity?.event.id}`)}
            >
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-4">
                  <CardTitle className="text-base">{enrollment.activity?.title}</CardTitle>
                  <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded-full whitespace-nowrap">
                    {ACTIVITY_TYPE_LABEL[enrollment.activity?.type ?? ''] ??
                      enrollment.activity?.type}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="text-sm text-slate-600 flex flex-col gap-3">
                <div className="flex flex-col gap-1">
                  <p className="font-medium">{enrollment.activity?.event.title}</p>
                  <p className="text-xs text-slate-500">
                    {enrollment.activity
                      ? `${formatDateTime(enrollment.activity.startTime)} — ${formatDateTime(enrollment.activity.endTime)}`
                      : ''}
                  </p>
                  <p className="text-xs text-slate-500">{enrollment.activity?.location}</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="self-start text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
                  disabled={canceling === enrollment.id}
                  onClick={(e) => handleCancel(e, enrollment.id)}
                >
                  {canceling === enrollment.id ? 'Cancelando...' : 'Cancelar inscrição'}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>
    </div>
  );
}
