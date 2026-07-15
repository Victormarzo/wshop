import { useCallback, useMemo, useState } from 'react';
import {
  Calendar,
  dateFnsLocalizer,
  type Event as CalendarEvent,
  type View,
} from 'react-big-calendar';
import { endOfDay, endOfWeek, format, getDay, parse, startOfDay, startOfWeek } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import type { Activity } from '@/services/events.service';

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales: { 'pt-BR': ptBR },
});

export const ACTIVITY_TYPE_COLOR: Record<Activity['type'], string> = {
  PALESTRA: '#2563eb',
  OFICINA: '#16a34a',
  VISITA_TECNICA: '#d97706',
};

const messages = {
  today: 'Hoje',
  previous: 'Anterior',
  next: 'Próximo',
  month: 'Mês',
  week: 'Semana',
  day: 'Dia',
  agenda: 'Agenda',
  date: 'Data',
  time: 'Hora',
  event: 'Atividade',
  noEventsInRange: 'Nenhuma atividade nesse período.',
  showMore: (total: number) => `+ ${total} mais`,
};

const formats = {
  timeGutterFormat: 'HH:mm',
  eventTimeRangeFormat: ({ start, end }: { start: Date; end: Date }) =>
    `${format(start, 'HH:mm')} – ${format(end, 'HH:mm')}`,
  dayFormat: (date: Date) => format(date, 'EEE dd/MM', { locale: ptBR }),
  dayHeaderFormat: (date: Date) => format(date, "EEEE, dd 'de' MMMM", { locale: ptBR }),
};

type ActivityCalendarEvent = Omit<CalendarEvent, 'resource'> & { resource: Activity };

type ActivityCalendarProps = {
  activities: Activity[];
  eventStartDate: Date;
  eventEndDate: Date;
  onSelectActivity?: (activity: Activity) => void;
};

function periodOverlapsRange(candidate: Date, view: View, rangeStart: Date, rangeEnd: Date) {
  const periodStart =
    view === 'day' ? startOfDay(candidate) : startOfWeek(candidate, { locale: ptBR });
  const periodEnd = view === 'day' ? endOfDay(candidate) : endOfWeek(candidate, { locale: ptBR });
  return periodStart <= rangeEnd && periodEnd >= rangeStart;
}

export default function ActivityCalendar({
  activities,
  eventStartDate,
  eventEndDate,
  onSelectActivity,
}: ActivityCalendarProps) {
  const [view, setView] = useState<View>('week');
  const [date, setDate] = useState<Date>(eventStartDate);

  const events = useMemo<ActivityCalendarEvent[]>(
    () =>
      activities.map((activity) => ({
        title: activity.title,
        start: new Date(activity.startTime),
        end: new Date(activity.endTime),
        resource: activity,
      })),
    [activities],
  );

  const eventPropGetter = useCallback(
    (event: ActivityCalendarEvent) => ({
      style: { backgroundColor: ACTIVITY_TYPE_COLOR[event.resource.type], border: 'none' },
    }),
    [],
  );

  const handleNavigate = useCallback(
    (newDate: Date) => {
      if (periodOverlapsRange(newDate, view, eventStartDate, eventEndDate)) {
        setDate(newDate);
      } else if (newDate < eventStartDate) {
        setDate(eventStartDate);
      } else {
        setDate(eventEndDate);
      }
    },
    [view, eventStartDate, eventEndDate],
  );

  if (activities.length === 0) return null;

  return (
    <div className="activity-calendar bg-white border border-slate-200 rounded-xl p-4 mb-8">
      <Calendar
        localizer={localizer}
        events={events}
        view={view}
        onView={setView}
        views={['week', 'day']}
        date={date}
        onNavigate={handleNavigate}
        culture="pt-BR"
        messages={messages}
        formats={formats}
        min={new Date(0, 0, 0, 7, 0, 0)}
        max={new Date(0, 0, 0, 22, 0, 0)}
        style={{ height: 500 }}
        eventPropGetter={eventPropGetter}
        onSelectEvent={(event) => onSelectActivity?.(event.resource)}
      />
    </div>
  );
}
