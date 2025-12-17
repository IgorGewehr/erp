import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

/**
 * Heading Component
 *
 * Componente para titulos com hierarquia visual clara
 * Design minimalista com tipografia limpa
 */

type HeadingLevel = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';

interface HeadingProps extends HTMLAttributes<HTMLHeadingElement> {
  /** Nivel semantico do heading */
  as?: HeadingLevel;
  /** Tamanho visual (pode ser diferente do nivel semantico) */
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl';
  /** Peso da fonte */
  weight?: 'normal' | 'medium' | 'semibold' | 'bold';
  /** Cor do texto */
  color?: 'default' | 'muted' | 'inherit';
  /** Truncar texto longo */
  truncate?: boolean;
}

const sizeStyles: Record<NonNullable<HeadingProps['size']>, string> = {
  xs: 'text-xs',
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-lg',
  xl: 'text-xl',
  '2xl': 'text-2xl',
  '3xl': 'text-3xl',
  '4xl': 'text-4xl',
};

const defaultSizes: Record<HeadingLevel, NonNullable<HeadingProps['size']>> = {
  h1: '4xl',
  h2: '3xl',
  h3: '2xl',
  h4: 'xl',
  h5: 'lg',
  h6: 'md',
};

const weightStyles: Record<NonNullable<HeadingProps['weight']>, string> = {
  normal: 'font-normal',
  medium: 'font-medium',
  semibold: 'font-semibold',
  bold: 'font-bold',
};

const colorStyles: Record<NonNullable<HeadingProps['color']>, string> = {
  default: 'text-gray-900 dark:text-white',
  muted: 'text-gray-600 dark:text-gray-400',
  inherit: 'text-inherit',
};

export const Heading = forwardRef<HTMLHeadingElement, HeadingProps>(
  (
    {
      as: Component = 'h2',
      size,
      weight = 'semibold',
      color = 'default',
      truncate = false,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const resolvedSize = size || defaultSizes[Component];

    return (
      <Component
        ref={ref}
        className={cn(
          'tracking-tight leading-tight',
          sizeStyles[resolvedSize],
          weightStyles[weight],
          colorStyles[color],
          truncate && 'truncate',
          className
        )}
        {...props}
      >
        {children}
      </Component>
    );
  }
);

Heading.displayName = 'Heading';

export default Heading;
