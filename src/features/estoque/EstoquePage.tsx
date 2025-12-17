import { Card, CardHeader, CardTitle, CardContent, Button } from '@/components/ui';
import { Truck, Package, AlertTriangle } from 'lucide-react';

export default function EstoquePage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Estoque</h1>
          <p className="text-gray-500 dark:text-gray-400">
            Controle de estoque e movimentações
          </p>
        </div>
        <Button icon={<Truck className="h-5 w-5" />}>Registrar Entrada</Button>
      </div>

      <Card variant="bordered">
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12">
            <Package className="h-12 w-12 text-gray-400 mb-4" />
            <p className="text-gray-500 dark:text-gray-400">
              Módulo de estoque em desenvolvimento
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
