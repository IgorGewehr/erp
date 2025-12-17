import { Card, CardContent, Button } from '@/components/ui';
import { CreditCard, RefreshCw } from 'lucide-react';

export default function TefPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">TEF</h1>
          <p className="text-gray-500 dark:text-gray-400">
            Transferência Eletrônica de Fundos
          </p>
        </div>
        <Button variant="secondary" icon={<RefreshCw className="h-5 w-5" />}>
          Verificar Status
        </Button>
      </div>

      <Card variant="bordered">
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12">
            <CreditCard className="h-12 w-12 text-gray-400 mb-4" />
            <p className="text-gray-500 dark:text-gray-400">
              Módulo TEF em desenvolvimento
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
