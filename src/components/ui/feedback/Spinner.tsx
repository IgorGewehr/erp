import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

/**
 * Spinner Component
 *
 * Indicador de carregamento circular
 * Design minimalista com animacao suave
 */

interface SpinnerProps extends HTMLAttributes<HTMLDivElement> {
  /** Tamanho do spinner */
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  /** Cor do spinner */
  color?: 'default' | 'white' | 'inherit';
  /** Label para acessibilidade */
  label?: string;
}

const sizeStyles: Record<NonNullable<SpinnerProps['size']>, string> = {
  xs: 'h-3 w-3 border',
  sm: 'h-4 w-4 border-[1.5px]',
  md: 'h-6 w-6 border-2',
  lg: 'h-8 w-8 border-2',
  xl: 'h-10 w-10 border-[3px]',
};

const colorStyles: Record<NonNullable<SpinnerProps['color']>, string> = {
  default: 'border-gray-300 border-t-gray-900 dark:border-gray-700 dark:border-t-white',
  white: 'border-gray-400/30 border-t-white',
  inherit: 'border-current/30 border-t-current',
};

export const Spinner = forwardRef<HTMLDivElement, SpinnerProps>(
  (
    {
      size = 'md',
      color = 'default',
      label = 'Carregando...',
      className,
      ...props
    },
    ref
  ) => {
    return (
      <div
        ref={ref}
        role="status"
        aria-label={label}
        className={cn(
          'rounded-full animate-spin',
          sizeStyles[size],
          colorStyles[color],
          className
        )}
        {...props}
      >
        <span className="sr-only">{label}</span>
      </div>
    );
  }
);

Spinner.displayName = 'Spinner';

export default Spinner;
