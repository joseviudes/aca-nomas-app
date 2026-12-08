// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BusinessReviewsSection } from '@/modules/businesses/components/BusinessReviewsSection';
import { ApiError } from '@/shared/api/api-error';

const openAuthModalMock = vi.fn();
let authState: {
  status: 'loading' | 'authenticated' | 'guest';
  user: { id: string; email: string; role: 'customer' | 'owner' } | null;
  openAuthModal: (mode: 'login' | 'register', options?: { hint?: string }) => void;
} = { status: 'guest', user: null, openAuthModal: openAuthModalMock };

vi.mock('@/modules/auth', () => ({
  useAuth: () => authState,
}));

const listReviewsMock = vi.fn();
const getOwnReviewMock = vi.fn();
const upsertReviewMock = vi.fn();
const deleteReviewMock = vi.fn();

vi.mock('@/modules/businesses/api/reviews.api', () => ({
  listBusinessReviews: (...args: unknown[]) => listReviewsMock(...args),
  getOwnBusinessReview: (...args: unknown[]) => getOwnReviewMock(...args),
  upsertBusinessReview: (...args: unknown[]) => upsertReviewMock(...args),
  deleteOwnBusinessReview: (...args: unknown[]) => deleteReviewMock(...args),
}));

beforeEach(() => {
  openAuthModalMock.mockReset();
  authState = { status: 'guest', user: null, openAuthModal: openAuthModalMock };
  listReviewsMock.mockReset();
  getOwnReviewMock.mockReset();
  upsertReviewMock.mockReset();
  deleteReviewMock.mockReset();
  getOwnReviewMock.mockResolvedValue({ review: null });
});

afterEach(() => {
  cleanup();
});

