// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { WEEKLY_HOURS_FIXTURE } from '../../../../../src/modules/opening-hours/api/opening-hours.fixtures';
import { WeeklyHoursEditor } from '../../../../../src/modules/opening-hours/components/WeeklyHoursEditor';
import { OpeningHoursPage } from '../../../../../src/modules/opening-hours/pages/OpeningHoursPage';

afterEach(() => {
  cleanup();
});

describe('WeeklyHoursEditor', () => {
  it('renders all 7 days, highlights today, and displays closed days', () => {
    render(
      <WeeklyHoursEditor
        days={WEEKLY_HOURS_FIXTURE.days}
        today={2}
        dayErrors={{}}
        onToggleDay={vi.fn()}
        onUpdateShift={vi.fn()}
        onAddSecondShift={vi.fn()}
        onRemoveSecondShift={vi.fn()}
        onRequestCopyDay={vi.fn()}
      />,
    );

    const expectedDays = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
    for (const dayName of expectedDays) {
      expect(screen.getByRole('heading', { name: dayName })).toBeTruthy();
    }

    const tuesdayCard = screen.getByRole('article', { name: 'Martes' });
    expect(tuesdayCard.getAttribute('aria-current')).toBe('date');
    expect(within(tuesdayCard).getByText('Hoy')).toBeTruthy();

    const sundayCard = screen.getByRole('article', { name: 'Domingo' });
    expect(within(sundayCard).getByRole('switch').getAttribute('aria-checked')).toBe('false');
    expect(within(sundayCard).getAllByText('Cerrado').length).toBeGreaterThanOrEqual(1);
  });

  it('triggers callbacks for switch toggle, adding/removing second shift, and shows inline error', () => {
    const onToggleDay = vi.fn();
    const onAddSecondShift = vi.fn();
    const onRemoveSecondShift = vi.fn();

    render(
      <WeeklyHoursEditor
        days={WEEKLY_HOURS_FIXTURE.days}
        today={2}
        dayErrors={{ 1: 'Los turnos del mismo día no se pueden superponer.' }}
        onToggleDay={onToggleDay}
        onUpdateShift={vi.fn()}
        onAddSecondShift={onAddSecondShift}
        onRemoveSecondShift={onRemoveSecondShift}
        onRequestCopyDay={vi.fn()}
      />,
    );

    const mondayCard = screen.getByRole('article', { name: 'Lunes' });
    expect(within(mondayCard).getByRole('alert').textContent).toContain('superponer');

    fireEvent.click(within(mondayCard).getByRole('button', { name: 'Quitar' }));
    expect(onRemoveSecondShift).toHaveBeenCalledWith(1, 1);

    const saturdayCard = screen.getByRole('article', { name: 'Sábado' });
    fireEvent.click(within(saturdayCard).getByRole('button', { name: '+ Agregar turno' }));
    expect(onAddSecondShift).toHaveBeenCalledWith(6);

    const sundayCard = screen.getByRole('article', { name: 'Domingo' });
    fireEvent.click(within(sundayCard).getByRole('switch'));
    expect(onToggleDay).toHaveBeenCalledWith(7);
  });
});

describe('OpeningHoursPage — Copy day to all flow (US-22)', () => {
  it('cancels without changing any day and confirms to replace the other 6 days keeping source intact', async () => {
    render(<OpeningHoursPage />);

    await waitFor(() => {
      expect(screen.getByRole('article', { name: 'Sábado' })).toBeTruthy();
    });

    // Sábado tiene 1 turno (09:00 a 13:30); Domingo está cerrado.
    const saturdayCard = screen.getByRole('article', { name: 'Sábado' });
    fireEvent.click(within(saturdayCard).getByRole('button', { name: 'Copiar a todos' }));

    const dialog = screen.getByRole('dialog');
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(within(dialog).getByText(/¿Copiar Sábado a todos los días\?/)).toBeTruthy();
    expect(within(dialog).getByText('09:00 a 13:30')).toBeTruthy();

    // Cancelar no modifica ningún día.
    fireEvent.click(within(dialog).getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    const sundayCardBefore = screen.getByRole('article', { name: 'Domingo' });
    expect(within(sundayCardBefore).getByRole('switch').getAttribute('aria-checked')).toBe('false');

    // Abrir de nuevo y cerrar con Escape tampoco modifica.
    fireEvent.click(within(saturdayCard).getByRole('button', { name: 'Copiar a todos' }));
    expect(screen.getByRole('dialog')).toBeTruthy();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();

    // Abrir y confirmar reemplaza los otros 6 días manteniendo intacto el sábado.
    fireEvent.click(within(saturdayCard).getByRole('button', { name: 'Copiar a todos' }));
    fireEvent.click(screen.getByRole('button', { name: 'Sí, copiar a todos' }));
    expect(screen.queryByRole('dialog')).toBeNull();

    const sundayCardAfter = screen.getByRole('article', { name: 'Domingo' });
    expect(within(sundayCardAfter).getByRole('switch').getAttribute('aria-checked')).toBe('true');
    const sundayDesde = within(sundayCardAfter).getByLabelText('Desde') as HTMLInputElement;
    const sundayHasta = within(sundayCardAfter).getByLabelText('Hasta') as HTMLInputElement;
    expect(sundayDesde.value).toBe('09:00');
    expect(sundayHasta.value).toBe('13:30');

    const saturdayDesde = within(saturdayCard).getByLabelText('Desde') as HTMLInputElement;
    const saturdayHasta = within(saturdayCard).getByLabelText('Hasta') as HTMLInputElement;
    expect(saturdayDesde.value).toBe('09:00');
    expect(saturdayHasta.value).toBe('13:30');
  });
});
