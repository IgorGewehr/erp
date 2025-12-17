import { forwardRef, type LabelHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

/**
 * Label Component
 *
 * Label para campos de formulario
 * Design limpo com estados de erro e obrigatoriedade
 */

interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  /** Indica campo obrigatorio */
  required?: boolean;
  /** Estado de erro */
  error?: boolean;
  /** Desabilitado */
  disabled?: boolean;
  /** Tamanho */
  size?: 'sm' | 'md';
}

export const Label = forwardRef<HTMLLabelElement, LabelProps>(
  (
    {
      required = false,
      error = false,
      disabled = false,
      size = 'md',
      className,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <label
        ref={ref}
        className={cn(
          'inline-flex items-center gap-0.5 font-medium leading-none',
          'select-none cursor-pointer',
          size === 'sm' ? 'text-xs' : 'text-sm',
          error
            ? 'text-red-600 dark:text-red-400'
            : 'text-gray-700 dark:text-gray-300',
          disabled && 'opacity-50 cursor-not-allowed',
          className
        )}
        {...props}
      >
        {children}
        {required && (
          <span
            className={cn(
              'text-red-500',
              size === 'sm' ? 'text-xs' : 'text-sm'
            )}
            aria-hidden="true"
          >
            *
          </span>
        )}
      </label>
    );
  }
);

Label.displayName = 'Label';

export default Label;
