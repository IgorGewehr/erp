import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Spinner } from '../feedback/Spinner';

/**
 * IconButton Component
 *
 * Botao quadrado apenas com icone
 * Util para toolbars, acoes em tabelas, etc
 */

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Variante visual */
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  /** Tamanho do botao */
  size?: 'xs' | 'sm' | 'md' | 'lg';
  /** Formato do botao */
  shape?: 'square' | 'circle';
  /** Estado de carregamento */
  loading?: boolean;
  /** Icone a ser exibido */
  icon: ReactNode;
  /** Label para acessibilidade */
  'aria-label': string;
}

const variantStyles: Record<NonNullable<IconButtonProps['variant']>, string> = {
  primary: cn(
    'bg-gray-900 text-white',
    'hover:bg-gray-800',
    'active:bg-gray-950',
    'border border-gray-900',
    'dark:bg-white dark:text-gray-900',
    'dark:hover:bg-gray-100',
    'dark:border-white'
  ),
  secondary: cn(
    'bg-transparent text-gray-700',
    'hover:bg-gray-100',
    'active:bg-gray-200',
    'border border-gray-300',
    'dark:text-gray-300',
    'dark:hover:bg-gray-800',
    'dark:border-gray-700'
  ),
  ghost: cn(
    'bg-transparent text-gray-600',
    'hover:bg-gray-100 hover:text-gray-900',
    'active:bg-gray-200',
    'border border-transparent',
    'dark:text-gray-400',
    'dark:hover:bg-gray-800 dark:hover:text-white'
  ),
  danger: cn(
    'bg-transparent text-red-600',
    'hover:bg-red-50 hover:text-red-700',
    'active:bg-red-100',
    'border border-transparent',
    'dark:text-red-400',
    'dark:hover:bg-red-950 dark:hover:text-red-300'
  ),
};

const sizeStyles: Record<NonNullable<IconButtonProps['size']>, string> = {
  xs: 'h-7 w-7',
  sm: 'h-8 w-8',
  md: 'h-10 w-10',
  lg: 'h-11 w-11',
};

const iconSizes: Record<NonNullable<IconButtonProps['size']>, string> = {
  xs: 'h-3.5 w-3.5',
  sm: 'h-4 w-4',
  md: 'h-5 w-5',
  lg: 'h-5 w-5',
};

const shapeStyles: Record<NonNullable<IconButtonProps['shape']>, string> = {
  square: 'rounded-md',
  circle: 'rounded-full',
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      variant = 'ghost',
      size = 'md',
      shape = 'square',
      loading = false,
      icon,
      disabled,
      className,
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || loading;

    return (
      <button
        ref={ref}
        type="button"
        disabled={isDisabled}
        className={cn(
          'inline-flex items-center justify-center',
          'transition-all duration-150 ease-in-out',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2',
          'dark:focus-visible:ring-white',
          'disabled:opacity-50 disabled:pointer-events-none',
          variantStyles[variant],
          sizeStyles[size],
          shapeStyles[shape],
          className
        )}
        {...props}
      >
        {loading ? (
          <Spinner
            size={size === 'xs' || size === 'sm' ? 'xs' : 'sm'}
            color={variant === 'primary' ? 'white' : 'inherit'}
          />
        ) : (
          <span className={cn(iconSizes[size], 'shrink-0')}>{icon}</span>
        )}
      </button>
    );
  }
);

IconButton.displayName = 'IconButton';

export default IconButton;
