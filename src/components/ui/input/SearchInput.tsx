import { forwardRef, type InputHTMLAttributes, useId } from 'react';
import { cn } from '@/lib/utils';
import { Search, X } from 'lucide-react';

/**
 * SearchInput Component
 *
 * Campo de busca especializado com:
 * - Icone de lupa
 * - Botao de limpar
 * - Atalho de teclado opcional
 *
 * Design: Minimalista, ideal para headers e filtros
 */

interface SearchInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'> {
  /** Tamanho do input */
  size?: 'sm' | 'md' | 'lg';
  /** Callback quando limpar */
  onClear?: () => void;
  /** Mostrar botao de limpar */
  clearable?: boolean;
  /** Atalho de teclado para exibir */
  shortcut?: string;
  /** Largura total */
  fullWidth?: boolean;
}

const sizeStyles: Record<NonNullable<SearchInputProps['size']>, string> = {
  sm: 'h-8 pl-8 pr-8 text-sm',
  md: 'h-10 pl-10 pr-10 text-sm',
  lg: 'h-12 pl-11 pr-11 text-base',
};

const iconSizes: Record<NonNullable<SearchInputProps['size']>, string> = {
  sm: 'h-4 w-4',
  md: 'h-4 w-4',
  lg: 'h-5 w-5',
};

const iconPositions: Record<NonNullable<SearchInputProps['size']>, { left: string; right: string }> = {
  sm: { left: 'left-2.5', right: 'right-2.5' },
  md: { left: 'left-3', right: 'right-3' },
  lg: { left: 'left-3.5', right: 'right-3.5' },
};

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(
  (
    {
      size = 'md',
      onClear,
      clearable = true,
      shortcut,
      fullWidth = false,
      disabled,
      value,
      onChange,
      className,
      placeholder = 'Buscar...',
      ...props
    },
    ref
  ) => {
    const id = useId();
    const hasValue = value !== undefined && value !== '';

    const handleClear = () => {
      onClear?.();
      // Trigger change event with empty value
      if (onChange) {
        const event = {
          target: { value: '' },
        } as React.ChangeEvent<HTMLInputElement>;
        onChange(event);
      }
    };

    return (
      <div className={cn('relative', fullWidth && 'w-full')}>
        {/* Search icon */}
        <Search
          className={cn(
            'absolute top-1/2 -translate-y-1/2',
            iconPositions[size].left,
            iconSizes[size],
            'text-gray-400',
            disabled && 'text-gray-300'
          )}
        />

        {/* Input */}
        <input
          ref={ref}
          id={id}
          type="search"
          value={value}
          onChange={onChange}
          disabled={disabled}
          placeholder={placeholder}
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
            // Disabled
            'disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed',
            'dark:disabled:bg-gray-800',
            // Remove default search styling
            '[&::-webkit-search-cancel-button]:hidden',
            '[&::-webkit-search-decoration]:hidden',
            // Size
            sizeStyles[size],
            className
          )}
          {...props}
        />

        {/* Clear button or shortcut */}
        <span
          className={cn(
            'absolute top-1/2 -translate-y-1/2',
            iconPositions[size].right,
            'flex items-center gap-1.5'
          )}
        >
          {/* Clear button */}
          {clearable && hasValue && (
            <button
              type="button"
              onClick={handleClear}
              disabled={disabled}
              className={cn(
                iconSizes[size],
                'text-gray-400 hover:text-gray-600',
                'dark:hover:text-gray-300',
                'rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900',
                'disabled:opacity-50 disabled:cursor-not-allowed'
              )}
              aria-label="Limpar busca"
            >
              <X className={iconSizes[size]} />
            </button>
          )}

          {/* Keyboard shortcut */}
          {shortcut && !hasValue && (
            <kbd
              className={cn(
                'rounded border border-gray-200 dark:border-gray-700',
                'bg-gray-100 dark:bg-gray-800',
                'px-1.5 py-0.5',
                'text-[10px] font-medium text-gray-500 dark:text-gray-400'
              )}
            >
              {shortcut}
            </kbd>
          )}
        </span>
      </div>
    );
  }
);

SearchInput.displayName = 'SearchInput';

export default SearchInput;
