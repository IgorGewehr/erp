import {
  forwardRef,
  type InputHTMLAttributes,
  useId,
  useState,
  useCallback,
} from 'react';
import { cn } from '@/lib/utils';
import { Label } from '../typography/Label';
import { Minus, Plus } from 'lucide-react';

/**
 * NumberInput Component
 *
 * Campo de entrada numerica com:
 * - Botoes de incremento/decremento
 * - Formatacao de moeda (BRL)
 * - Min/max/step controls
 * - Suporte a decimais
 *
 * Design: Bordas destacadas, minimalista
 */

interface NumberInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'type' | 'onChange'> {
  /** Label do campo */
  label?: string;
  /** Texto de ajuda */
  helperText?: string;
  /** Mensagem de erro */
  error?: string | boolean;
  /** Tamanho do input */
  size?: 'sm' | 'md' | 'lg';
  /** Valor numerico */
  value?: number;
  /** Callback de mudanca */
  onChange?: (value: number) => void;
  /** Valor minimo */
  min?: number;
  /** Valor maximo */
  max?: number;
  /** Incremento */
  step?: number;
  /** Casas decimais */
  precision?: number;
  /** Formatacao de moeda */
  currency?: boolean;
  /** Mostrar botoes de incremento */
  showControls?: boolean;
  /** Campo obrigatorio */
  required?: boolean;
  /** Prefixo (ex: R$) */
  prefix?: string;
  /** Sufixo (ex: L, kg) */
  suffix?: string;
  /** Largura total */
  fullWidth?: boolean;
}

const sizeStyles: Record<NonNullable<NumberInputProps['size']>, string> = {
  sm: 'h-8 text-sm',
  md: 'h-10 text-sm',
  lg: 'h-12 text-base',
};

const buttonSizes: Record<NonNullable<NumberInputProps['size']>, string> = {
  sm: 'w-8',
  md: 'w-10',
  lg: 'w-12',
};

