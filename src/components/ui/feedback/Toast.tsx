import { forwardRef, type HTMLAttributes, type ReactNode, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils';
import { AlertCircle, CheckCircle, Info, AlertTriangle, X } from 'lucide-react';
import { IconButton } from '../button/IconButton';

/**
 * Toast Component
 *
 * Notificacao temporaria com:
 * - Auto-dismiss configuravel
 * - Variantes de severidade
 * - Posicao na tela
 * - Animacoes de entrada/saida
 *
 * Design: Fundo solido, sombra pronunciada
 */

interface ToastProps extends HTMLAttributes<HTMLDivElement> {
  /** Toast visivel */
  open: boolean;
  /** Callback ao fechar */
  onClose: () => void;
  /** Variante */
  variant?: 'default' | 'success' | 'warning' | 'error';
  /** Titulo */
  title?: string;
  /** Duracao em ms (0 = nao fecha automaticamente) */
  duration?: number;
  /** Icone customizado */
  icon?: ReactNode;
  /** Acao customizada */
  action?: ReactNode;
}

const variantStyles: Record<NonNullable<ToastProps['variant']>, {
  container: string;
  icon: ReactNode;
}> = {
  default: {
    container: 'bg-gray-900 text-white dark:bg-white dark:text-gray-900',
    icon: <Info className="h-5 w-5" />,
  },
  success: {
    container: 'bg-green-600 text-white',
    icon: <CheckCircle className="h-5 w-5" />,
  },
  warning: {
    container: 'bg-amber-500 text-white',
    icon: <AlertTriangle className="h-5 w-5" />,
  },
  error: {
    container: 'bg-red-600 text-white',
    icon: <AlertCircle className="h-5 w-5" />,
  },
};

export const Toast = forwardRef<HTMLDivElement, ToastProps>(
  (
    {
      open,
      onClose,
      variant = 'default',
      title,
      duration = 5000,
      icon,
      action,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const styles = variantStyles[variant];
    const displayIcon = icon ?? styles.icon;

    // Auto-dismiss
    useEffect(() => {
      if (open && duration > 0) {
        const timer = setTimeout(onClose, duration);
        return () => clearTimeout(timer);
      }
    }, [open, duration, onClose]);

    if (!open) return null;

    return createPortal(
      <div
        ref={ref}
        role="alert"
        aria-live="polite"
        className={cn(
          'fixed bottom-4 right-4 z-50',
          'flex items-start gap-3',
          'min-w-[300px] max-w-md',
          'p-4 rounded-lg shadow-xl',
          'animate-slide-up',
          styles.container,
          className
        )}
        {...props}
      >
        {/* Icon */}
        <div className="flex-shrink-0">{displayIcon}</div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {title && (
            <p className="font-semibold text-sm">{title}</p>
          )}
          {children && (
            <p className={cn('text-sm opacity-90', title && 'mt-1')}>
              {children}
            </p>
          )}
        </div>

        {/* Action */}
        {action && <div className="flex-shrink-0">{action}</div>}

        {/* Close */}
        <IconButton
          icon={<X />}
          aria-label="Fechar"
          variant="ghost"
          size="sm"
          onClick={onClose}
          className="flex-shrink-0 -mr-1 -mt-1 text-current opacity-70 hover:opacity-100"
        />
      </div>,
      document.body
    );
  }
);

Toast.displayName = 'Toast';

/**
 * ToastContainer - Container para multiplos toasts
 */
interface ToastItem {
  id: string;
  variant?: ToastProps['variant'];
  title?: string;
  message?: string;
  duration?: number;
}

interface ToastContainerProps {
  toasts: ToastItem[];
  onRemove: (id: string) => void;
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
}

const positionStyles: Record<NonNullable<ToastContainerProps['position']>, string> = {
  'top-right': 'top-4 right-4',
  'top-left': 'top-4 left-4',
  'bottom-right': 'bottom-4 right-4',
  'bottom-left': 'bottom-4 left-4',
};

export function ToastContainer({
  toasts,
  onRemove,
  position = 'bottom-right',
}: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return createPortal(
    <div
      className={cn(
        'fixed z-50',
        'flex flex-col gap-2',
        positionStyles[position]
      )}
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="alert"
          className={cn(
            'flex items-start gap-3',
            'min-w-[300px] max-w-md',
            'p-4 rounded-lg shadow-xl',
            'animate-slide-up',
            variantStyles[toast.variant || 'default'].container
          )}
        >
          <div className="flex-shrink-0">
            {variantStyles[toast.variant || 'default'].icon}
          </div>
          <div className="flex-1 min-w-0">
            {toast.title && (
              <p className="font-semibold text-sm">{toast.title}</p>
            )}
            {toast.message && (
              <p className={cn('text-sm opacity-90', toast.title && 'mt-1')}>
                {toast.message}
              </p>
            )}
          </div>
          <IconButton
            icon={<X />}
            aria-label="Fechar"
            variant="ghost"
            size="sm"
            onClick={() => onRemove(toast.id)}
            className="flex-shrink-0 -mr-1 -mt-1 text-current opacity-70 hover:opacity-100"
          />
        </div>
      ))}
    </div>,
    document.body
  );
}

export default Toast;
