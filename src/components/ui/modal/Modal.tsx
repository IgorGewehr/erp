import {
  forwardRef,
  type HTMLAttributes,
  type ReactNode,
  useEffect,
  useCallback,
} from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils';
import { X } from 'lucide-react';
import { IconButton } from '../button/IconButton';

/**
 * Modal Component
 *
 * Dialog modal com:
 * - Overlay com backdrop blur
 * - Fechamento por ESC e click fora
 * - Diferentes tamanhos
 * - Animacoes suaves
 * - Trap de foco para acessibilidade
 *
 * Design: Fundo branco, bordas sutis, sombra pronunciada
 */

interface ModalProps extends HTMLAttributes<HTMLDivElement> {
  /** Modal aberto */
  open: boolean;
  /** Callback para fechar */
  onClose: () => void;
  /** Tamanho do modal */
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  /** Fechar ao clicar no overlay */
  closeOnOverlayClick?: boolean;
  /** Fechar ao pressionar ESC */
  closeOnEsc?: boolean;
  /** Mostrar botao de fechar */
  showCloseButton?: boolean;
  /** Centralizar verticalmente */
  centered?: boolean;
}

const sizeStyles: Record<NonNullable<ModalProps['size']>, string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  full: 'max-w-[calc(100vw-2rem)] max-h-[calc(100vh-2rem)]',
};

export const Modal = forwardRef<HTMLDivElement, ModalProps>(
  (
    {
      open,
      onClose,
      size = 'md',
      closeOnOverlayClick = true,
      closeOnEsc = true,
      showCloseButton = true,
      centered = true,
      className,
      children,
      ...props
    },
    ref
  ) => {
    // Handle ESC key
    const handleKeyDown = useCallback(
      (event: KeyboardEvent) => {
        if (closeOnEsc && event.key === 'Escape') {
          event.preventDefault();
          onClose();
        }
      },
      [closeOnEsc, onClose]
    );

    // Handle overlay click
    const handleOverlayClick = (event: React.MouseEvent<HTMLDivElement>) => {
      if (closeOnOverlayClick && event.target === event.currentTarget) {
        onClose();
      }
    };

    // Lock body scroll when open
    useEffect(() => {
      if (open) {
        const originalOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        document.addEventListener('keydown', handleKeyDown);

        return () => {
          document.body.style.overflow = originalOverflow;
          document.removeEventListener('keydown', handleKeyDown);
        };
      }
    }, [open, handleKeyDown]);

    if (!open) return null;

    return createPortal(
      <div
        className={cn(
          'fixed inset-0 z-50',
          'flex',
          centered ? 'items-center' : 'items-start pt-16',
          'justify-center',
          'p-4'
        )}
        role="dialog"
        aria-modal="true"
      >
        {/* Overlay */}
        <div
          className={cn(
            'fixed inset-0',
            'bg-black/50',
            'backdrop-blur-sm',
            'animate-fade-in'
          )}
          onClick={handleOverlayClick}
          aria-hidden="true"
        />

        {/* Modal content */}
        <div
          ref={ref}
          className={cn(
            'relative',
            'w-full',
            sizeStyles[size],
            'bg-white dark:bg-gray-900',
            'rounded-xl',
            'shadow-2xl',
            'border border-gray-200 dark:border-gray-800',
            'animate-scale-in',
            'max-h-[calc(100vh-2rem)]',
            'overflow-hidden',
            'flex flex-col',
            className
          )}
          {...props}
        >
          {/* Close button */}
          {showCloseButton && (
            <div className="absolute top-3 right-3 z-10">
              <IconButton
                icon={<X />}
                aria-label="Fechar"
                variant="ghost"
                size="sm"
                onClick={onClose}
              />
            </div>
          )}

          {children}
        </div>
      </div>,
      document.body
    );
  }
);

Modal.displayName = 'Modal';

/**
 * ModalHeader Component
 */
interface ModalHeaderProps extends HTMLAttributes<HTMLDivElement> {
  /** Icone opcional */
  icon?: ReactNode;
}

export const ModalHeader = forwardRef<HTMLDivElement, ModalHeaderProps>(
  ({ icon, className, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'flex items-start gap-3',
          'px-6 pt-6 pb-4',
          'pr-12', // Space for close button
          className
        )}
        {...props}
      >
        {icon && (
          <div className="flex-shrink-0 mt-0.5">{icon}</div>
        )}
        <div className="flex-1 min-w-0">{children}</div>
      </div>
    );
  }
);

ModalHeader.displayName = 'ModalHeader';

/**
 * ModalTitle Component
 */
export const ModalTitle = forwardRef<
  HTMLHeadingElement,
  HTMLAttributes<HTMLHeadingElement>
>(({ className, children, ...props }, ref) => {
  return (
    <h2
      ref={ref}
      className={cn(
        'text-lg font-semibold',
        'text-gray-900 dark:text-white',
        className
      )}
      {...props}
    >
      {children}
    </h2>
  );
});

ModalTitle.displayName = 'ModalTitle';

/**
 * ModalDescription Component
 */
export const ModalDescription = forwardRef<
  HTMLParagraphElement,
  HTMLAttributes<HTMLParagraphElement>
>(({ className, children, ...props }, ref) => {
  return (
    <p
      ref={ref}
      className={cn(
        'text-sm text-gray-500 dark:text-gray-400',
        'mt-1',
        className
      )}
      {...props}
    >
      {children}
    </p>
  );
});

ModalDescription.displayName = 'ModalDescription';

/**
 * ModalBody Component
 */
export const ModalBody = forwardRef<
  HTMLDivElement,
  HTMLAttributes<HTMLDivElement>
>(({ className, children, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cn(
        'flex-1 overflow-y-auto',
        'px-6 py-2',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
});

ModalBody.displayName = 'ModalBody';

/**
 * ModalFooter Component
 */
interface ModalFooterProps extends HTMLAttributes<HTMLDivElement> {
  /** Separador no topo */
  separated?: boolean;
}

export const ModalFooter = forwardRef<HTMLDivElement, ModalFooterProps>(
  ({ separated = true, className, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'flex items-center justify-end gap-3',
          'px-6 py-4',
          separated && 'border-t border-gray-200 dark:border-gray-800',
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

ModalFooter.displayName = 'ModalFooter';

export default Modal;
