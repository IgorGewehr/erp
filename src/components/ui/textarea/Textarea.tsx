import { forwardRef, type TextareaHTMLAttributes, useId } from 'react';
import { cn } from '@/lib/utils';
import { Label } from '../typography/Label';

/**
 * Textarea Component
 *
 * Campo de texto multilinha com:
 * - Label integrada
 * - Contador de caracteres
 * - Redimensionamento controlado
 * - Estados de erro
 *
 * Design: Bordas destacadas, minimalista
 */

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  /** Label do campo */
  label?: string;
  /** Texto de ajuda */
  helperText?: string;
  /** Mensagem de erro */
  error?: string | boolean;
  /** Campo obrigatorio */
  required?: boolean;
  /** Mostrar contador de caracteres */
  showCount?: boolean;
  /** Comportamento de resize */
  resize?: 'none' | 'vertical' | 'horizontal' | 'both';
  /** Largura total */
  fullWidth?: boolean;
}

const resizeStyles: Record<NonNullable<TextareaProps['resize']>, string> = {
  none: 'resize-none',
  vertical: 'resize-y',
  horizontal: 'resize-x',
  both: 'resize',
};

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      label,
      helperText,
      error,
      required,
      showCount = false,
      resize = 'vertical',
      fullWidth = true,
      disabled,
      maxLength,
      value,
      className,
      id,
      rows = 4,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const textareaId = id || generatedId;
    const hasError = !!error;
    const currentLength = typeof value === 'string' ? value.length : 0;

    return (
      <div className={cn('flex flex-col gap-1.5', fullWidth && 'w-full')}>
        {/* Label */}
        {label && (
          <Label
            htmlFor={textareaId}
            required={required}
            error={hasError}
            disabled={disabled}
          >
            {label}
          </Label>
        )}

        {/* Textarea */}
        <textarea
          ref={ref}
          id={textareaId}
          rows={rows}
          value={value}
          disabled={disabled}
          required={required}
          maxLength={maxLength}
          aria-invalid={hasError}
          className={cn(
            'w-full rounded-lg p-3',
            'bg-white dark:bg-gray-900',
            'text-gray-900 dark:text-white text-sm',
            'placeholder:text-gray-400 dark:placeholder:text-gray-500',
            'border border-gray-300 dark:border-gray-700',
            'transition-all duration-150 ease-in-out',
            'leading-relaxed',
            // Focus
            'focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-gray-900',
            'dark:focus:ring-white dark:focus:border-white',
            // Hover
            'hover:border-gray-400 dark:hover:border-gray-600',
            // Error
            hasError && [
              'border-red-500 dark:border-red-500',
              'focus:ring-red-500 focus:border-red-500',
            ],
            // Disabled
            'disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed',
            'dark:disabled:bg-gray-800',
            // Resize
            resizeStyles[resize],
            className
          )}
          {...props}
        />

        {/* Footer: Helper text and counter */}
        <div className="flex items-center justify-between gap-4">
          {/* Helper text / Error */}
          {(hasError || helperText) && (
            <p
              className={cn(
                'text-xs flex-1',
                hasError
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-gray-500 dark:text-gray-400'
              )}
            >
              {typeof error === 'string' ? error : helperText}
            </p>
          )}

          {/* Character counter */}
          {showCount && maxLength && (
            <p
              className={cn(
                'text-xs text-gray-500 dark:text-gray-400 tabular-nums',
                currentLength >= maxLength && 'text-red-500'
              )}
            >
              {currentLength}/{maxLength}
            </p>
          )}
        </div>
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';

export default Textarea;
