import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Spinner } from '../feedback/Spinner';

/**
 * Button Component
 *
 * Botao principal do design system
 * Design minimalista preto e branco com bordas destacadas
 *
 * Variantes:
 * - primary: Fundo preto, texto branco (acao principal)
 * - secondary: Borda preta, fundo transparente (acao secundaria)
 * - ghost: Sem borda, hover sutil (acoes terciarias)
 * - danger: Para acoes destrutivas
 * - link: Parece um link
 */

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Variante visual do botao */
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'link';
  /** Tamanho do botao */
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  /** Botao ocupar largura total */
  fullWidth?: boolean;
  /** Estado de carregamento */
  loading?: boolean;
  /** Icone a esquerda */
  iconLeft?: ReactNode;
  /** Icone a direita */
  iconRight?: ReactNode;
  /** Apenas icone (sem texto) */
  iconOnly?: boolean;
  /** Atalho de teclado para exibir */
  shortcut?: string;
}

const variantStyles: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary: cn(
    'bg-gray-900 text-white',
    'hover:bg-gray-800',
    'active:bg-gray-950',
    'border border-gray-900',
    'dark:bg-white dark:text-gray-900',
    'dark:hover:bg-gray-100',
    'dark:active:bg-gray-200',
    'dark:border-white'
  ),
  secondary: cn(
    'bg-transparent text-gray-900',
    'hover:bg-gray-100',
    'active:bg-gray-200',
    'border border-gray-300',
    'dark:text-white',
    'dark:hover:bg-gray-800',
    'dark:active:bg-gray-700',
    'dark:border-gray-700'
  ),
  ghost: cn(
    'bg-transparent text-gray-700',
    'hover:bg-gray-100',
    'active:bg-gray-200',
    'border border-transparent',
    'dark:text-gray-300',
    'dark:hover:bg-gray-800',
    'dark:active:bg-gray-700'
  ),
  danger: cn(
    'bg-red-600 text-white',
    'hover:bg-red-700',
    'active:bg-red-800',
    'border border-red-600',
    'dark:bg-red-600',
    'dark:hover:bg-red-500',
    'dark:border-red-600'
  ),
  link: cn(
    'bg-transparent text-gray-900',
    'hover:text-gray-700',
    'active:text-gray-800',
    'underline-offset-4 hover:underline',
    'border-0 p-0 h-auto',
    'dark:text-white',
    'dark:hover:text-gray-300'
  ),
};

const sizeStyles: Record<NonNullable<ButtonProps['size']>, string> = {
  xs: 'h-7 px-2.5 text-xs gap-1.5 rounded',
  sm: 'h-8 px-3 text-sm gap-1.5 rounded-md',
  md: 'h-10 px-4 text-sm gap-2 rounded-md',
  lg: 'h-11 px-5 text-base gap-2 rounded-lg',
  xl: 'h-12 px-6 text-base gap-2.5 rounded-lg',
};

const iconOnlySizes: Record<NonNullable<ButtonProps['size']>, string> = {
  xs: 'h-7 w-7 p-0',
  sm: 'h-8 w-8 p-0',
  md: 'h-10 w-10 p-0',
  lg: 'h-11 w-11 p-0',
  xl: 'h-12 w-12 p-0',
};

const iconSizes: Record<NonNullable<ButtonProps['size']>, string> = {
  xs: 'h-3.5 w-3.5',
  sm: 'h-4 w-4',
  md: 'h-4 w-4',
  lg: 'h-5 w-5',
  xl: 'h-5 w-5',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      fullWidth = false,
      loading = false,
      iconLeft,
      iconRight,
      iconOnly = false,
      shortcut,
      disabled,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || loading;

    return (
      <button
        ref={ref}
        disabled={isDisabled}
        className={cn(
          // Base styles
          'inline-flex items-center justify-center',
          'font-medium',
          'transition-all duration-150 ease-in-out',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2',
          'dark:focus-visible:ring-white',
          'disabled:opacity-50 disabled:pointer-events-none',
          'select-none',
          // Variant
          variantStyles[variant],
          // Size
          iconOnly ? iconOnlySizes[size] : sizeStyles[size],
          // Full width
          fullWidth && 'w-full',
          className
        )}
        {...props}
      >
        {/* Loading spinner */}
        {loading && (
          <Spinner
            size={size === 'xs' || size === 'sm' ? 'xs' : 'sm'}
            className={cn(
              variant === 'primary' && 'text-white dark:text-gray-900',
              variant === 'secondary' && 'text-gray-900 dark:text-white',
              variant === 'ghost' && 'text-gray-700 dark:text-gray-300',
              variant === 'danger' && 'text-white'
            )}
          />
        )}

        {/* Left icon */}
        {!loading && iconLeft && (
          <span className={cn(iconSizes[size], 'shrink-0')}>{iconLeft}</span>
        )}

        {/* Content */}
        {!iconOnly && children && (
          <span className={loading ? 'opacity-0' : undefined}>{children}</span>
        )}

        {/* Icon only content */}
        {iconOnly && !loading && children && (
          <span className={cn(iconSizes[size], 'shrink-0')}>{children}</span>
        )}

        {/* Right icon */}
        {!loading && iconRight && (
          <span className={cn(iconSizes[size], 'shrink-0')}>{iconRight}</span>
        )}

        {/* Keyboard shortcut */}
        {shortcut && variant !== 'link' && (
          <kbd
            className={cn(
              'ml-1 rounded px-1.5 py-0.5',
              'text-[10px] font-medium leading-none',
              variant === 'primary'
                ? 'bg-gray-800 text-gray-400 dark:bg-gray-200 dark:text-gray-600'
                : 'bg-gray-200 text-gray-500 dark:bg-gray-700 dark:text-gray-400'
            )}
          >
            {shortcut}
          </kbd>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';

export default Button;
