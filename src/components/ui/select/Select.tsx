import {
  forwardRef,
  type SelectHTMLAttributes,
  type ReactNode,
  useId,
} from 'react';
import { cn } from '@/lib/utils';
import { Label } from '../typography/Label';
import { ChevronDown } from 'lucide-react';

/**
 * Select Component
 *
 * Campo de selecao nativo com:
 * - Label integrada
 * - Estados de erro e sucesso
 * - Icone customizavel
 * - Diferentes tamanhos
 *
 * Design: Bordas destacadas, minimalista preto e branco
 */

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  /** Label do campo */
  label?: string;
  /** Texto de ajuda */
  helperText?: string;
  /** Mensagem de erro */
  error?: string | boolean;
  /** Tamanho do select */
  size?: 'sm' | 'md' | 'lg';
  /** Opcoes do select */
  options?: SelectOption[];
  /** Placeholder (primeira opcao desabilitada) */
  placeholder?: string;
  /** Icone a esquerda */
  iconLeft?: ReactNode;
  /** Campo obrigatorio */
  required?: boolean;
  /** Largura total */
  fullWidth?: boolean;
}

const sizeStyles: Record<NonNullable<SelectProps['size']>, string> = {
  sm: 'h-8 pl-3 pr-8 text-sm',
  md: 'h-10 pl-3.5 pr-10 text-sm',
  lg: 'h-12 pl-4 pr-11 text-base',
};

const iconLeftPadding: Record<NonNullable<SelectProps['size']>, string> = {
  sm: 'pl-8',
  md: 'pl-10',
  lg: 'pl-11',
};

const chevronPositions: Record<NonNullable<SelectProps['size']>, string> = {
  sm: 'right-2',
  md: 'right-2.5',
  lg: 'right-3',
};

const iconPositions: Record<NonNullable<SelectProps['size']>, string> = {
  sm: 'left-2.5',
  md: 'left-3',
  lg: 'left-3.5',
};

const iconSizes: Record<NonNullable<SelectProps['size']>, string> = {
  sm: 'h-4 w-4',
  md: 'h-4 w-4',
  lg: 'h-5 w-5',
};

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      label,
      helperText,
      error,
      size = 'md',
      options = [],
      placeholder,
      iconLeft,
      required,
      fullWidth = true,
      disabled,
      className,
      children,
      id,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const selectId = id || generatedId;
    const hasError = !!error;

    return (
      <div className={cn('flex flex-col gap-1.5', fullWidth && 'w-full')}>
        {/* Label */}
        {label && (
          <Label
            htmlFor={selectId}
            required={required}
            error={hasError}
            disabled={disabled}
          >
            {label}
          </Label>
        )}

        {/* Select wrapper */}
        <div className="relative">
          {/* Left icon */}
          {iconLeft && (
            <span
              className={cn(
                'absolute top-1/2 -translate-y-1/2 pointer-events-none',
                iconPositions[size],
                iconSizes[size],
                'text-gray-400',
                hasError && 'text-red-500',
                disabled && 'text-gray-300'
              )}
            >
              {iconLeft}
            </span>
          )}

          {/* Select */}
          <select
            ref={ref}
            id={selectId}
            disabled={disabled}
            required={required}
            aria-invalid={hasError}
            className={cn(
              'w-full rounded-lg appearance-none cursor-pointer',
              'bg-white dark:bg-gray-900',
              'text-gray-900 dark:text-white',
              'border border-gray-300 dark:border-gray-700',
              'transition-all duration-150 ease-in-out',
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
              // Size
              sizeStyles[size],
              // Icon padding
              iconLeft && iconLeftPadding[size],
              className
            )}
            {...props}
          >
            {/* Placeholder */}
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}

            {/* Options from prop */}
            {options.map((option) => (
              <option
                key={option.value}
                value={option.value}
                disabled={option.disabled}
              >
                {option.label}
              </option>
            ))}

            {/* Children options */}
            {children}
          </select>

          {/* Chevron */}
          <ChevronDown
            className={cn(
              'absolute top-1/2 -translate-y-1/2 pointer-events-none',
              chevronPositions[size],
              'h-4 w-4',
              'text-gray-400',
              disabled && 'text-gray-300'
            )}
          />
        </div>

        {/* Helper text / Error */}
        {(hasError || helperText) && (
          <p
            className={cn(
              'text-xs',
              hasError
                ? 'text-red-600 dark:text-red-400'
                : 'text-gray-500 dark:text-gray-400'
            )}
          >
            {typeof error === 'string' ? error : helperText}
          </p>
        )}
      </div>
    );
  }
);

Select.displayName = 'Select';

export default Select;
