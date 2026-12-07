// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BusinessReviewsSection } from '@/modules/businesses/components/BusinessReviewsSection';
import { ApiError } from '@/shared/api/api-error';

let authState: {
  status: 'loading' | 'authenticated' | 'guest';
  user: { id: string; email: string; role: 'customer' | 'owner' } | null;
} = { status: 'guest', user: null };

vi.mock('@/modules/auth', () => ({
  useAuth: () => authState,
}));

const listReviewsMock = vi.fn();
const upsertReviewMock = vi.fn();
const deleteReviewMock = vi.fn();

vi.mock('@/modules/businesses/api/reviews.api', () => ({
  listBusinessReviews: (...args: unknown[]) => listReviewsMock(...args),
  upsertBusinessReview: (...args: unknown[]) => upsertReviewMock(...args),
  deleteOwnBusinessReview: (...args: unknown[]) => deleteReviewMock(...args),
}));

beforeEach(() => {
  authState = { status: 'guest', user: null };
  listReviewsMock.mockReset();
  upsertReviewMock.mockReset();
  deleteReviewMock.mockReset();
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

    const loginLink = screen.getByRole<HTMLAnchorElement>('link', {
      name: 'Iniciar sesión para calificar',
    });
    expect(loginLink.getAttribute('href')).toBe(
      '/ingresar?siguiente=%2Fnegocios%2Fpanaderia-la-espiga',
    );

    await waitFor(() => {
      expect(screen.getByText('Pan recién horneado.')).toBeTruthy();
    });

    expect(container.querySelector('ul')).not.toBeNull();
    expect(container.querySelectorAll('li')).toHaveLength(1);
    expect(container.querySelector('article')).toBeNull();
  });

  it('submits a rating and comment for authenticated users', async () => {
    authState = {
      status: 'authenticated',
      user: { id: 'u1', email: 'vecino@ejemplo.com', role: 'customer' },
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
  });

  it('shows a clear message when the owner tries to review their own business', async () => {
    authState = {
      status: 'authenticated',
      user: { id: 'owner-1', email: 'dueno@ejemplo.com', role: 'owner' },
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
