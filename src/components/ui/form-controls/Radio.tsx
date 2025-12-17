import { forwardRef, type InputHTMLAttributes, useId } from 'react';
import { cn } from '@/lib/utils';

/**
 * Radio Component
 *
 * Radio button customizado com:
 * - Label integrada
 * - Diferentes tamanhos
 * - Suporte a grupo
 *
 * Design: Bordas fortes, ponto preto quando selecionado
 */

interface RadioProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'> {
  /** Label do radio */
  label?: string;
  /** Descricao adicional */
  description?: string;
  /** Tamanho */
  size?: 'sm' | 'md' | 'lg';
  /** Estado de erro */
  error?: boolean;
}

const sizeStyles: Record<NonNullable<RadioProps['size']>, {
  outer: string;
  inner: string;
  label: string;
}> = {
  sm: {
    outer: 'h-4 w-4',
    inner: 'h-2 w-2',
    label: 'text-sm',
  },
  md: {
    outer: 'h-5 w-5',
    inner: 'h-2.5 w-2.5',
    label: 'text-sm',
  },
  lg: {
    outer: 'h-6 w-6',
    inner: 'h-3 w-3',
    label: 'text-base',
  },
};

export const Radio = forwardRef<HTMLInputElement, RadioProps>(
  (
    {
      label,
      description,
      size = 'md',
      error = false,
      disabled,
      className,
      id,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const radioId = id || generatedId;

    return (
      <div className={cn('inline-flex gap-3', className)}>
        {/* Radio input */}
        <div className="relative flex items-start pt-0.5">
          <input
            ref={ref}
            id={radioId}
            type="radio"
            disabled={disabled}
            className="sr-only peer"
            {...props}
          />

          {/* Custom radio */}
          <label
            htmlFor={radioId}
            className={cn(
              'flex items-center justify-center',
              'rounded-full border-2 cursor-pointer',
              'transition-all duration-150 ease-in-out',
              sizeStyles[size].outer,
              // Default state
              'border-gray-300 bg-white',
              'dark:border-gray-600 dark:bg-gray-900',
              // Hover
              'peer-enabled:hover:border-gray-400',
              'dark:peer-enabled:hover:border-gray-500',
              // Checked state
              'peer-checked:border-gray-900',
              'dark:peer-checked:border-white',
              // Focus
              'peer-focus-visible:ring-2 peer-focus-visible:ring-gray-900 peer-focus-visible:ring-offset-2',
              'dark:peer-focus-visible:ring-white',
              // Error
              error && 'border-red-500 peer-checked:border-red-500',
              // Disabled
              'peer-disabled:opacity-50 peer-disabled:cursor-not-allowed'
            )}
          >
            {/* Inner dot (shown when checked) */}
            <span
              className={cn(
                'rounded-full',
                'scale-0 peer-checked:scale-100',
                'transition-transform duration-150',
                sizeStyles[size].inner,
                'bg-gray-900 dark:bg-white',
                error && 'bg-red-500'
              )}
              style={{
                transform: 'var(--tw-scale)',
              }}
            />
          </label>
        </div>

        {/* Label and description */}
        {(label || description) && (
          <div className="flex flex-col">
            {label && (
              <label
                htmlFor={radioId}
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
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {description}
              </p>
            )}
          </div>
        )}
      </div>
    );
  }
);

Radio.displayName = 'Radio';

/**
 * RadioGroup Component
 *
 * Container para agrupar radios relacionados
 */
interface RadioGroupProps {
  /** Nome do grupo (compartilhado entre radios) */
  name: string;
  /** Label do grupo */
  label?: string;
  /** Orientacao */
  orientation?: 'horizontal' | 'vertical';
  /** Estado de erro */
  error?: string | boolean;
  /** Filhos (Radio components) */
  children: React.ReactNode;
  /** Classes adicionais */
  className?: string;
}

export function RadioGroup({
  name,
  label,
  orientation = 'vertical',
  error,
  children,
  className,
}: RadioGroupProps) {
  const hasError = !!error;

  return (
    <fieldset className={cn('flex flex-col gap-2', className)}>
      {label && (
        <legend
          className={cn(
            'text-sm font-medium',
            'text-gray-700 dark:text-gray-300',
            hasError && 'text-red-600 dark:text-red-400'
          )}
        >
          {label}
        </legend>
      )}

      <div
        role="radiogroup"
        className={cn(
          'flex gap-4',
          orientation === 'vertical' ? 'flex-col' : 'flex-row flex-wrap'
        )}
      >
        {children}
      </div>

      {typeof error === 'string' && (
        <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
      )}
    </fieldset>
  );
}

export default Radio;
