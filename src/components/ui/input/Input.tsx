import {
  forwardRef,
  type InputHTMLAttributes,
  type ReactNode,
  useState,
  useId,
} from 'react';
import { cn } from '@/lib/utils';
import { Label } from '../typography/Label';
import { Eye, EyeOff } from 'lucide-react';

/**
 * Input Component
 *
 * Campo de entrada de texto com suporte a:
 * - Labels integradas
 * - Icones (esquerda/direita)
 * - Estados de erro e sucesso
 * - Diferentes tamanhos
 * - Texto de ajuda
 * - Campo de senha com toggle de visibilidade
 *
 * Design: Bordas destacadas, minimalista preto e branco
 */

interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  /** Label do campo */
  label?: string;
  /** Texto de ajuda abaixo do campo */
  helperText?: string;
  /** Mensagem de erro */
  error?: string | boolean;
  /** Estado de sucesso */
  success?: boolean;
  /** Tamanho do input */
  size?: 'sm' | 'md' | 'lg';
  /** Icone a esquerda */
  iconLeft?: ReactNode;
  /** Icone a direita */
  iconRight?: ReactNode;
  /** Campo obrigatorio */
  required?: boolean;
  /** Largura total */
  fullWidth?: boolean;
}

const sizeStyles: Record<NonNullable<InputProps['size']>, string> = {
  sm: 'h-8 px-3 text-sm',
  md: 'h-10 px-3.5 text-sm',
  lg: 'h-12 px-4 text-base',
};

const iconLeftPadding: Record<NonNullable<InputProps['size']>, string> = {
  sm: 'pl-8',
  md: 'pl-10',
  lg: 'pl-11',
};

const iconRightPadding: Record<NonNullable<InputProps['size']>, string> = {
  sm: 'pr-8',
  md: 'pr-10',
  lg: 'pr-11',
};

const iconSizes: Record<NonNullable<InputProps['size']>, string> = {
  sm: 'h-4 w-4',
  md: 'h-4 w-4',
  lg: 'h-5 w-5',
};

const iconPositions: Record<NonNullable<InputProps['size']>, { left: string; right: string }> = {
  sm: { left: 'left-2.5', right: 'right-2.5' },
  md: { left: 'left-3', right: 'right-3' },
  lg: { left: 'left-3.5', right: 'right-3.5' },
};

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      helperText,
      error,
      success,
      size = 'md',
      iconLeft,
      iconRight,
      required,
      fullWidth = true,
      disabled,
      className,
      type = 'text',
      id,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const inputId = id || generatedId;
    const [showPassword, setShowPassword] = useState(false);
    const isPassword = type === 'password';
    const hasError = !!error;

    const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;
    const hasIconRight = iconRight || isPassword;

    return (
      <div className={cn('flex flex-col gap-1.5', fullWidth && 'w-full')}>
        {/* Label */}
        {label && (
          <Label
            htmlFor={inputId}
            required={required}
            error={hasError}
            disabled={disabled}
          >
            {label}
          </Label>
        )}

        {/* Input wrapper */}
        <div className="relative">
          {/* Left icon */}
          {iconLeft && (
            <span
              className={cn(
                'absolute top-1/2 -translate-y-1/2',
                iconPositions[size].left,
                iconSizes[size],
                'text-gray-400',
                hasError && 'text-red-500',
                disabled && 'text-gray-300'
              )}
            >
              {iconLeft}
            </span>
          )}

          {/* Input */}
          <input
            ref={ref}
            id={inputId}
            type={inputType}
            disabled={disabled}
            required={required}
            aria-invalid={hasError}
            aria-describedby={
              hasError ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined
            }
            className={cn(
              'w-full rounded-lg',
              'bg-white dark:bg-gray-900',
              'text-gray-900 dark:text-white',
              'placeholder:text-gray-400 dark:placeholder:text-gray-500',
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
                'dark:focus:ring-red-500 dark:focus:border-red-500',
              ],
              // Success
              success && !hasError && [
                'border-green-500 dark:border-green-500',
              ],
              // Disabled
              'disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed',
              'dark:disabled:bg-gray-800 dark:disabled:text-gray-500',
              // Size
              sizeStyles[size],
              // Icon padding
              iconLeft && iconLeftPadding[size],
              hasIconRight && iconRightPadding[size],
              className
            )}
            {...props}
          />

          {/* Right icon / Password toggle */}
          {hasIconRight && (
            <span
              className={cn(
                'absolute top-1/2 -translate-y-1/2',
                iconPositions[size].right,
                'text-gray-400'
              )}
            >
              {isPassword ? (
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={disabled}
                  className={cn(
                    iconSizes[size],
                    'text-gray-400 hover:text-gray-600',
                    'dark:hover:text-gray-300',
                    'focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 rounded',
                    'disabled:opacity-50 disabled:cursor-not-allowed'
                  )}
                  tabIndex={-1}
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                >
                  {showPassword ? (
                    <EyeOff className={iconSizes[size]} />
                  ) : (
                    <Eye className={iconSizes[size]} />
                  )}
                </button>
              ) : (
                <span className={iconSizes[size]}>{iconRight}</span>
              )}
            </span>
          )}
        </div>

        {/* Helper text / Error message */}
        {(hasError || helperText) && (
          <p
            id={hasError ? `${inputId}-error` : `${inputId}-helper`}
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

Input.displayName = 'Input';

export default Input;
