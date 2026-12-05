import { cx } from './class-names';

export type SwitchProps = {
  checked: boolean;
  label: string;
  onChange: () => void;
  disabled?: boolean;
  className?: string;
};

// Interruptor accesible con área táctil mínima de 44x44 px (docs/diseno.md, sección 6).
export function Switch({ checked, label, onChange, disabled = false, className }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={onChange}
      className={cx(
        'inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-field',
        'disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cx(
          'relative inline-flex h-6 w-11 items-center rounded-full border p-0.5 transition-colors duration-150',
          checked ? 'border-brand bg-brand' : 'border-line/50 bg-sand',
        )}
      >
        <span
          className={cx(
            'inline-block size-5 rounded-full bg-surface transition-transform duration-150',
            checked ? 'translate-x-5' : 'translate-x-0',
          )}
        />
      </span>
    </button>
  );
}
