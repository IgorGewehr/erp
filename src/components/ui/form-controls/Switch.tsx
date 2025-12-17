import { forwardRef, type InputHTMLAttributes, useId } from 'react';
import { cn } from '@/lib/utils';

/**
 * Switch Component
 *
 * Toggle switch para valores booleanos com:
 * - Label integrada
 * - Diferentes tamanhos
 * - Animacao suave
 *
 * Design: Minimalista, preto quando ativo
 */

interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'> {
  /** Label do switch */
  label?: string;
  /** Descricao adicional */
  description?: string;
  /** Tamanho */
  size?: 'sm' | 'md' | 'lg';
  /** Label na posicao direita (default) ou esquerda */
  labelPosition?: 'left' | 'right';
}

const sizeStyles: Record<NonNullable<SwitchProps['size']>, {
  track: string;
  thumb: string;
  thumbTranslate: string;
  label: string;
}> = {
  sm: {
    track: 'h-5 w-9',
    thumb: 'h-4 w-4',
    thumbTranslate: 'translate-x-4',
    label: 'text-sm',
  },
  md: {
    track: 'h-6 w-11',
    thumb: 'h-5 w-5',
    thumbTranslate: 'translate-x-5',
    label: 'text-sm',
  },
  lg: {
    track: 'h-7 w-14',
    thumb: 'h-6 w-6',
    thumbTranslate: 'translate-x-7',
    label: 'text-base',
  },
};

export const Switch = forwardRef<HTMLInputElement, SwitchProps>(
  (
    {
      label,
      description,
      size = 'md',
      labelPosition = 'right',
      disabled,
      className,
      id,
      checked,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const switchId = id || generatedId;

    const switchElement = (
      <div className="relative flex items-center">
        <input
          ref={ref}
          id={switchId}
          type="checkbox"
          role="switch"
          aria-checked={checked}
          checked={checked}
          disabled={disabled}
          className="sr-only peer"
          {...props}
        />

        {/* Track */}
        <label
          htmlFor={switchId}
          className={cn(
            'relative inline-flex items-center rounded-full cursor-pointer',
            'transition-colors duration-200 ease-in-out',
            sizeStyles[size].track,
            // Default state
            'bg-gray-200 dark:bg-gray-700',
            // Checked state
            'peer-checked:bg-gray-900 dark:peer-checked:bg-white',
            // Focus
            'peer-focus-visible:ring-2 peer-focus-visible:ring-gray-900 peer-focus-visible:ring-offset-2',
            'dark:peer-focus-visible:ring-white',
            // Disabled
            'peer-disabled:opacity-50 peer-disabled:cursor-not-allowed'
          )}
        >
          {/* Thumb */}
          <span
            className={cn(
              'absolute rounded-full bg-white dark:bg-gray-900',
              'shadow-sm',
              'transition-transform duration-200 ease-in-out',
              'left-0.5',
              sizeStyles[size].thumb,
              // Checked state
              checked && sizeStyles[size].thumbTranslate,
              // Checked colors
              'peer-checked:bg-white dark:peer-checked:bg-gray-900'
            )}
          />
        </label>
      </div>
    );

    const labelElement = (label || description) && (
      <div className="flex flex-col">
        {label && (
          <label
            htmlFor={switchId}
            className={cn(
              'font-medium cursor-pointer select-none',
              'text-gray-900 dark:text-white',
              sizeStyles[size].label,
              disabled && 'opacity-50 cursor-not-allowed'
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
    );

    return (
      <div
        className={cn(
          'inline-flex items-start gap-3',
          className
        )}
      >
        {labelPosition === 'left' && labelElement}
        {switchElement}
        {labelPosition === 'right' && labelElement}
      </div>
    );
  }
);

Switch.displayName = 'Switch';

export default Switch;
