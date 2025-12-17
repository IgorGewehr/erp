import {
  forwardRef,
  type HTMLAttributes,
  type ReactNode,
  createContext,
  useContext,
  useState,
} from 'react';
import { cn } from '@/lib/utils';
import { ChevronDown } from 'lucide-react';

/**
 * Accordion Component
 *
 * Componente expansivel com:
 * - Modo single ou multiple
 * - Animacao suave
 * - Icone indicador
 * - Acessibilidade completa
 *
 * Design: Bordas destacadas, indicador de seta
 */

interface AccordionContextValue {
  type: 'single' | 'multiple';
  expandedItems: string[];
  toggleItem: (value: string) => void;
}

const AccordionContext = createContext<AccordionContextValue | null>(null);

function useAccordionContext() {
  const context = useContext(AccordionContext);
  if (!context) {
    throw new Error('Accordion compound components must be used within Accordion');
  }
  return context;
}

interface AccordionProps extends HTMLAttributes<HTMLDivElement> {
  /** Tipo: single (uma de cada vez) ou multiple */
  type?: 'single' | 'multiple';
  /** Valor(es) expandido(s) - controlled */
  value?: string | string[];
  /** Valor inicial - uncontrolled */
  defaultValue?: string | string[];
  /** Callback ao mudar */
  onValueChange?: (value: string | string[]) => void;
  /** Permitir fechar todos */
  collapsible?: boolean;
}

export const Accordion = forwardRef<HTMLDivElement, AccordionProps>(
  (
    {
      type = 'single',
      value,
      defaultValue,
      onValueChange,
      collapsible = true,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const getInitialValue = () => {
      if (defaultValue) {
        return Array.isArray(defaultValue) ? defaultValue : [defaultValue];
      }
      return [];
    };

    const [internalValue, setInternalValue] = useState<string[]>(getInitialValue);

    const expandedItems = value
      ? Array.isArray(value) ? value : [value]
      : internalValue;

    const toggleItem = (itemValue: string) => {
      let newValue: string[];

      if (type === 'single') {
        if (expandedItems.includes(itemValue)) {
          newValue = collapsible ? [] : expandedItems;
        } else {
          newValue = [itemValue];
        }
      } else {
        if (expandedItems.includes(itemValue)) {
          newValue = expandedItems.filter((v) => v !== itemValue);
        } else {
          newValue = [...expandedItems, itemValue];
        }
      }

      if (value === undefined) {
        setInternalValue(newValue);
      }

      onValueChange?.(type === 'single' ? newValue[0] || '' : newValue);
    };

    return (
      <AccordionContext.Provider value={{ type, expandedItems, toggleItem }}>
        <div
          ref={ref}
          className={cn('divide-y divide-gray-200 dark:divide-gray-800', className)}
          {...props}
        >
          {children}
        </div>
      </AccordionContext.Provider>
    );
  }
);

Accordion.displayName = 'Accordion';

/**
 * AccordionItem
 */
interface AccordionItemProps extends HTMLAttributes<HTMLDivElement> {
  /** Valor unico do item */
  value: string;
  /** Desabilitado */
  disabled?: boolean;
}

const AccordionItemContext = createContext<{ value: string; disabled: boolean } | null>(null);

export const AccordionItem = forwardRef<HTMLDivElement, AccordionItemProps>(
  ({ value, disabled = false, className, children, ...props }, ref) => {
    return (
      <AccordionItemContext.Provider value={{ value, disabled }}>
        <div ref={ref} className={cn('', className)} {...props}>
          {children}
        </div>
      </AccordionItemContext.Provider>
    );
  }
);

AccordionItem.displayName = 'AccordionItem';

/**
 * AccordionTrigger
 */
interface AccordionTriggerProps extends HTMLAttributes<HTMLButtonElement> {
  /** Icone customizado */
  icon?: ReactNode;
}

export const AccordionTrigger = forwardRef<HTMLButtonElement, AccordionTriggerProps>(
  ({ icon, className, children, ...props }, ref) => {
    const { expandedItems, toggleItem } = useAccordionContext();
    const itemContext = useContext(AccordionItemContext);

    if (!itemContext) {
      throw new Error('AccordionTrigger must be used within AccordionItem');
    }

    const { value, disabled } = itemContext;
    const isExpanded = expandedItems.includes(value);

    return (
      <button
        ref={ref}
        type="button"
        aria-expanded={isExpanded}
        aria-controls={`content-${value}`}
        disabled={disabled}
        onClick={() => toggleItem(value)}
        className={cn(
          'flex w-full items-center justify-between',
          'py-4 text-left',
          'text-sm font-medium text-gray-900 dark:text-white',
          'transition-colors',
          'hover:text-gray-600 dark:hover:text-gray-300',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900',
          'dark:focus-visible:ring-white',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          className
        )}
        {...props}
      >
        <span>{children}</span>
        {icon || (
          <ChevronDown
            className={cn(
              'h-4 w-4 text-gray-500',
              'transition-transform duration-200',
              isExpanded && 'rotate-180'
            )}
          />
        )}
      </button>
    );
  }
);

AccordionTrigger.displayName = 'AccordionTrigger';

/**
 * AccordionContent
 */
export const AccordionContent = forwardRef<
  HTMLDivElement,
  HTMLAttributes<HTMLDivElement>
>(({ className, children, ...props }, ref) => {
  const { expandedItems } = useAccordionContext();
  const itemContext = useContext(AccordionItemContext);

  if (!itemContext) {
    throw new Error('AccordionContent must be used within AccordionItem');
  }

  const { value } = itemContext;
  const isExpanded = expandedItems.includes(value);

  return (
    <div
      ref={ref}
      id={`content-${value}`}
      role="region"
      aria-labelledby={`trigger-${value}`}
      hidden={!isExpanded}
      className={cn(
        'overflow-hidden',
        'transition-all duration-200',
        isExpanded ? 'animate-accordion-down' : 'animate-accordion-up',
        className
      )}
      {...props}
    >
      <div className="pb-4 text-sm text-gray-600 dark:text-gray-400">
        {children}
      </div>
    </div>
  );
});

AccordionContent.displayName = 'AccordionContent';

export default Accordion;
