import { useAppStore } from '@/stores/useAppStore';
import { useEffect, useState } from 'react';
import { cn, formatCurrency, formatDateTime } from '@/lib/utils';
import { Database, HardDrive, Clock, Printer, CreditCard } from 'lucide-react';

export function StatusBar() {
  const { isOnline, pendingSync } = useAppStore();
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <footer className="flex h-8 items-center justify-between border-t border-gray-200 bg-gray-50 px-4 text-xs text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400">
      {/* Left side - Status indicators */}
      <div className="flex items-center gap-4">
        {/* Database status */}
        <div className="flex items-center gap-1" title="Banco de dados local">
          <Database className="h-3.5 w-3.5 text-green-500" />
          <span>DB OK</span>
        </div>

        {/* Sync status */}
        <div
          className={cn(
            'flex items-center gap-1',
            pendingSync > 0 ? 'text-yellow-600 dark:text-yellow-400' : ''
          )}
          title={`${pendingSync} operações pendentes de sincronização`}
        >
          <HardDrive className="h-3.5 w-3.5" />
          <span>
            {pendingSync > 0 ? `${pendingSync} pendente(s)` : 'Sincronizado'}
          </span>
        </div>

        {/* Printer status */}
        <div className="flex items-center gap-1" title="Impressora">
          <Printer className="h-3.5 w-3.5 text-green-500" />
          <span>Impressora</span>
        </div>

        {/* TEF status */}
        <div className="flex items-center gap-1" title="Terminal de pagamento">
          <CreditCard className="h-3.5 w-3.5 text-green-500" />
          <span>TEF</span>
        </div>
      </div>

      {/* Center - Version */}
      <div className="hidden md:block">
        <span>ERP Posto v1.0.0</span>
      </div>

      {/* Right side - Clock */}
      <div className="flex items-center gap-1">
        <Clock className="h-3.5 w-3.5" />
        <span>{formatDateTime(currentTime.toISOString())}</span>
      </div>
    </footer>
  );
}
