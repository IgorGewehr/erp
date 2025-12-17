import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

/**
 * Badge Component
 *
 * Indicador visual para status, contagens e tags com:
 * - Variantes de cor
 * - Diferentes tamanhos
 * - Formato pill ou rounded
 *
 * Design: Minimalista, cores sutis no modo claro
 */

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** Variante de cor */
  variant?: 'default' | 'secondary' | 'success' | 'warning' | 'error' | 'info';
  /** Tamanho */
  size?: 'sm' | 'md' | 'lg';
  /** Formato arredondado pill */
  pill?: boolean;
  /** Com ponto indicador */
  dot?: boolean;
}

const variantStyles: Record<NonNullable<BadgeProps['variant']>, string> = {
  default: cn(
    'bg-gray-900 text-white',
    'dark:bg-white dark:text-gray-900'
  ),
  secondary: cn(
    'bg-gray-100 text-gray-700',
    'dark:bg-gray-800 dark:text-gray-300'
  ),
  success: cn(
    'bg-green-100 text-green-800',
    'dark:bg-green-900/30 dark:text-green-400'
  ),
  warning: cn(
    'bg-amber-100 text-amber-800',
    'dark:bg-amber-900/30 dark:text-amber-400'
  ),
  error: cn(
    'bg-red-100 text-red-800',
    'dark:bg-red-900/30 dark:text-red-400'
  ),
  info: cn(
    'bg-blue-100 text-blue-800',
    'dark:bg-blue-900/30 dark:text-blue-400'
  ),
};

const dotColors: Record<NonNullable<BadgeProps['variant']>, string> = {
  default: 'bg-white dark:bg-gray-900',
  secondary: 'bg-gray-500',
  success: 'bg-green-500',
  warning: 'bg-amber-500',
  error: 'bg-red-500',
  info: 'bg-blue-500',
};

const sizeStyles: Record<NonNullable<BadgeProps['size']>, string> = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2.5 py-0.5 text-xs',
  lg: 'px-3 py-1 text-sm',
};

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  (
    {
      variant = 'default',
      size = 'md',
      pill = false,
      dot = false,
      className,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <span
        ref={ref}
        className={cn(
          'inline-flex items-center gap-1.5',
          'font-medium',
          'leading-none',
          pill ? 'rounded-full' : 'rounded-md',
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        {...props}
      >
        {dot && (
          <span
            className={cn(
              'h-1.5 w-1.5 rounded-full',
              dotColors[variant]
            )}
          />
        )}
        {children}
      </span>
    );
  }
);

Badge.displayName = 'Badge';

/**
 * StatusBadge - Badge especializado para status
 */
interface StatusBadgeProps extends Omit<BadgeProps, 'variant'> {
  status: 'aberta' | 'finalizada' | 'cancelada' | 'pendente' | 'online' | 'offline';
}

const statusConfig: Record<StatusBadgeProps['status'], {
  variant: BadgeProps['variant'];
  label: string;
}> = {
  aberta: { variant: 'info', label: 'Aberta' },
  finalizada: { variant: 'success', label: 'Finalizada' },
  cancelada: { variant: 'error', label: 'Cancelada' },
  pendente: { variant: 'warning', label: 'Pendente' },
  online: { variant: 'success', label: 'Online' },
  offline: { variant: 'error', label: 'Offline' },
};

export const StatusBadge = forwardRef<HTMLSpanElement, StatusBadgeProps>(
  ({ status, children, ...props }, ref) => {
    const config = statusConfig[status];

    return (
      <Badge ref={ref} variant={config.variant} dot {...props}>
        {children || config.label}
      </Badge>
    );
  }
);

StatusBadge.displayName = 'StatusBadge';

export default Badge;
