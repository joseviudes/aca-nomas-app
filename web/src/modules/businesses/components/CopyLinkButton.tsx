'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/shared/ui/Button';
import { cx } from '@/shared/ui/class-names';

type CopyState = 'idle' | 'copied' | 'error';
type CopyLinkSurface = 'light' | 'brand';

type CopyLinkButtonProps = {
  path: string;
  surface?: CopyLinkSurface;
};

const NOTICE_MS = 3000;

const notices: Record<CopyState, string> = {
  idle: '',
  copied: 'Enlace copiado',
  error: 'No se pudo copiar. Copiá la dirección desde la barra del navegador.',
};

// Copia el enlace de la ficha (US-08 y US-10). Es lo único de cliente de la ficha: el resto se arma
// en el servidor. Se arma con el origen y la ruta, sin la query ni el #, para compartir siempre lo mismo.
export function CopyLinkButton({ path, surface = 'light' }: CopyLinkButtonProps) {
  const [state, setState] = useState<CopyState>('idle');
  const timeout = useRef<ReturnType<typeof setTimeout>>(undefined);
  const isBrand = surface === 'brand';

  useEffect(() => () => clearTimeout(timeout.current), []);

  async function copy() {
    clearTimeout(timeout.current);

    // Se vacía antes de copiar: si se toca dos veces seguidas, el lector de pantalla lo anuncia de nuevo.
    setState('idle');

    try {
      // navigator.clipboard solo existe en https o en localhost.
      if (!navigator.clipboard) throw new Error('Clipboard API unavailable');

      await navigator.clipboard.writeText(`${window.location.origin}${path}`);

      setState('copied');
      timeout.current = setTimeout(() => setState('idle'), NOTICE_MS);
    } catch {
      setState('error');
    }
  }

  return (
    <div className={cx('flex flex-col gap-2', isBrand ? 'w-full' : 'items-start')}>
      {isBrand ? (
        <button
          type="button"
          onClick={copy}
          className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-full border-2 border-paper bg-transparent px-5 text-base font-bold text-paper"
        >
          Copiar el enlace
        </button>
      ) : (
        <Button variant="secondary" onClick={copy}>
          Copiar el enlace
        </Button>
      )}
      {/* Siempre montado: el lector de pantalla anuncia el cambio de texto. */}
      <p role="status" className={cx('text-sm font-bold', isBrand ? 'text-accent' : 'text-brand')}>
        {notices[state]}
      </p>
    </div>
  );
}
