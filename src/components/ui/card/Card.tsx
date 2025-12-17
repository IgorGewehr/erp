import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * Card Component
 *
 * Container visual para agrupar conteudo relacionado com:
 * - Variantes de estilo (default, bordered, elevated)
 * - Padding customizavel
 * - Estado interativo opcional
 *
 * Design: Fundo branco, bordas destacadas quando aplicavel
 */

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Variante visual */
  variant?: 'default' | 'bordered' | 'ghost';
  /** Padding interno */
  padding?: 'none' | 'sm' | 'md' | 'lg';
  /** Card interativo (hover effect) */
  interactive?: boolean;
  /** Card selecionado */
  selected?: boolean;
}

const variantStyles: Record<NonNullable<CardProps['variant']>, string> = {
  default: cn(
    'bg-white dark:bg-gray-900',
    'shadow-sm'
  ),
  bordered: cn(
    'bg-white dark:bg-gray-900',
    'border border-gray-200 dark:border-gray-800'
  ),
  ghost: cn(
    'bg-transparent'
  ),
};

const paddingStyles: Record<NonNullable<CardProps['padding']>, string> = {
  none: 'p-0',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
};

export const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    {
      variant = 'bordered',
      padding = 'md',
      interactive = false,
      selected = false,
      className,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <div
        ref={ref}
        className={cn(
          'rounded-xl',
          variantStyles[variant],
          paddingStyles[padding],
          // Interactive states
          interactive && [
            'cursor-pointer',
            'transition-all duration-150',
            'hover:border-gray-300 dark:hover:border-gray-700',
            'hover:shadow-md',
          ],
          // Selected state
          selected && [
            'ring-2 ring-gray-900 dark:ring-white',
            'border-gray-900 dark:border-white',
          ],
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';

/**
 * CardHeader Component
 */
interface CardHeaderProps extends HTMLAttributes<HTMLDivElement> {
  /** Acoes no header (botoes, etc) */
  actions?: ReactNode;
}

export const CardHeader = forwardRef<HTMLDivElement, CardHeaderProps>(
  ({ actions, className, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'flex items-start justify-between gap-4',
          'pb-4',
          className
        )}
        {...props}
      >
        <div className="flex-1 min-w-0">{children}</div>
        {actions && <div className="flex-shrink-0">{actions}</div>}
      </div>
    );
  }
);

CardHeader.displayName = 'CardHeader';

/**
 * CardTitle Component
 */
interface CardTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  /** Elemento HTML a usar */
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
}

export const CardTitle = forwardRef<HTMLHeadingElement, CardTitleProps>(
  ({ as: Component = 'h3', className, children, ...props }, ref) => {
    return (
      <Component
        ref={ref}
        className={cn(
          'text-lg font-semibold leading-tight',
          'text-gray-900 dark:text-white',
          className
        )}
        {...props}
      >
        {children}
      </Component>
    );
  }
);

CardTitle.displayName = 'CardTitle';

/**
 * CardDescription Component
 */
export const CardDescription = forwardRef<
  HTMLParagraphElement,
  HTMLAttributes<HTMLParagraphElement>
>(({ className, children, ...props }, ref) => {
  return (
    <p
      ref={ref}
      className={cn(
        'text-sm text-gray-500 dark:text-gray-400',
        'mt-1',
        className
      )}
      {...props}
    >
      {children}
    </p>
  );
});

CardDescription.displayName = 'CardDescription';

/**
 * CardContent Component
 */
export const CardContent = forwardRef<
  HTMLDivElement,
  HTMLAttributes<HTMLDivElement>
>(({ className, children, ...props }, ref) => {
  return (
    <div ref={ref} className={cn('', className)} {...props}>
      {children}
    </div>
  );
});

CardContent.displayName = 'CardContent';

/**
 * CardFooter Component
 */
interface CardFooterProps extends HTMLAttributes<HTMLDivElement> {
  /** Bordas separadoras */
  separated?: boolean;
}

export const CardFooter = forwardRef<HTMLDivElement, CardFooterProps>(
  ({ separated = false, className, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'flex items-center gap-3',
          'pt-4',
          separated && 'border-t border-gray-200 dark:border-gray-800 mt-4',
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

CardFooter.displayName = 'CardFooter';

export default Card;
