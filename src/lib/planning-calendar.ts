import { addDays, addMonths, addWeeks, eachDayOfInterval, endOfMonth, endOfWeek, format, startOfMonth, startOfWeek } from 'date-fns';
import type { DailyActivity } from '@/hooks/useDailyActivities';

export type PlanningView = 'day' | 'week' | 'month';

export function planningDays(date: Date, view: PlanningView): Date[] {
  if (view === 'day') return [date];
  if (view === 'week') return eachDayOfInterval({ start: startOfWeek(date, { weekStartsOn: 1 }), end: endOfWeek(date, { weekStartsOn: 1 }) });
  return eachDayOfInterval({ start: startOfMonth(date), end: endOfMonth(date) });
}

export function movePlanningDate(date: Date, view: PlanningView, direction: number): Date {
  if (view === 'day') return addDays(date, direction);
  if (view === 'week') return addWeeks(date, direction);
  return addMonths(date, direction);
}

export function activitiesForDay(activities: DailyActivity[], day: Date): DailyActivity[] {
  const key = format(day, 'yyyy-MM-dd');
  return activities.filter(a => a.isPlanned && a.activityDate === key)
    .sort((a, b) => (a.startTime || '99:99').localeCompare(b.startTime || '99:99'));
}

export function formatPlanningDuration(minutes: number): string {
  return minutes >= 60 ? `${Math.floor(minutes / 60)}h${minutes % 60 ? ` ${minutes % 60}min` : ''}` : `${minutes}min`;
}