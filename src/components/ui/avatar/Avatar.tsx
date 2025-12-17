import { forwardRef, type HTMLAttributes, type ImgHTMLAttributes, useState } from 'react';
import { cn } from '@/lib/utils';
import { getInitials } from '@/lib/utils';

/**
 * Avatar Component
 *
 * Representacao visual de usuarios com:
 * - Imagem ou iniciais como fallback
 * - Diferentes tamanhos
 * - Indicador de status
 * - Grupo de avatares
 *
 * Design: Circular, borda sutil, iniciais em preto
 */

interface AvatarProps extends HTMLAttributes<HTMLDivElement> {
  /** Tamanho do avatar */
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  /** URL da imagem */
  src?: string;
  /** Alt text da imagem */
  alt?: string;
  /** Nome para gerar iniciais */
  name?: string;
  /** Iniciais customizadas */
  initials?: string;
  /** Status indicator */
  status?: 'online' | 'offline' | 'busy' | 'away';
}

const sizeStyles: Record<NonNullable<AvatarProps['size']>, {
  container: string;
  text: string;
  status: string;
}> = {
  xs: {
    container: 'h-6 w-6',
    text: 'text-[10px]',
    status: 'h-1.5 w-1.5 border',
  },
  sm: {
    container: 'h-8 w-8',
    text: 'text-xs',
    status: 'h-2 w-2 border',
  },
  md: {
    container: 'h-10 w-10',
    text: 'text-sm',
    status: 'h-2.5 w-2.5 border-2',
  },
  lg: {
    container: 'h-12 w-12',
    text: 'text-base',
    status: 'h-3 w-3 border-2',
  },
  xl: {
    container: 'h-16 w-16',
    text: 'text-lg',
    status: 'h-4 w-4 border-2',
  },
};

const statusColors: Record<NonNullable<AvatarProps['status']>, string> = {
  online: 'bg-green-500',
  offline: 'bg-gray-400',
  busy: 'bg-red-500',
  away: 'bg-amber-500',
};

export const Avatar = forwardRef<HTMLDivElement, AvatarProps>(
  (
    {
      size = 'md',
      src,
      alt,
      name,
      initials,
      status,
      className,
      ...props
    },
    ref
  ) => {
    const [imageError, setImageError] = useState(false);
    const showImage = src && !imageError;
    const displayInitials = initials || (name ? getInitials(name) : '?');

    return (
      <div
        ref={ref}
        className={cn(
          'relative inline-flex items-center justify-center',
          'rounded-full',
          'bg-gray-100 dark:bg-gray-800',
          'border border-gray-200 dark:border-gray-700',
          'overflow-hidden',
          'flex-shrink-0',
          sizeStyles[size].container,
          className
        )}
        {...props}
      >
        {showImage ? (
          <img
            src={src}
            alt={alt || name || 'Avatar'}
            onError={() => setImageError(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <span
            className={cn(
              'font-medium text-gray-600 dark:text-gray-400',
              'select-none',
              sizeStyles[size].text
            )}
          >
            {displayInitials}
          </span>
        )}

        {/* Status indicator */}
        {status && (
          <span
            className={cn(
              'absolute bottom-0 right-0',
              'rounded-full',
              'border-white dark:border-gray-900',
              statusColors[status],
              sizeStyles[size].status
            )}
          />
        )}
      </div>
    );
  }
);

Avatar.displayName = 'Avatar';

/**
 * AvatarGroup Component
 */
interface AvatarGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Limite de avatares a mostrar */
  max?: number;
  /** Tamanho dos avatares */
  size?: AvatarProps['size'];
}

export const AvatarGroup = forwardRef<HTMLDivElement, AvatarGroupProps>(
  ({ max = 4, size = 'md', className, children, ...props }, ref) => {
    const childArray = Array.isArray(children) ? children : [children];
    const visibleAvatars = childArray.slice(0, max);
    const remainingCount = childArray.length - max;

    return (
      <div
        ref={ref}
        className={cn('flex items-center -space-x-2', className)}
        {...props}
      >
        {visibleAvatars}
        {remainingCount > 0 && (
          <div
            className={cn(
              'flex items-center justify-center',
              'rounded-full',
              'bg-gray-200 dark:bg-gray-700',
              'border-2 border-white dark:border-gray-900',
              'font-medium text-gray-600 dark:text-gray-400',
              sizeStyles[size].container,
              sizeStyles[size].text
            )}
          >
            +{remainingCount}
          </div>
        )}
      </div>
    );
  }
);

AvatarGroup.displayName = 'AvatarGroup';

export default Avatar;
