import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

/**
 * Divider Component
 *
 * Separador visual com:
 * - Orientacao horizontal ou vertical
 * - Texto opcional no meio
 * - Diferentes estilos
 *
 * Design: Linha sutil, opcional com texto central
 */

interface DividerProps extends HTMLAttributes<HTMLDivElement> {
  /** Orientacao */
  orientation?: 'horizontal' | 'vertical';
  /** Variante de estilo */
  variant?: 'solid' | 'dashed' | 'dotted';
  /** Texto no meio do divider */
  label?: string;
  /** Posicao do label */
  labelPosition?: 'left' | 'center' | 'right';
}

const orientationStyles: Record<NonNullable<DividerProps['orientation']>, string> = {
  horizontal: 'w-full h-px',
  vertical: 'h-full w-px',
};

const variantStyles: Record<NonNullable<DividerProps['variant']>, string> = {
  solid: 'border-solid',
  dashed: 'border-dashed',
  dotted: 'border-dotted',
};

const labelPositionStyles: Record<NonNullable<DividerProps['labelPosition']>, string> = {
  left: 'justify-start',
  center: 'justify-center',
  right: 'justify-end',
};

export const Divider = forwardRef<HTMLDivElement, DividerProps>(
  (
    {
      orientation = 'horizontal',
      variant = 'solid',
      label,
      labelPosition = 'center',
      className,
      ...props
    },
    ref
  ) => {
    // Simple divider without label
    if (!label) {
      return (
        <div
          ref={ref}
          role="separator"
          aria-orientation={orientation}
          className={cn(
            'bg-gray-200 dark:bg-gray-800',
            orientationStyles[orientation],
            className
          )}
          {...props}
        />
      );
    }

    // Divider with label (horizontal only)
    if (orientation === 'vertical') {
      console.warn('Divider: label is only supported for horizontal orientation');
      return (
        <div
          ref={ref}
          role="separator"
          aria-orientation={orientation}
          className={cn(
            'bg-gray-200 dark:bg-gray-800',
            orientationStyles[orientation],
            className
          )}
          {...props}
        />
      );
    }

    return (
      <div
        ref={ref}
        role="separator"
        className={cn(
          'flex items-center w-full',
          labelPositionStyles[labelPosition],
          className
        )}
        {...props}
      >
        {/* Left line */}
        {labelPosition !== 'left' && (
          <div
            className={cn(
              'flex-1 h-px bg-gray-200 dark:bg-gray-800',
              labelPosition === 'center' ? 'mr-4' : 'mr-4'
            )}
          />
        )}

        {/* Label */}
        <span className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
          {label}
        </span>

        {/* Right line */}
        {labelPosition !== 'right' && (
          <div
            className={cn(
              'flex-1 h-px bg-gray-200 dark:bg-gray-800',
              labelPosition === 'center' ? 'ml-4' : 'ml-4'
            )}
          />
        )}
      </div>
    );
  }
);

Divider.displayName = 'Divider';

export default Divider;
