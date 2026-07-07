import { useState } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Navbar from '@/components/Navbar';
import {
  createActivity,
  updateActivity,
  type ActivityPayload,
} from '@/services/admin-activities.service';

type FormState = Omit<ActivityPayload, 'eventId'> & { eventId: number };

function toDatetimeLocal(iso: string) {
  return new Date(iso).toISOString().slice(0, 16);
}

export default function AdminActivityFormPage() {
  const { eventId, activityId } = useParams<{ eventId?: string; activityId?: string }>();
  const isEdit = Boolean(activityId);
  const navigate = useNavigate();
  const location = useLocation();

  const existingActivity = location.state?.activity;

  const [form, setForm] = useState<FormState>(() => {
    if (isEdit && existingActivity) {
      return {
        eventId: existingActivity.eventId,
        title: existingActivity.title,
        description: existingActivity.description,
        type: existingActivity.type,
        capacity: existingActivity.capacity,
        startTime: toDatetimeLocal(existingActivity.startTime),
        endTime: toDatetimeLocal(existingActivity.endTime),
        location: existingActivity.location,
      };
    }
    return {
      eventId: Number(eventId) || 0,
      title: '',
      description: '',
      type: 'PALESTRA',
      capacity: 30,
      startTime: '',
      endTime: '',
      location: '',
    };
  });

  const [saving, setSaving] = useState(false);

  const backPath = isEdit
    ? `/admin/events/${form.eventId}/activities`
    : `/admin/events/${eventId}/activities`;

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: name === 'capacity' ? Number(value) : value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      if (isEdit) {
        await updateActivity(Number(activityId), form);
        toast.success('Atividade atualizada.');
      } else {
        await createActivity(form);
        toast.success('Atividade criada.');
      }
      navigate(backPath, { replace: true });
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      const message =
        status === 400
          ? 'A atividade precisa ocorrer dentro do período do evento.'
          : 'Erro ao salvar atividade.';
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar showBack />

      <main className="max-w-xl mx-auto px-4 py-8">
        <h2 className="text-2xl font-bold mb-6">
          {isEdit ? 'Editar Atividade' : 'Nova Atividade'}
        </h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <Label htmlFor="title">Título</Label>
            <Input id="title" name="title" value={form.title} onChange={handleChange} required />
          </div>

          <div className="flex flex-col gap-1">
            <Label htmlFor="description">Descrição</Label>
            <textarea
              id="description"
              name="description"
              value={form.description}
              onChange={handleChange}
              required
              rows={3}
              className="border border-slate-200 rounded-md px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-slate-400"
            />
          </div>

          <div className="flex flex-col gap-1">
            <Label htmlFor="type">Tipo</Label>
            <select
              id="type"
              name="type"
              value={form.type}
              onChange={handleChange}
              className="border border-slate-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400 bg-white"
            >
              <option value="PALESTRA">Palestra</option>
              <option value="OFICINA">Oficina</option>
              <option value="VISITA_TECNICA">Visita Técnica</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <Label htmlFor="capacity">Vagas</Label>
            <Input
              id="capacity"
              name="capacity"
              type="number"
              min={1}
              value={form.capacity}
              onChange={handleChange}
              required
            />
          </div>

          <div className="flex flex-col gap-1">
            <Label htmlFor="startTime">Início</Label>
            <Input
              id="startTime"
              name="startTime"
              type="datetime-local"
              value={form.startTime}
              onChange={handleChange}
              required
            />
          </div>

          <div className="flex flex-col gap-1">
            <Label htmlFor="endTime">Fim</Label>
            <Input
              id="endTime"
              name="endTime"
              type="datetime-local"
              value={form.endTime}
              onChange={handleChange}
              required
            />
          </div>

          <div className="flex flex-col gap-1">
            <Label htmlFor="location">Local</Label>
            <Input
              id="location"
              name="location"
              value={form.location}
              onChange={handleChange}
              required
            />
          </div>

          <Button type="submit" disabled={saving}>
            {saving ? 'Salvando...' : 'Salvar'}
          </Button>
        </form>
      </main>
    </div>
  );
}
