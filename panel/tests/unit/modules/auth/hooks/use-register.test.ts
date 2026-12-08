import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { registerOwnerFixture } from '../../../../../src/modules/auth/api/auth.fixtures';
import { useRegister } from '../../../../../src/modules/auth/hooks/use-register';

function mockFetch(response: Response | Error) {
  const fetchMock = vi.fn(() =>
    response instanceof Error ? Promise.reject(response) : Promise.resolve(response),
  );
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

// Ejecutor mínimo de hooks de React en entorno Node sin jsdom.
function createHookHarness<T>(useHook: () => T) {
  const states: unknown[] = [];
  let cursor = 0;
  let current!: T;

  function render() {
    cursor = 0;
    function Probe() {
      current = useHook();
      return null;
    }
    renderToStaticMarkup(createElement(Probe));
    return current;
  }

  return {
    get current() {
      return current;
    },
    states,
    get cursor() {
      return cursor;
    },
    set cursor(value: number) {
      cursor = value;
    },
    render,
  };
}

let activeHarness: ReturnType<typeof createHookHarness<ReturnType<typeof useRegister>>> | null =
  null;

vi.mock('react', async () => {
  const actual = await vi.importActual<typeof import('react')>('react');
  return {
    ...actual,
    useState<S>(initialState: S | (() => S)) {
      if (!activeHarness) {
        return actual.useState(initialState);
      }
      const harness = activeHarness;
      const index = harness.cursor++;
      if (!(index in harness.states)) {
        harness.states[index] =
          typeof initialState === 'function' ? (initialState as () => S)() : initialState;
      }
      const setState = (next: S | ((prev: S) => S)) => {
        const prev = harness.states[index] as S;
        harness.states[index] = typeof next === 'function' ? (next as (prev: S) => S)(prev) : next;
        harness.render();
      };
      return [harness.states[index] as S, setState] as const;
    },
  };
});

function mountUseRegister() {
  const harness = createHookHarness(useRegister);
  activeHarness = harness;
  harness.render();
  return harness;
}

afterEach(() => {
  activeHarness = null;
  vi.unstubAllGlobals();
});

describe('useRegister', () => {
  it('registra al dueño y guarda registeredUser sin errores', async () => {
    mockFetch(json(registerOwnerFixture, 201));
    const hook = mountUseRegister();

    expect(hook.current.isSubmitting).toBe(false);
    expect(hook.current.apiError).toBeNull();
    expect(hook.current.registeredUser).toBeNull();

    await hook.current.submitRegister({
      name: 'María López',
      email: 'duena@ejemplo.com',
      password: 'una-clave-segura',
    });

    expect(hook.current.isSubmitting).toBe(false);
    expect(hook.current.apiError).toBeNull();
    expect(hook.current.registeredUser).toEqual(registerOwnerFixture);
  });

  it('traduce EMAIL_TAKEN a un mensaje en español cuando el correo ya existe', async () => {
    mockFetch(
      json(
        {
          error: {
            code: 'EMAIL_TAKEN',
            message: 'Backend internal message',
            details: [],
          },
        },
        409,
      ),
    );
    const hook = mountUseRegister();

    await hook.current.submitRegister({
      name: 'María López',
      email: 'duena@ejemplo.com',
      password: 'una-clave-segura',
    });

    expect(hook.current.isSubmitting).toBe(false);
    expect(hook.current.registeredUser).toBeNull();
    expect(hook.current.apiError).toContain('Ya existe una cuenta');
  });

  it('traduce NETWORK_ERROR cuando no se puede conectar con el servidor', async () => {
    mockFetch(new TypeError('fetch failed'));
    const hook = mountUseRegister();

    await hook.current.submitRegister({
      name: 'María López',
      email: 'duena@ejemplo.com',
      password: 'una-clave-segura',
    });

    expect(hook.current.isSubmitting).toBe(false);
    expect(hook.current.registeredUser).toBeNull();
    expect(hook.current.apiError).toContain('conectar con el servidor');
  });
});
