import { forwardRef, type InputHTMLAttributes, useId } from 'react';
import { cn } from '@/lib/utils';
import { Check, Minus } from 'lucide-react';

/**
 * Checkbox Component
 *
 * Checkbox customizado com:
 * - Estado indeterminado
 * - Label integrada
 * - Diferentes tamanhos
 * - Estados de erro
 *
 * Design: Bordas fortes, preenchimento preto quando ativo
 */

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'> {
  /** Label do checkbox */
  label?: string;
  /** Descricao adicional */
  description?: string;
  /** Tamanho */
  size?: 'sm' | 'md' | 'lg';
  /** Estado indeterminado */
  indeterminate?: boolean;
  /** Estado de erro */
  error?: boolean;
}

const sizeStyles: Record<NonNullable<CheckboxProps['size']>, {
  box: string;
  icon: string;
  label: string;
}> = {
  sm: {
    box: 'h-4 w-4',
    icon: 'h-3 w-3',
    label: 'text-sm',
  },
  md: {
    box: 'h-5 w-5',
    icon: 'h-3.5 w-3.5',
    label: 'text-sm',
  },
  lg: {
    box: 'h-6 w-6',
    icon: 'h-4 w-4',
    label: 'text-base',
  },
};

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  (
    {
      label,
      description,
      size = 'md',
      indeterminate = false,
      error = false,
      disabled,
      className,
      id,
      checked,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const checkboxId = id || generatedId;
    const isChecked = checked || indeterminate;

    return (
      <div className={cn('inline-flex gap-3', className)}>
        {/* Checkbox input */}
        <div className="relative flex items-start pt-0.5">
          <input
            ref={ref}
            id={checkboxId}
            type="checkbox"
            checked={checked}
            disabled={disabled}
            className="sr-only peer"
            {...props}
          />

          {/* Custom checkbox */}
          <label
            htmlFor={checkboxId}
            className={cn(
              'flex items-center justify-center',
              'rounded border-2 cursor-pointer',
              'transition-all duration-150 ease-in-out',
              sizeStyles[size].box,
              // Default state
              'border-gray-300 bg-white',
              'dark:border-gray-600 dark:bg-gray-900',
              // Hover
              'peer-enabled:hover:border-gray-400',
              'dark:peer-enabled:hover:border-gray-500',
              // Checked state
              'peer-checked:bg-gray-900 peer-checked:border-gray-900',
              'dark:peer-checked:bg-white dark:peer-checked:border-white',
              // Focus
              'peer-focus-visible:ring-2 peer-focus-visible:ring-gray-900 peer-focus-visible:ring-offset-2',
              'dark:peer-focus-visible:ring-white',
              // Error
              error && [
                'border-red-500',
                'peer-checked:bg-red-500 peer-checked:border-red-500',
              ],
              // Disabled
              'peer-disabled:opacity-50 peer-disabled:cursor-not-allowed'
            )}
          >
            {isChecked && (
              indeterminate ? (
                <Minus
                  className={cn(
                    sizeStyles[size].icon,
                    'text-white dark:text-gray-900',
                    error && 'text-white'
                  )}
                  strokeWidth={3}
                />
              ) : (
                <Check
                  className={cn(
                    sizeStyles[size].icon,
                    'text-white dark:text-gray-900',
                    error && 'text-white'
                  )}
                  strokeWidth={3}
                />
              )
            )}
          </label>
        </div>

        {/* Label and description */}
        {(label || description) && (
          <div className="flex flex-col">
            {label && (
              <label
                htmlFor={checkboxId}
                className={cn(
                  'font-medium cursor-pointer select-none',
                  'text-gray-900 dark:text-white',
                  sizeStyles[size].label,
                  disabled && 'opacity-50 cursor-not-allowed',
                  error && 'text-red-600 dark:text-red-400'
                )}
              >
                {label}
              </label>
            )}
            {description && (
              <p
                className={cn(
                  'text-gray-500 dark:text-gray-400',
                  'text-sm'
                )}
              >
                {description}
              </p>
            )}
          </div>
        )}
      </div>
    );
  }
);

Checkbox.displayName = 'Checkbox';

export default Checkbox;
