import {
  forwardRef,
  type HTMLAttributes,
  type ReactNode,
  createContext,
  useContext,
  useState,
} from 'react';
import { cn } from '@/lib/utils';

/**
 * Tabs Component
 *
 * Navegacao em abas com:
 * - Controle de estado interno ou externo
 * - Diferentes variantes de estilo
 * - Suporte a icones
 * - Acessibilidade completa
 *
 * Design: Minimalista, linha indicadora preta
 */

interface TabsContextValue {
  activeTab: string;
  setActiveTab: (value: string) => void;
}

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabsContext() {
  const context = useContext(TabsContext);
  if (!context) {
    throw new Error('Tabs compound components must be used within Tabs');
  }
  return context;
}

interface TabsProps extends HTMLAttributes<HTMLDivElement> {
  /** Valor da tab ativa */
  value?: string;
  /** Valor inicial (nao controlado) */
  defaultValue?: string;
  /** Callback ao mudar tab */
  onValueChange?: (value: string) => void;
}

export const Tabs = forwardRef<HTMLDivElement, TabsProps>(
  (
    {
      value,
      defaultValue,
      onValueChange,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const [internalValue, setInternalValue] = useState(defaultValue || '');
    const activeTab = value ?? internalValue;

    const setActiveTab = (newValue: string) => {
      if (value === undefined) {
        setInternalValue(newValue);
      }
      onValueChange?.(newValue);
    };

    return (
      <TabsContext.Provider value={{ activeTab, setActiveTab }}>
        <div ref={ref} className={cn('w-full', className)} {...props}>
          {children}
        </div>
      </TabsContext.Provider>
    );
  }
);

Tabs.displayName = 'Tabs';

/**
 * TabsList - Container para os triggers
 */
interface TabsListProps extends HTMLAttributes<HTMLDivElement> {
  /** Variante visual */
  variant?: 'line' | 'pills' | 'enclosed';
}

const listVariantStyles: Record<NonNullable<TabsListProps['variant']>, string> = {
  line: cn(
    'flex gap-1',
    'border-b border-gray-200 dark:border-gray-800'
  ),
  pills: cn(
    'inline-flex gap-1 p-1',
    'bg-gray-100 dark:bg-gray-800',
    'rounded-lg'
  ),
  enclosed: cn(
    'flex',
    'border-b border-gray-200 dark:border-gray-800'
  ),
};

export const TabsList = forwardRef<HTMLDivElement, TabsListProps>(
  ({ variant = 'line', className, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        role="tablist"
        className={cn(listVariantStyles[variant], className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);

TabsList.displayName = 'TabsList';

/**
 * TabsTrigger - Botao individual de tab
 */
interface TabsTriggerProps extends HTMLAttributes<HTMLButtonElement> {
  /** Valor unico da tab */
  value: string;
  /** Icone */
  icon?: ReactNode;
  /** Desabilitado */
  disabled?: boolean;
  /** Variante (herdada do TabsList idealmente) */
  variant?: 'line' | 'pills' | 'enclosed';
}

export const TabsTrigger = forwardRef<HTMLButtonElement, TabsTriggerProps>(
  (
    {
      value,
      icon,
      disabled,
      variant = 'line',
      className,
      children,
      ...props
    },
    ref
  ) => {
    const { activeTab, setActiveTab } = useTabsContext();
    const isActive = activeTab === value;

    const variantStyles = {
      line: cn(
        'relative px-4 py-2.5',
        'text-sm font-medium',
        'transition-colors',
        isActive
          ? 'text-gray-900 dark:text-white'
          : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300',
        // Line indicator
        isActive && [
          'after:absolute after:bottom-0 after:left-0 after:right-0',
          'after:h-0.5 after:bg-gray-900 dark:after:bg-white',
        ]
      ),
      pills: cn(
        'px-3 py-1.5',
        'text-sm font-medium',
        'rounded-md',
        'transition-all',
        isActive
          ? 'bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-sm'
          : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
      ),
      enclosed: cn(
        'px-4 py-2.5',
        'text-sm font-medium',
        'border-b-2 -mb-px',
        'transition-colors',
        isActive
          ? 'border-gray-900 dark:border-white text-gray-900 dark:text-white'
          : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 hover:border-gray-300'
      ),
    };

    return (
      <button
        ref={ref}
        type="button"
        role="tab"
        aria-selected={isActive}
        aria-controls={`panel-${value}`}
        tabIndex={isActive ? 0 : -1}
        disabled={disabled}
        onClick={() => setActiveTab(value)}
        className={cn(
          'inline-flex items-center gap-2',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2',
          'dark:focus-visible:ring-white',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          variantStyles[variant],
          className
        )}
        {...props}
      >
        {icon && <span className="h-4 w-4">{icon}</span>}
        {children}
      </button>
    );
  }
);

TabsTrigger.displayName = 'TabsTrigger';

/**
 * TabsContent - Conteudo da tab
 */
interface TabsContentProps extends HTMLAttributes<HTMLDivElement> {
  /** Valor da tab correspondente */
  value: string;
  /** Forcar render mesmo quando inativo */
  forceMount?: boolean;
}

export const TabsContent = forwardRef<HTMLDivElement, TabsContentProps>(
  ({ value, forceMount, className, children, ...props }, ref) => {
    const { activeTab } = useTabsContext();
    const isActive = activeTab === value;

    if (!isActive && !forceMount) {
      return null;
    }

    return (
      <div
        ref={ref}
        role="tabpanel"
        id={`panel-${value}`}
        aria-labelledby={`tab-${value}`}
        hidden={!isActive}
        tabIndex={0}
        className={cn(
          'mt-4',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2',
          'dark:focus-visible:ring-white',
          !isActive && 'hidden',
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

TabsContent.displayName = 'TabsContent';

export default Tabs;
