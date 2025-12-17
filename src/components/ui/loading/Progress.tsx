import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

/**
 * Progress Component
 *
 * Barra de progresso com:
 * - Valor determinado ou indeterminado
 * - Diferentes tamanhos
 * - Variantes de cor
 * - Label opcional
 *
 * Design: Minimalista, barra preta no modo light
 */

interface ProgressProps extends HTMLAttributes<HTMLDivElement> {
  /** Valor atual (0-100) */
  value?: number;
  /** Valor maximo */
  max?: number;
  /** Tamanho */
  size?: 'sm' | 'md' | 'lg';
  /** Variante */
  variant?: 'default' | 'success' | 'warning' | 'error';
  /** Mostrar label com porcentagem */
  showLabel?: boolean;
  /** Indeterminado (loading) */
  indeterminate?: boolean;
}

const sizeStyles: Record<NonNullable<ProgressProps['size']>, string> = {
  sm: 'h-1',
  md: 'h-2',
  lg: 'h-3',
};

const variantStyles: Record<NonNullable<ProgressProps['variant']>, string> = {
  default: 'bg-gray-900 dark:bg-white',
  success: 'bg-green-600',
  warning: 'bg-amber-500',
  error: 'bg-red-600',
};

export const Progress = forwardRef<HTMLDivElement, ProgressProps>(
  (
    {
      value = 0,
      max = 100,
      size = 'md',
      variant = 'default',
      showLabel = false,
      indeterminate = false,
      className,
      ...props
    },
    ref
  ) => {
    const percentage = Math.min(100, Math.max(0, (value / max) * 100));

    return (
      <div ref={ref} className={cn('w-full', className)} {...props}>
        {/* Label */}
        {showLabel && !indeterminate && (
          <div className="flex justify-between mb-1.5">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Progresso
            </span>
            <span className="text-sm font-medium text-gray-900 dark:text-white">
              {Math.round(percentage)}%
            </span>
          </div>
        )}

        {/* Track */}
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={max}
          aria-valuenow={indeterminate ? undefined : value}
          className={cn(
            'w-full overflow-hidden rounded-full',
            'bg-gray-200 dark:bg-gray-800',
            sizeStyles[size]
          )}
        >
          {/* Bar */}
          <div
            className={cn(
              'h-full rounded-full',
              'transition-all duration-300 ease-out',
              variantStyles[variant],
              indeterminate && 'animate-progress-indeterminate'
            )}
            style={{
              width: indeterminate ? '30%' : `${percentage}%`,
            }}
          />
        </div>
      </div>
    );
  }
);

Progress.displayName = 'Progress';

/**
 * CircularProgress Component
 */
interface CircularProgressProps extends HTMLAttributes<HTMLDivElement> {
  /** Valor atual (0-100) */
  value?: number;
  /** Tamanho em pixels */
  size?: number;
  /** Espessura do traço */
  strokeWidth?: number;
  /** Variante */
  variant?: 'default' | 'success' | 'warning' | 'error';
  /** Mostrar valor */
  showValue?: boolean;
  /** Indeterminado */
  indeterminate?: boolean;
}

const circularVariantStyles: Record<NonNullable<CircularProgressProps['variant']>, string> = {
  default: 'stroke-gray-900 dark:stroke-white',
  success: 'stroke-green-600',
  warning: 'stroke-amber-500',
  error: 'stroke-red-600',
};

export const CircularProgress = forwardRef<HTMLDivElement, CircularProgressProps>(
  (
    {
      value = 0,
      size = 48,
      strokeWidth = 4,
      variant = 'default',
      showValue = false,
      indeterminate = false,
      className,
      ...props
    },
    ref
  ) => {
    const radius = (size - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;
    const percentage = Math.min(100, Math.max(0, value));
    const offset = circumference - (percentage / 100) * circumference;

    return (
      <div
        ref={ref}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={indeterminate ? undefined : value}
        className={cn(
          'relative inline-flex items-center justify-center',
          indeterminate && 'animate-spin',
          className
        )}
        style={{ width: size, height: size }}
        {...props}
      >
        <svg width={size} height={size} className="-rotate-90">
          {/* Track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            strokeWidth={strokeWidth}
            className="stroke-gray-200 dark:stroke-gray-800"
          />
          {/* Progress */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            className={cn(
              'transition-all duration-300',
              circularVariantStyles[variant]
            )}
            style={{
              strokeDasharray: circumference,
              strokeDashoffset: indeterminate ? circumference * 0.75 : offset,
            }}
          />
        </svg>

        {/* Value */}
        {showValue && !indeterminate && (
          <span className="absolute text-sm font-semibold text-gray-900 dark:text-white">
            {Math.round(percentage)}%
          </span>
        )}
      </div>
    );
  }
);

CircularProgress.displayName = 'CircularProgress';

export default Progress;
