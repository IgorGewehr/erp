import { HTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/utils';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  size?: 'sm' | 'md';
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = 'default', size = 'md', children, ...props }, ref) => {
    const variants = {
      default: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
      success: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
      warning: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
      danger: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
      info: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
    };

    const sizes = {
      sm: 'px-2 py-0.5 text-xs',
      md: 'px-2.5 py-1 text-sm',
    };

    return (
      <span
        ref={ref}
        className={cn(
          'inline-flex items-center rounded-full font-medium',
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {children}
      </span>
    );
  }
);

Badge.displayName = 'Badge';

// Status badge helper for common status values
export type StatusType = 'aberta' | 'finalizada' | 'cancelada' | 'aberto' | 'fechado' | 'pendente' | 'aprovado' | 'negado';

export function StatusBadge({ status }: { status: StatusType }) {
  const statusConfig: Record<StatusType, { variant: BadgeProps['variant']; label: string }> = {
    aberta: { variant: 'info', label: 'Aberta' },
    finalizada: { variant: 'success', label: 'Finalizada' },
    cancelada: { variant: 'danger', label: 'Cancelada' },
    aberto: { variant: 'success', label: 'Aberto' },
    fechado: { variant: 'default', label: 'Fechado' },
    pendente: { variant: 'warning', label: 'Pendente' },
    aprovado: { variant: 'success', label: 'Aprovado' },
    negado: { variant: 'danger', label: 'Negado' },
  };

  const config = statusConfig[status] || { variant: 'default', label: status };

  return <Badge variant={config.variant}>{config.label}</Badge>;
}
