import type { ButtonHTMLAttributes } from 'react';
import { cx } from './class-names';

// primary: la acción principal de la web (lima). brand: la principal del panel (verde oscuro).
// secondary: acciones de menor peso, con borde.
type ButtonVariant = 'primary' | 'brand' | 'secondary';

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-accent-ink hover:opacity-90',
  brand: 'bg-brand text-on-brand hover:opacity-90 dark:bg-accent dark:text-accent-ink',
  secondary:
    'border-2 border-brand bg-transparent text-brand hover:bg-mint dark:border-brand-light dark:text-brand-light',
};

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
};

// Copia idéntica en web/ y panel/ (D-38).
export function Button({ variant = 'primary', type = 'button', className, ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cx(
        // Al menos 44 px de alto (docs/diseno.md, sección 6).
        'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-base font-bold',
        'transition-[transform,background-color,border-color,color,opacity] duration-150 motion-safe:active:scale-[0.98]',
        'disabled:cursor-not-allowed disabled:opacity-50',
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
