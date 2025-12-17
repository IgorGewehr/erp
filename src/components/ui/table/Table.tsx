import { forwardRef, type HTMLAttributes, type TdHTMLAttributes, type ThHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

/**
 * Table Components
 *
 * Sistema de tabela completo com:
 * - Header fixo opcional
 * - Linhas com hover
 * - Diferentes densidades
 * - Celulas alinhadas
 * - Suporte a selecao
 *
 * Design: Bordas sutis, minimalista, boa legibilidade
 */

/**
 * Table Container
 */
interface TableProps extends HTMLAttributes<HTMLTableElement> {
  /** Densidade das celulas */
  density?: 'compact' | 'normal' | 'comfortable';
  /** Bordas entre linhas */
  striped?: boolean;
  /** Hover nas linhas */
  hoverable?: boolean;
}

export const Table = forwardRef<HTMLTableElement, TableProps>(
  (
    {
      density = 'normal',
      striped = false,
      hoverable = true,
      className,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <div className="relative w-full overflow-auto">
        <table
          ref={ref}
          className={cn(
            'w-full caption-bottom text-sm',
            'border-collapse',
            className
          )}
          data-density={density}
          data-striped={striped}
          data-hoverable={hoverable}
          {...props}
        >
          {children}
        </table>
      </div>
    );
  }
);

Table.displayName = 'Table';

/**
 * TableHeader
 */
export const TableHeader = forwardRef<
  HTMLTableSectionElement,
  HTMLAttributes<HTMLTableSectionElement>
>(({ className, children, ...props }, ref) => {
  return (
    <thead
      ref={ref}
      className={cn(
        'border-b border-gray-200 dark:border-gray-800',
        '[&_tr]:hover:bg-transparent',
        className
      )}
      {...props}
    >
      {children}
    </thead>
  );
});

TableHeader.displayName = 'TableHeader';

/**
 * TableBody
 */
export const TableBody = forwardRef<
  HTMLTableSectionElement,
  HTMLAttributes<HTMLTableSectionElement>
>(({ className, children, ...props }, ref) => {
  return (
    <tbody
      ref={ref}
      className={cn(
        '[&_tr:last-child]:border-0',
        className
      )}
      {...props}
    >
      {children}
    </tbody>
  );
});

TableBody.displayName = 'TableBody';

/**
 * TableFooter
 */
export const TableFooter = forwardRef<
  HTMLTableSectionElement,
  HTMLAttributes<HTMLTableSectionElement>
>(({ className, children, ...props }, ref) => {
  return (
    <tfoot
      ref={ref}
      className={cn(
        'border-t border-gray-200 dark:border-gray-800',
        'bg-gray-50 dark:bg-gray-900',
        'font-medium',
        className
      )}
      {...props}
    >
      {children}
    </tfoot>
  );
});

TableFooter.displayName = 'TableFooter';

/**
 * TableRow
 */
interface TableRowProps extends HTMLAttributes<HTMLTableRowElement> {
  /** Linha selecionada */
  selected?: boolean;
}

export const TableRow = forwardRef<HTMLTableRowElement, TableRowProps>(
  ({ selected, className, children, ...props }, ref) => {
    return (
      <tr
        ref={ref}
        data-selected={selected}
        className={cn(
          'border-b border-gray-100 dark:border-gray-800',
          'transition-colors',
          // Hover
          'hover:bg-gray-50 dark:hover:bg-gray-800/50',
          // Selected
          selected && 'bg-gray-100 dark:bg-gray-800',
          className
        )}
        {...props}
      >
        {children}
      </tr>
    );
  }
);

TableRow.displayName = 'TableRow';

/**
 * TableHead (th)
 */
interface TableHeadProps extends ThHTMLAttributes<HTMLTableCellElement> {
  /** Coluna ordenavel */
  sortable?: boolean;
  /** Direcao da ordenacao */
  sortDirection?: 'asc' | 'desc' | null;
}

export const TableHead = forwardRef<HTMLTableCellElement, TableHeadProps>(
  ({ sortable, sortDirection, className, children, ...props }, ref) => {
    return (
      <th
        ref={ref}
        className={cn(
          'h-11 px-4',
          'text-left align-middle',
          'font-semibold text-gray-600 dark:text-gray-400',
          'text-xs uppercase tracking-wider',
          // Sortable
          sortable && 'cursor-pointer select-none hover:text-gray-900 dark:hover:text-white',
          '[&:has([role=checkbox])]:pr-0',
          className
        )}
        {...props}
      >
        <div className="flex items-center gap-2">
          {children}
          {sortable && sortDirection && (
            <span className="text-gray-400">
              {sortDirection === 'asc' ? '↑' : '↓'}
            </span>
          )}
        </div>
      </th>
    );
  }
);

TableHead.displayName = 'TableHead';

/**
 * TableCell (td)
 */
interface TableCellProps extends TdHTMLAttributes<HTMLTableCellElement> {
  /** Truncar texto longo */
  truncate?: boolean;
  /** Alinhar conteudo */
  align?: 'left' | 'center' | 'right';
}

export const TableCell = forwardRef<HTMLTableCellElement, TableCellProps>(
  ({ truncate, align = 'left', className, children, ...props }, ref) => {
    const alignStyles = {
      left: 'text-left',
      center: 'text-center',
      right: 'text-right',
    };

    return (
      <td
        ref={ref}
        className={cn(
          'px-4 py-3',
          'align-middle',
          'text-gray-900 dark:text-gray-100',
          alignStyles[align],
          truncate && 'max-w-[200px] truncate',
          '[&:has([role=checkbox])]:pr-0',
          className
        )}
        {...props}
      >
        {children}
      </td>
    );
  }
);

TableCell.displayName = 'TableCell';

/**
 * TableCaption
 */
export const TableCaption = forwardRef<
  HTMLTableCaptionElement,
  HTMLAttributes<HTMLTableCaptionElement>
>(({ className, children, ...props }, ref) => {
  return (
    <caption
      ref={ref}
      className={cn(
        'mt-4 text-sm text-gray-500 dark:text-gray-400',
        className
      )}
      {...props}
    >
      {children}
    </caption>
  );
});

TableCaption.displayName = 'TableCaption';

/**
 * TableEmpty - Estado vazio
 */
interface TableEmptyProps extends HTMLAttributes<HTMLTableRowElement> {
  /** Numero de colunas */
  colSpan: number;
  /** Icone */
  icon?: React.ReactNode;
  /** Titulo */
  title?: string;
  /** Descricao */
  description?: string;
}

export const TableEmpty = forwardRef<HTMLTableRowElement, TableEmptyProps>(
  (
    {
      colSpan,
      icon,
      title = 'Nenhum resultado',
      description = 'Nao ha dados para exibir.',
      className,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <tr ref={ref} className={className} {...props}>
        <td colSpan={colSpan} className="py-12 text-center">
          <div className="flex flex-col items-center gap-2">
            {icon && (
              <div className="text-gray-400 dark:text-gray-500">
                {icon}
              </div>
            )}
            <p className="text-sm font-medium text-gray-900 dark:text-white">
              {title}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {description}
            </p>
            {children}
          </div>
        </td>
      </tr>
    );
  }
);

TableEmpty.displayName = 'TableEmpty';

export default Table;
