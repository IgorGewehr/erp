import { forwardRef, type HTMLAttributes, Children, cloneElement, isValidElement } from 'react';
import { cn } from '@/lib/utils';

/**
 * ButtonGroup Component
 *
 * Agrupa botoes relacionados em uma unica unidade visual
 * Os botoes ficam conectados com bordas compartilhadas
 */

interface ButtonGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Orientacao do grupo */
  orientation?: 'horizontal' | 'vertical';
  /** Tamanho dos botoes (aplicado a todos) */
  size?: 'xs' | 'sm' | 'md' | 'lg';
  /** Variante dos botoes (aplicado a todos) */
  variant?: 'primary' | 'secondary' | 'ghost';
  /** Desabilitar todos os botoes */
  disabled?: boolean;
}

export const ButtonGroup = forwardRef<HTMLDivElement, ButtonGroupProps>(
  (
    {
      orientation = 'horizontal',
      size,
      variant,
      disabled,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const childArray = Children.toArray(children);

    return (
      <div
        ref={ref}
        role="group"
        className={cn(
          'inline-flex',
          orientation === 'vertical' ? 'flex-col' : 'flex-row',
          className
        )}
        {...props}
      >
        {childArray.map((child, index) => {
          if (!isValidElement(child)) return child;

          const isFirst = index === 0;
          const isLast = index === childArray.length - 1;
          const isMiddle = !isFirst && !isLast;

          const roundedClasses =
            orientation === 'horizontal'
              ? cn(
                  isFirst && 'rounded-r-none',
                  isLast && 'rounded-l-none',
                  isMiddle && 'rounded-none'
                )
              : cn(
                  isFirst && 'rounded-b-none',
                  isLast && 'rounded-t-none',
                  isMiddle && 'rounded-none'
                );

          const borderClasses =
            orientation === 'horizontal'
              ? !isLast && '-mr-px'
              : !isLast && '-mb-px';

          return cloneElement(child, {
            ...child.props,
            size: size ?? child.props.size,
            variant: variant ?? child.props.variant,
            disabled: disabled ?? child.props.disabled,
            className: cn(
              roundedClasses,
              borderClasses,
              'relative',
              'focus:z-10',
              child.props.className
            ),
          } as object);
        })}
      </div>
    );
  }
);

ButtonGroup.displayName = 'ButtonGroup';

export default ButtonGroup;
