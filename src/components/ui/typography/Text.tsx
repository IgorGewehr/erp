import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

/**
 * Text Component
 *
 * Componente para textos com variantes semanticas
 * Design minimalista com excelente legibilidade
 */

type TextElement = 'p' | 'span' | 'div' | 'label' | 'small' | 'strong';

interface TextProps extends HTMLAttributes<HTMLElement> {
  /** Elemento HTML a ser renderizado */
  as?: TextElement;
  /** Tamanho do texto */
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  /** Peso da fonte */
  weight?: 'normal' | 'medium' | 'semibold' | 'bold';
  /** Cor do texto */
  color?: 'default' | 'muted' | 'subtle' | 'inherit' | 'error' | 'success';
  /** Estilo do texto */
  variant?: 'body' | 'caption' | 'overline';
  /** Alinhar texto */
  align?: 'left' | 'center' | 'right';
  /** Truncar texto longo */
  truncate?: boolean;
  /** Limitar linhas */
  lineClamp?: 1 | 2 | 3;
  /** Quebra de linha */
  wrap?: 'normal' | 'nowrap' | 'balance' | 'pretty';
}

const sizeStyles: Record<NonNullable<TextProps['size']>, string> = {
  xs: 'text-xs',
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-lg',
  xl: 'text-xl',
};

const weightStyles: Record<NonNullable<TextProps['weight']>, string> = {
  normal: 'font-normal',
  medium: 'font-medium',
  semibold: 'font-semibold',
  bold: 'font-bold',
};

const colorStyles: Record<NonNullable<TextProps['color']>, string> = {
  default: 'text-gray-900 dark:text-gray-100',
  muted: 'text-gray-600 dark:text-gray-400',
  subtle: 'text-gray-500 dark:text-gray-500',
  inherit: 'text-inherit',
  error: 'text-red-600 dark:text-red-400',
  success: 'text-green-600 dark:text-green-400',
};

const variantStyles: Record<NonNullable<TextProps['variant']>, string> = {
  body: 'leading-relaxed',
  caption: 'text-sm leading-normal',
  overline: 'text-xs uppercase tracking-wider font-medium',
};

const alignStyles: Record<NonNullable<TextProps['align']>, string> = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
};

const wrapStyles: Record<NonNullable<TextProps['wrap']>, string> = {
  normal: 'whitespace-normal',
  nowrap: 'whitespace-nowrap',
  balance: 'text-balance',
  pretty: 'text-pretty',
};

const lineClampStyles: Record<NonNullable<TextProps['lineClamp']>, string> = {
  1: 'line-clamp-1',
  2: 'line-clamp-2',
  3: 'line-clamp-3',
};

export const Text = forwardRef<HTMLElement, TextProps>(
  (
    {
      as: Component = 'p',
      size = 'md',
      weight = 'normal',
      color = 'default',
      variant = 'body',
      align,
      truncate = false,
      lineClamp,
      wrap,
      className,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <Component
        // @ts-expect-error - ref type varies by element
        ref={ref}
        className={cn(
          sizeStyles[size],
          weightStyles[weight],
          colorStyles[color],
          variantStyles[variant],
          align && alignStyles[align],
          wrap && wrapStyles[wrap],
          truncate && 'truncate',
          lineClamp && lineClampStyles[lineClamp],
          className
        )}
        {...props}
      >
        {children}
      </Component>
    );
  }
);

Text.displayName = 'Text';

export default Text;
