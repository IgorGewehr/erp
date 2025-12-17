import {
  forwardRef,
  type HTMLAttributes,
  type ReactNode,
  useState,
  useRef,
  useEffect,
} from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils';

/**
 * Tooltip Component
 *
 * Dica de contexto que aparece ao hover/focus com:
 * - Posicionamento automatico
 * - Delay configuravel
 * - Atalho de teclado opcional
 *
 * Design: Fundo escuro, texto claro, seta apontando
 */

interface TooltipProps {
  /** Conteudo do tooltip */
  content: ReactNode;
  /** Posicao preferida */
  position?: 'top' | 'bottom' | 'left' | 'right';
  /** Delay para aparecer (ms) */
  delay?: number;
  /** Desabilitar tooltip */
  disabled?: boolean;
  /** Atalho de teclado para exibir */
  shortcut?: string;
  /** Elemento filho */
  children: ReactNode;
}

export function Tooltip({
  content,
  position = 'top',
  delay = 300,
  disabled = false,
  shortcut,
  children,
}: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>();

  const showTooltip = () => {
    if (disabled) return;
    timeoutRef.current = setTimeout(() => setIsVisible(true), delay);
  };

  const hideTooltip = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setIsVisible(false);
  };

  useEffect(() => {
    if (isVisible && triggerRef.current && tooltipRef.current) {
      const triggerRect = triggerRef.current.getBoundingClientRect();
      const tooltipRect = tooltipRef.current.getBoundingClientRect();
      const gap = 8;

      let top = 0;
      let left = 0;

      switch (position) {
        case 'top':
          top = triggerRect.top - tooltipRect.height - gap;
          left = triggerRect.left + (triggerRect.width - tooltipRect.width) / 2;
          break;
        case 'bottom':
          top = triggerRect.bottom + gap;
          left = triggerRect.left + (triggerRect.width - tooltipRect.width) / 2;
          break;
        case 'left':
          top = triggerRect.top + (triggerRect.height - tooltipRect.height) / 2;
          left = triggerRect.left - tooltipRect.width - gap;
          break;
        case 'right':
          top = triggerRect.top + (triggerRect.height - tooltipRect.height) / 2;
          left = triggerRect.right + gap;
          break;
      }

      // Keep within viewport
      const padding = 8;
      left = Math.max(padding, Math.min(left, window.innerWidth - tooltipRect.width - padding));
      top = Math.max(padding, Math.min(top, window.innerHeight - tooltipRect.height - padding));

      setCoords({ top, left });
    }
  }, [isVisible, position]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return (
    <>
      {/* Trigger */}
      <div
        ref={triggerRef}
        onMouseEnter={showTooltip}
        onMouseLeave={hideTooltip}
        onFocus={showTooltip}
        onBlur={hideTooltip}
        className="inline-flex"
      >
        {children}
      </div>

      {/* Tooltip */}
      {isVisible &&
        createPortal(
          <div
            ref={tooltipRef}
            role="tooltip"
            className={cn(
              'fixed z-50',
              'px-3 py-1.5',
              'rounded-md',
              'bg-gray-900 dark:bg-gray-100',
              'text-white dark:text-gray-900',
              'text-sm',
              'shadow-lg',
              'pointer-events-none',
              'animate-fade-in',
              'max-w-xs'
            )}
            style={{
              top: coords.top,
              left: coords.left,
            }}
          >
            <div className="flex items-center gap-2">
              <span>{content}</span>
              {shortcut && (
                <kbd
                  className={cn(
                    'px-1.5 py-0.5 rounded',
                    'bg-gray-700 dark:bg-gray-300',
                    'text-gray-300 dark:text-gray-700',
                    'text-xs font-medium'
                  )}
                >
                  {shortcut}
                </kbd>
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

Tooltip.displayName = 'Tooltip';

export default Tooltip;