describe('BusinessReviewsSection', () => {
  it('shows login CTA for guests and renders reviews using ul/li (never article)', async () => {
    listReviewsMock.mockResolvedValue({
      data: [
        {
          id: 'rev-1',
          rating: 5,
          comment: 'Pan recién horneado.',
          authorLabel: 'ma***@ejemplo.com',
          createdAt: '2026-11-17T13:00:00.000Z',
          updatedAt: '2026-11-17T13:00:00.000Z',
        },
      ],
      page: 1,
      limit: 10,
      total: 1,
      ratingAverage: 5,
      ratingCount: 1,
    });

    const { container } = render(
      <BusinessReviewsSection
        slug="panaderia-la-espiga"
        initialRatingAverage={5}
        initialRatingCount={1}
      />,
    );

    const loginButton = screen.getByRole('button', {
      name: 'Iniciar sesión para calificar',
    });
    fireEvent.click(loginButton);
    expect(openAuthModalMock).toHaveBeenCalledWith('login', {
      hint: 'Ingresá o creá tu cuenta para dejar tu calificación.',
    });

    await waitFor(() => {
      expect(screen.getByText('Pan recién horneado.')).toBeTruthy();
    });

    expect(getOwnReviewMock).not.toHaveBeenCalled();
    expect(container.querySelector('#calificaciones')).not.toBeNull();
    expect(container.querySelector('ul')).not.toBeNull();
    expect(container.querySelectorAll('li')).toHaveLength(1);
    expect(container.querySelector('article')).toBeNull();
  });

  it('updates live rating label on hover and selection', async () => {
    authState = {
      status: 'authenticated',
      user: { id: 'u1', email: 'vecino@ejemplo.com', role: 'customer' },
      openAuthModal: openAuthModalMock,
    };
    listReviewsMock.mockResolvedValue({
      data: [],
      page: 1,
      limit: 10,
      total: 0,
      ratingAverage: null,
      ratingCount: 0,
    });

    render(
      <BusinessReviewsSection
        slug="panaderia-la-espiga"
        initialRatingAverage={null}
        initialRatingCount={0}
      />,
    );

    await waitFor(() => {
      expect(listReviewsMock).toHaveBeenCalled();
    });

    expect(screen.getByText('Tocá una estrella para elegir tu puntaje')).toBeTruthy();

    const star5 = screen.getByRole('button', { name: '5 estrellas' });
    fireEvent.mouseEnter(star5);
    expect(screen.getByText('5 · Excelente')).toBeTruthy();

    fireEvent.mouseLeave(screen.getByRole('group', { name: 'Elegir estrellas' }));
    expect(screen.getByText('Tocá una estrella para elegir tu puntaje')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: '3 estrellas' }));
    expect(screen.getByText('3 · Bueno')).toBeTruthy();
  });

  it('preloads own review stars, comment, and delete button for authenticated users', async () => {
    authState = {
      status: 'authenticated',
      user: { id: 'u1', email: 'vecino@ejemplo.com', role: 'customer' },
      openAuthModal: openAuthModalMock,
    };
    listReviewsMock.mockResolvedValue({
      data: [],
      page: 1,
      limit: 10,
      total: 1,
      ratingAverage: 4,
      ratingCount: 1,
    });
    getOwnReviewMock.mockResolvedValue({
      review: {
        id: 'rev-own',
        rating: 4,
        comment: 'Excelente pan casero.',
        authorLabel: 've***@ejemplo.com',
        createdAt: '2026-11-17T13:00:00.000Z',
        updatedAt: '2026-11-17T13:00:00.000Z',
      },
    });
    deleteReviewMock.mockResolvedValue(undefined);

    render(
      <BusinessReviewsSection
        slug="panaderia-la-espiga"
        initialRatingAverage={4}
        initialRatingCount={1}
      />,
    );

    await waitFor(() => {
      expect(getOwnReviewMock).toHaveBeenCalledWith('panaderia-la-espiga');
      expect(screen.getByText('Tu calificación actual')).toBeTruthy();
    });

    expect(screen.getByRole('button', { name: '4 estrellas' }).getAttribute('aria-pressed')).toBe(
      'true',
    );
    expect(screen.getByLabelText<HTMLTextAreaElement>(/Comentario/i).value).toBe(
      'Excelente pan casero.',
    );

    const deleteButton = screen.getByRole('button', { name: 'Eliminar mi calificación' });
    fireEvent.click(deleteButton);

    await waitFor(() => {
      expect(deleteReviewMock).toHaveBeenCalledWith('panaderia-la-espiga');
      expect(screen.queryByRole('button', { name: 'Eliminar mi calificación' })).toBeNull();
    });
    expect(screen.getByRole('button', { name: '4 estrellas' }).getAttribute('aria-pressed')).toBe(
      'false',
    );
    expect(screen.getByLabelText<HTMLTextAreaElement>(/Comentario/i).value).toBe('');
  });

  it('submits a rating and comment for authenticated users', async () => {
    authState = {
      status: 'authenticated',
      user: { id: 'u1', email: 'vecino@ejemplo.com', role: 'customer' },
      openAuthModal: openAuthModalMock,
    };
    listReviewsMock.mockResolvedValue({
      data: [],
      page: 1,
      limit: 10,
      total: 0,
      ratingAverage: null,
      ratingCount: 0,
    });
    upsertReviewMock.mockResolvedValue({
      id: 'rev-2',
      rating: 4,
      comment: 'Muy buena atención',
      authorLabel: 've***@ejemplo.com',
      createdAt: '2026-11-17T13:00:00.000Z',
      updatedAt: '2026-11-17T13:00:00.000Z',
    });

    render(
      <BusinessReviewsSection
        slug="panaderia-la-espiga"
        initialRatingAverage={null}
        initialRatingCount={0}
      />,
    );

    await waitFor(() => {
      expect(listReviewsMock).toHaveBeenCalledTimes(1);
    });

    fireEvent.click(screen.getByRole('button', { name: '4 estrellas' }));
    fireEvent.change(screen.getByLabelText(/Comentario/i), {
      target: { value: 'Muy buena atención' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar calificación' }));

    await waitFor(() => {
      expect(upsertReviewMock).toHaveBeenCalledWith('panaderia-la-espiga', {
        rating: 4,
        comment: 'Muy buena atención',
      });
    });
    expect(screen.getByRole('status').textContent).toBe('Guardamos tu calificación.');
    expect(screen.getByRole('button', { name: 'Eliminar mi calificación' })).toBeTruthy();
  });

  it('shows a clear message when the owner tries to review their own business', async () => {
    authState = {
      status: 'authenticated',
      user: { id: 'owner-1', email: 'dueno@ejemplo.com', role: 'owner' },
      openAuthModal: openAuthModalMock,
    };
    listReviewsMock.mockResolvedValue({
      data: [],
      page: 1,
      limit: 10,
      total: 0,
      ratingAverage: null,
      ratingCount: 0,
    });
    upsertReviewMock.mockRejectedValue(
      new ApiError(403, 'CANNOT_REVIEW_OWN_BUSINESS', 'No podés calificar tu propio negocio'),
    );

    render(
      <BusinessReviewsSection
        slug="panaderia-la-espiga"
        initialRatingAverage={null}
        initialRatingCount={0}
      />,
    );

    await waitFor(() => {
      expect(listReviewsMock).toHaveBeenCalled();
    });

    fireEvent.click(screen.getByRole('button', { name: '5 estrellas' }));
    fireEvent.click(screen.getByRole('button', { name: 'Guardar calificación' }));

    await waitFor(() => {
      expect(screen.getByRole('alert').textContent).toBe('No podés calificar tu propio negocio.');
    });
  });
});
