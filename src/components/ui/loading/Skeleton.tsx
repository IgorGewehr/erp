import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

/**
 * Skeleton Component
 *
 * Placeholder animado para conteudo em carregamento com:
 * - Variantes de formato
 * - Tamanhos customizaveis
 * - Animacao shimmer
 *
 * Design: Tons de cinza, animacao suave
 */

interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  /** Variante de formato */
  variant?: 'text' | 'circular' | 'rectangular' | 'rounded';
  /** Largura */
  width?: string | number;
  /** Altura */
  height?: string | number;
  /** Animacao */
  animation?: 'pulse' | 'shimmer' | 'none';
}

const variantStyles: Record<NonNullable<SkeletonProps['variant']>, string> = {
  text: 'rounded',
  circular: 'rounded-full',
  rectangular: 'rounded-none',
  rounded: 'rounded-lg',
};

const animationStyles: Record<NonNullable<SkeletonProps['animation']>, string> = {
  pulse: 'animate-pulse',
  shimmer: cn(
    'relative overflow-hidden',
    'before:absolute before:inset-0',
    'before:-translate-x-full',
    'before:bg-gradient-to-r before:from-transparent before:via-white/20 before:to-transparent',
    'before:animate-[shimmer_1.5s_infinite]'
  ),
  none: '',
};

export const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(
  (
    {
      variant = 'text',
      width,
      height,
      animation = 'pulse',
      className,
      style,
      ...props
    },
    ref
  ) => {
    const widthValue = typeof width === 'number' ? `${width}px` : width;
    const heightValue = typeof height === 'number' ? `${height}px` : height;

    return (
      <div
        ref={ref}
        className={cn(
          'bg-gray-200 dark:bg-gray-800',
          variantStyles[variant],
          animationStyles[animation],
          className
        )}
        style={{
          width: widthValue,
          height: heightValue || (variant === 'text' ? '1em' : undefined),
          ...style,
        }}
        {...props}
      />
    );
  }
);

Skeleton.displayName = 'Skeleton';

/**
 * SkeletonText - Multiplas linhas de texto
 */
interface SkeletonTextProps extends HTMLAttributes<HTMLDivElement> {
  /** Numero de linhas */
  lines?: number;
  /** Espacamento entre linhas */
  spacing?: 'sm' | 'md' | 'lg';
}

const spacingStyles: Record<NonNullable<SkeletonTextProps['spacing']>, string> = {
  sm: 'space-y-2',
  md: 'space-y-3',
  lg: 'space-y-4',
};

export const SkeletonText = forwardRef<HTMLDivElement, SkeletonTextProps>(
  ({ lines = 3, spacing = 'md', className, ...props }, ref) => {
    return (
      <div ref={ref} className={cn(spacingStyles[spacing], className)} {...props}>
        {Array.from({ length: lines }).map((_, i) => (
          <Skeleton
            key={i}
            variant="text"
            width={i === lines - 1 ? '60%' : '100%'}
            height={16}
          />
        ))}
      </div>
    );
  }
);

SkeletonText.displayName = 'SkeletonText';

/**
 * SkeletonCard - Card com skeleton
 */
export const SkeletonCard = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'p-6 rounded-xl border border-gray-200 dark:border-gray-800',
          className
        )}
        {...props}
      >
        <div className="flex items-start gap-4">
          <Skeleton variant="circular" width={48} height={48} />
          <div className="flex-1 space-y-2">
            <Skeleton variant="text" width="50%" height={20} />
            <Skeleton variant="text" width="80%" height={16} />
          </div>
        </div>
        <div className="mt-4 space-y-2">
          <Skeleton variant="text" height={14} />
          <Skeleton variant="text" height={14} />
          <Skeleton variant="text" width="70%" height={14} />
        </div>
      </div>
    );
  }
);

SkeletonCard.displayName = 'SkeletonCard';

/**
 * SkeletonTable - Tabela com skeleton
 */
interface SkeletonTableProps extends HTMLAttributes<HTMLDivElement> {
  rows?: number;
  columns?: number;
}

export const SkeletonTable = forwardRef<HTMLDivElement, SkeletonTableProps>(
  ({ rows = 5, columns = 4, className, ...props }, ref) => {
    return (
      <div ref={ref} className={cn('w-full', className)} {...props}>
        {/* Header */}
        <div className="flex gap-4 py-3 border-b border-gray-200 dark:border-gray-800">
          {Array.from({ length: columns }).map((_, i) => (
            <Skeleton key={i} variant="text" height={14} className="flex-1" />
          ))}
        </div>
        {/* Rows */}
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div
            key={rowIndex}
            className="flex gap-4 py-4 border-b border-gray-100 dark:border-gray-800"
          >
            {Array.from({ length: columns }).map((_, colIndex) => (
              <Skeleton
                key={colIndex}
                variant="text"
                height={16}
                className="flex-1"
              />
            ))}
          </div>
        ))}
      </div>
    );
  }
);

SkeletonTable.displayName = 'SkeletonTable';

export default Skeleton;
