import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Navbar from '@/components/Navbar';
import { getEvent } from '@/services/events.service';
import { createEvent, updateEvent, type EventPayload } from '@/services/admin-events.service';

function toDatetimeLocal(iso: string) {
  return new Date(iso).toISOString().slice(0, 16);
}

export default function AdminEventFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState<EventPayload>({
    title: '',
    description: '',
    startDate: '',
    endDate: '',
    location: '',
    imageUrl: '',
  });
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    getEvent(Number(id))
      .then((event) => {
        setForm({
          title: event.title,
          description: event.description,
          startDate: toDatetimeLocal(event.startDate),
          endDate: toDatetimeLocal(event.endDate),
          location: event.location,
          imageUrl: event.imageUrl ?? '',
        });
      })
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, imageUrl: form.imageUrl || null };
      if (isEdit) {
        await updateEvent(Number(id), payload);
        toast.success('Evento atualizado.');
      } else {
        await createEvent(payload);
        toast.success('Evento criado.');
      }
      navigate('/admin/events', { replace: true });
    } catch {
      toast.error('Erro ao salvar evento.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="p-8 text-slate-500">Carregando...</div>;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar showBack />

      <main className="max-w-xl mx-auto px-4 py-8">
        <h2 className="text-2xl font-bold mb-6">{isEdit ? 'Editar Evento' : 'Novo Evento'}</h2>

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
            <Label htmlFor="startDate">Início</Label>
            <Input
              id="startDate"
              name="startDate"
              type="datetime-local"
              value={form.startDate}
              onChange={handleChange}
              required
            />
          </div>

          <div className="flex flex-col gap-1">
            <Label htmlFor="endDate">Fim</Label>
            <Input
              id="endDate"
              name="endDate"
              type="datetime-local"
              value={form.endDate}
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

          <div className="flex flex-col gap-1">
            <Label htmlFor="imageUrl">URL da imagem (opcional)</Label>
            <Input
              id="imageUrl"
              name="imageUrl"
              value={form.imageUrl ?? ''}
              onChange={handleChange}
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
