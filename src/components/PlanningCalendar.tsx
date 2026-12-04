import { useEffect, useRef, useState } from 'react';
import { eachDayOfInterval, endOfMonth, endOfWeek, format, isSameMonth, parseISO, startOfMonth, startOfWeek } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { CalendarDays, CheckCircle2, ChevronLeft, ChevronRight, Clock, Pencil, Plus, Timer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import type { DailyActivity } from '@/hooks/useDailyActivities';
import { activitiesForDay, formatPlanningDuration, movePlanningDate, planningDays, type PlanningView } from '@/lib/planning-calendar';

interface Props {
  activities: DailyActivity[];
  onAdd: (date: string) => void;
  onEdit: (activity: DailyActivity) => void;
  onComplete: (activity: DailyActivity) => void;
  linkedName: (activity: DailyActivity) => string | undefined;
}

export function PlanningCalendar({ activities, onAdd, onEdit, onComplete, linkedName }: Props) {
  const [view, setView] = useState<PlanningView>('week');
  const [date, setDate] = useState(new Date());
  const weekScroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (view !== 'week') return;
    const scroller = weekScroller.current;
    const selected = scroller?.querySelector<HTMLElement>(`[data-day="${format(date, 'yyyy-MM-dd')}"]`);
    if (scroller && selected) scroller.scrollLeft = selected.offsetLeft - scroller.offsetLeft;
  }, [date, view]);
  const today = format(new Date(), 'yyyy-MM-dd');
  const days = planningDays(date, view);
  const keys = new Set(days.map(d => format(d, 'yyyy-MM-dd')));
  const visible = activities.filter(a => a.isPlanned && keys.has(a.activityDate));
  const overdue = activities.filter(a => a.isPlanned && a.activityDate < today);
  const title = view === 'day' ? format(date, "EEEE, dd 'de' MMMM", { locale: ptBR })
    : view === 'month' ? format(date, 'MMMM yyyy', { locale: ptBR })
    : `${format(days[0], 'dd MMM', { locale: ptBR })} — ${format(days[6], 'dd MMM yyyy', { locale: ptBR })}`;

  const renderActivity = (activity: DailyActivity) => {
    const name = linkedName(activity);
    return (
      <article key={activity.id} className="min-w-0 rounded-lg border border-border bg-card/60 p-3 space-y-2">
        <div className="flex items-center gap-1 text-xs text-primary">
          <Clock className="h-3.5 w-3.5 shrink-0" />
          <span>{activity.startTime || 'Sem horário'}{activity.endTime && ` – ${activity.endTime}`}</span>
        </div>
        <h4 className="font-semibold text-sm break-words">{activity.title}</h4>
        {activity.description && <p className="text-xs text-muted-foreground whitespace-pre-wrap break-words line-clamp-3">{activity.description}</p>}
        {name && <p className="text-xs text-accent break-words">{name}</p>}
        {activity.observations && <p className="text-xs text-muted-foreground italic break-words line-clamp-2">{activity.observations}</p>}
        <div className="flex items-center justify-between gap-1 border-t border-border/60 pt-2">
          <span className="text-xs text-muted-foreground break-words">{activity.durationMinutes > 0 ? formatPlanningDuration(activity.durationMinutes) : activity.category}</span>
          <div className="flex shrink-0">
            <Button variant="ghost" size="icon" className="h-10 w-10" aria-label={`Editar ${activity.title}`} title="Editar atividade" onClick={() => onEdit(activity)}><Pencil className="h-4 w-4" /></Button>
            <Button variant="ghost" size="icon" className="h-10 w-10 text-primary" aria-label={`Concluir ${activity.title}`} title="Marcar como realizada" onClick={() => onComplete(activity)}><CheckCircle2 className="h-4 w-4" /></Button>
          </div>
        </div>
      </article>
    );
  };

  return (
    <section aria-label="Calendário de planejamento" className="min-w-0 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1" role="group" aria-label="Visualização do planejamento">
          {([['day', 'Diária'], ['week', 'Semanal'], ['month', 'Mensal']] as const).map(([key, label]) => (
            <Button key={key} size="sm" variant={view === key ? 'default' : 'outline'} aria-pressed={view === key} onClick={() => setView(key)}>{label}</Button>
          ))}
        </div>
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon" aria-label="Período anterior" title="Período anterior" onClick={() => setDate(movePlanningDate(date, view, -1))}><ChevronLeft className="h-4 w-4" /></Button>
          <Button variant="outline" size="sm" onClick={() => setDate(new Date())}>Hoje</Button>
          <Button variant="outline" size="icon" aria-label="Próximo período" title="Próximo período" onClick={() => setDate(movePlanningDate(date, view, 1))}><ChevronRight className="h-4 w-4" /></Button>
          <Input type="date" aria-label="Data do planejamento" className="w-36 min-w-0" value={format(date, 'yyyy-MM-dd')} onChange={e => { const next = parseISO(e.target.value); if (!Number.isNaN(next.getTime())) setDate(next); }} />
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold capitalize text-foreground">{title}</h3>
        <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" />{visible.length} atividade(s)</span>
          <span className="flex items-center gap-1"><Timer className="h-3.5 w-3.5" />{formatPlanningDuration(visible.reduce((sum, a) => sum + a.durationMinutes, 0))} planejadas</span>
        </div>
      </div>
      {overdue.length > 0 && <Button variant="ghost" className="text-destructive h-auto whitespace-normal text-left justify-start px-0" onClick={() => { const first = [...overdue].sort((a, b) => a.activityDate.localeCompare(b.activityDate))[0]; if (first) { setDate(parseISO(first.activityDate)); setView('day'); } }}>{overdue.length} atividade(s) atrasada(s) <ChevronRight className="ml-1 h-4 w-4 shrink-0" /></Button>}
      {view === 'month' ? (
        <div className="min-w-0">
          <div className="grid grid-cols-7 border-b border-border">
            {['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'].map(d => <span key={d} className="py-2 text-center text-xs text-muted-foreground">{d}</span>)}
          </div>
          <div className="grid grid-cols-7">
            {eachDayOfInterval({ start: startOfWeek(startOfMonth(date), { weekStartsOn: 1 }), end: endOfWeek(endOfMonth(date), { weekStartsOn: 1 }) }).map(day => {
              const items = activitiesForDay(activities, day);
              const key = format(day, 'yyyy-MM-dd');
              return <Button key={key} variant="ghost" aria-label={`${format(day, 'dd/MM/yyyy')}, ${items.length} atividades`} onClick={() => { setDate(day); setView('day'); }} className={`h-20 sm:h-28 min-w-0 rounded-none border-b border-r border-border p-1 sm:p-2 flex flex-col items-start justify-start gap-1 ${!isSameMonth(day, date) ? 'text-muted-foreground/50' : ''} ${key === today ? 'bg-primary/10 text-primary' : ''}`}>
                <span className="text-xs font-semibold">{format(day, 'd')}</span>
                {items.length > 0 && <><span className="text-[10px] sm:text-xs text-primary">{items.length}<span className="hidden sm:inline"> atividade(s)</span></span><span className="hidden sm:block max-w-full truncate text-[10px] text-muted-foreground">{items[0].title}</span><span className="text-[10px] text-muted-foreground">{formatPlanningDuration(items.reduce((sum, a) => sum + a.durationMinutes, 0))}</span></>}
              </Button>;
            })}
          </div>
        </div>
      ) : (
        <div ref={weekScroller} className={view === 'week' ? 'relative overflow-x-auto pb-3 snap-x snap-proximity' : ''}>
          <div className={view === 'week' ? 'grid grid-cols-[repeat(7,minmax(240px,1fr))] lg:grid-cols-7 gap-3' : 'space-y-3'}>
            {days.map(day => {
              const key = format(day, 'yyyy-MM-dd');
              const items = activitiesForDay(activities, day);
              return <div key={key} data-day={key} className="min-w-0 snap-start space-y-3">
                <div className={`flex items-center justify-between gap-2 border-b pb-2 ${key === today ? 'border-primary text-primary' : 'border-border'}`}>
                  <div className="min-w-0"><h4 className="text-sm font-semibold capitalize">{format(day, 'EEE, dd/MM', { locale: ptBR })}{key === today && <Badge variant="outline" className="ml-2 text-[10px]">Hoje</Badge>}</h4><p className="mt-1 text-xs text-muted-foreground">{items.length} atividade(s) · {formatPlanningDuration(items.reduce((sum, a) => sum + a.durationMinutes, 0))}</p></div>
                  <Button variant="outline" size="icon" className="shrink-0" aria-label={`Planejar em ${format(day, 'dd/MM/yyyy')}`} title="Planejar neste dia" onClick={() => onAdd(key)}><Plus className="h-4 w-4" /></Button>
                </div>
                {items.length ? items.map(renderActivity) : <p className="py-8 text-center text-xs text-muted-foreground">Sem atividades planejadas.</p>}
              </div>;
            })}
          </div>
        </div>
      )}
    </section>
  );
}