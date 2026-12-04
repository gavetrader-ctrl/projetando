import { describe, expect, it } from 'vitest';
import { format, parseISO } from 'date-fns';
import { activitiesForDay, movePlanningDate, planningDays } from '@/lib/planning-calendar';
import type { DailyActivity } from '@/hooks/useDailyActivities';

const activity = (id: string, date: string, time: string, isPlanned = true): DailyActivity => ({ id, title: id, activityDate: date, startTime: time, isPlanned, description: '', category: 'geral', endTime: '', projectId: null, ideaId: null, durationMinutes: 60, observations: '', createdAt: '' });

describe('Calendário de planejamento', () => {
  it('mostra apenas a data escolhida no planejamento diário', () => {
    expect(planningDays(parseISO('2026-12-04'), 'day').map(d => format(d, 'yyyy-MM-dd'))).toEqual(['2026-12-04']);
  });
  it('exibe sete dias da segunda ao domingo inclusive na virada do mês', () => {
    expect(planningDays(parseISO('2026-12-04'), 'week').map(d => format(d, 'yyyy-MM-dd'))).toEqual(['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06']);
  });
  it('inclui todos os dias do mês selecionado, inclusive fevereiro bissexto', () => {
    const days = planningDays(parseISO('2028-02-15'), 'month');
    expect(days).toHaveLength(29);
    expect(format(days[0], 'yyyy-MM-dd')).toBe('2028-02-01');
    expect(format(days[28], 'yyyy-MM-dd')).toBe('2028-02-29');
  });
  it('navega no período selecionado sem exceder os dias do próximo mês', () => {
    const date = parseISO('2026-12-31');
    expect(format(movePlanningDate(date, 'day', 1), 'yyyy-MM-dd')).toBe('2027-01-01');
    expect(format(movePlanningDate(date, 'week', -1), 'yyyy-MM-dd')).toBe('2026-12-24');
    expect(format(movePlanningDate(parseISO('2027-01-31'), 'month', 1), 'yyyy-MM-dd')).toBe('2027-02-28');
  });
  it('ordena por horário e exclui realizadas e atividades de outros dias', () => {
    const result = activitiesForDay([activity('tarde', '2026-12-04', '14:00'), activity('sem-hora', '2026-12-04', ''), activity('cedo', '2026-12-04', '08:00'), activity('realizada', '2026-12-04', '07:00', false), activity('amanhã', '2026-12-05', '06:00')], parseISO('2026-12-04'));
    expect(result.map(a => a.id)).toEqual(['cedo', 'tarde', 'sem-hora']);
  });
});