export const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(
  (
    {
      label,
      helperText,
      error,
      size = 'md',
      value = 0,
      onChange,
      min,
      max,
      step = 1,
      precision = 2,
      currency = false,
      showControls = true,
      required,
      prefix,
      suffix,
      fullWidth = true,
      disabled,
      className,
      id,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const inputId = id || generatedId;
    const hasError = !!error;

    const [inputValue, setInputValue] = useState<string>(() => {
      if (currency) {
        return value.toFixed(2).replace('.', ',');
      }
      return value.toString();
    });

    const formatValue = useCallback(
      (num: number): string => {
        if (currency) {
          return num.toFixed(2).replace('.', ',');
        }
        return precision > 0 ? num.toFixed(precision) : num.toString();
      },
      [currency, precision]
    );

    const parseValue = useCallback(
      (str: string): number => {
        const cleaned = str.replace(/[^\d,.-]/g, '').replace(',', '.');
        const parsed = parseFloat(cleaned);
        return isNaN(parsed) ? 0 : parsed;
      },
      []
    );

    const clampValue = useCallback(
      (num: number): number => {
        let result = num;
        if (min !== undefined) result = Math.max(min, result);
        if (max !== undefined) result = Math.min(max, result);
        return result;
      },
      [min, max]
    );

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value;
      setInputValue(raw);
    };

    const handleBlur = () => {
      const parsed = parseValue(inputValue);
      const clamped = clampValue(parsed);
      const rounded = Math.round(clamped * Math.pow(10, precision)) / Math.pow(10, precision);
      setInputValue(formatValue(rounded));
      onChange?.(rounded);
    };

    const increment = () => {
      if (disabled) return;
      const current = parseValue(inputValue);
      const newValue = clampValue(current + step);
      setInputValue(formatValue(newValue));
      onChange?.(newValue);
    };

    const decrement = () => {
      if (disabled) return;
      const current = parseValue(inputValue);
      const newValue = clampValue(current - step);
      setInputValue(formatValue(newValue));
      onChange?.(newValue);
    };

    const canDecrement = min === undefined || parseValue(inputValue) > min;
    const canIncrement = max === undefined || parseValue(inputValue) < max;

    return (
      <div className={cn('flex flex-col gap-1.5', fullWidth && 'w-full')}>
        {/* Label */}
        {label && (
          <Label
            htmlFor={inputId}
            required={required}
            error={hasError}
            disabled={disabled}
          >
            {label}
          </Label>
        )}

        {/* Input wrapper */}
        <div
          className={cn(
            'flex items-stretch',
            'rounded-lg',
            'border border-gray-300 dark:border-gray-700',
            'bg-white dark:bg-gray-900',
            'overflow-hidden',
            'transition-all duration-150',
            // Focus within
            'focus-within:ring-2 focus-within:ring-gray-900 focus-within:border-gray-900',
            'dark:focus-within:ring-white dark:focus-within:border-white',
            // Error
            hasError && [
              'border-red-500 dark:border-red-500',
              'focus-within:ring-red-500 focus-within:border-red-500',
            ],
            // Disabled
            disabled && 'bg-gray-100 dark:bg-gray-800 opacity-50 cursor-not-allowed',
            sizeStyles[size]
          )}
        >
          {/* Decrement button */}
          {showControls && (
            <button
              type="button"
              onClick={decrement}
              disabled={disabled || !canDecrement}
              className={cn(
                'flex items-center justify-center',
                'border-r border-gray-300 dark:border-gray-700',
                'text-gray-500 dark:text-gray-400',
                'hover:bg-gray-100 dark:hover:bg-gray-800',
                'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent',
                'transition-colors',
                buttonSizes[size]
              )}
              tabIndex={-1}
              aria-label="Diminuir"
            >
              <Minus className="h-4 w-4" />
            </button>
          )}

          {/* Prefix */}
          {(prefix || currency) && (
            <span className="flex items-center pl-3 text-gray-500 dark:text-gray-400 select-none">
              {prefix || 'R$'}
            </span>
          )}

          {/* Input */}
          <input
            ref={ref}
            id={inputId}
            type="text"
            inputMode="decimal"
            value={inputValue}
            onChange={handleChange}
            onBlur={handleBlur}
            disabled={disabled}
            required={required}
            aria-invalid={hasError}
            className={cn(
              'flex-1 min-w-0',
              'bg-transparent',
              'text-center',
              'text-gray-900 dark:text-white',
              'placeholder:text-gray-400',
              'focus:outline-none',
              'disabled:cursor-not-allowed',
              !prefix && !currency && !showControls && 'text-left pl-3',
              !suffix && !showControls && 'pr-3'
            )}
            {...props}
          />

          {/* Suffix */}
          {suffix && (
            <span className="flex items-center pr-3 text-gray-500 dark:text-gray-400 select-none">
              {suffix}
            </span>
          )}

          {/* Increment button */}
          {showControls && (
            <button
              type="button"
              onClick={increment}
              disabled={disabled || !canIncrement}
              className={cn(
                'flex items-center justify-center',
                'border-l border-gray-300 dark:border-gray-700',
                'text-gray-500 dark:text-gray-400',
                'hover:bg-gray-100 dark:hover:bg-gray-800',
                'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent',
                'transition-colors',
                buttonSizes[size]
              )}
              tabIndex={-1}
              aria-label="Aumentar"
            >
              <Plus className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Helper text / Error */}
        {(hasError || helperText) && (
          <p
            className={cn(
              'text-xs',
              hasError
                ? 'text-red-600 dark:text-red-400'
                : 'text-gray-500 dark:text-gray-400'
            )}
          >
            {typeof error === 'string' ? error : helperText}
          </p>
        )}
      </div>
    );
  }
);

NumberInput.displayName = 'NumberInput';

export default NumberInput;
