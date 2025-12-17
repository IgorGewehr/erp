import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { AlertCircle, CheckCircle, Info, AlertTriangle, X } from 'lucide-react';
import { IconButton } from '../button/IconButton';

/**
 * Alert Component
 *
 * Mensagem de feedback contextual com:
 * - Variantes de severidade
 * - Icone automatico
 * - Acao de fechar opcional
 * - Titulo e descricao
 *
 * Design: Bordas destacadas, cores sutis no fundo
 */

interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  /** Variante de severidade */
  variant?: 'info' | 'success' | 'warning' | 'error';
  /** Titulo do alerta */
  title?: string;
  /** Icone customizado */
  icon?: ReactNode;
  /** Mostrar icone */
  showIcon?: boolean;
  /** Callback ao fechar */
  onClose?: () => void;
  /** Acoes customizadas */
  actions?: ReactNode;
}

const variantStyles: Record<NonNullable<AlertProps['variant']>, {
  container: string;
  icon: string;
  title: string;
}> = {
  info: {
    container: cn(
      'bg-blue-50 dark:bg-blue-950/30',
      'border-blue-200 dark:border-blue-900'
    ),
    icon: 'text-blue-600 dark:text-blue-400',
    title: 'text-blue-800 dark:text-blue-300',
  },
  success: {
    container: cn(
      'bg-green-50 dark:bg-green-950/30',
      'border-green-200 dark:border-green-900'
    ),
    icon: 'text-green-600 dark:text-green-400',
    title: 'text-green-800 dark:text-green-300',
  },
  warning: {
    container: cn(
      'bg-amber-50 dark:bg-amber-950/30',
      'border-amber-200 dark:border-amber-900'
    ),
    icon: 'text-amber-600 dark:text-amber-400',
    title: 'text-amber-800 dark:text-amber-300',
  },
  error: {
    container: cn(
      'bg-red-50 dark:bg-red-950/30',
      'border-red-200 dark:border-red-900'
    ),
    icon: 'text-red-600 dark:text-red-400',
    title: 'text-red-800 dark:text-red-300',
  },
};

const defaultIcons: Record<NonNullable<AlertProps['variant']>, ReactNode> = {
  info: <Info className="h-5 w-5" />,
  success: <CheckCircle className="h-5 w-5" />,
  warning: <AlertTriangle className="h-5 w-5" />,
  error: <AlertCircle className="h-5 w-5" />,
};

export const Alert = forwardRef<HTMLDivElement, AlertProps>(
  (
    {
      variant = 'info',
      title,
      icon,
      showIcon = true,
      onClose,
      actions,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const styles = variantStyles[variant];
    const displayIcon = icon ?? defaultIcons[variant];

    return (
      <div
        ref={ref}
        role="alert"
        className={cn(
          'relative flex gap-3 p-4',
          'rounded-lg border',
          styles.container,
          className
        )}
        {...props}
      >
        {/* Icon */}
        {showIcon && (
          <div className={cn('flex-shrink-0 mt-0.5', styles.icon)}>
            {displayIcon}
          </div>
        )}

        {/* Content */}
        <div className="flex-1 min-w-0">
          {title && (
            <h5 className={cn('font-semibold text-sm mb-1', styles.title)}>
              {title}
            </h5>
          )}
          <div className="text-sm text-gray-700 dark:text-gray-300">
            {children}
          </div>
          {actions && <div className="mt-3 flex gap-2">{actions}</div>}
        </div>

        {/* Close button */}
        {onClose && (
          <div className="flex-shrink-0">
            <IconButton
              icon={<X />}
              aria-label="Fechar"
              variant="ghost"
              size="sm"
              onClick={onClose}
              className={styles.icon}
            />
          </div>
        )}
      </div>
    );
  }
);

Alert.displayName = 'Alert';

export default Alert;
