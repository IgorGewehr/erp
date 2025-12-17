import { Card, CardContent, Button, Input } from '@/components/ui';
import { Plus, Search, Users } from 'lucide-react';

export default function ClientesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Clientes</h1>
          <p className="text-gray-500 dark:text-gray-400">
            Cadastro e gerenciamento de clientes
          </p>
        </div>
        <Button icon={<Plus className="h-5 w-5" />}>Novo Cliente</Button>
      </div>

      <Card variant="bordered" padding="sm">
        <div className="flex gap-4">
          <div className="flex-1">
            <Input
              placeholder="Buscar clientes..."
              icon={<Search className="h-5 w-5" />}
            />
          </div>
          <Button variant="secondary">Filtros</Button>
        </div>
      </Card>

      <Card variant="bordered">
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12">
            <Users className="h-12 w-12 text-gray-400 mb-4" />
            <p className="text-gray-500 dark:text-gray-400">
              Módulo de clientes em desenvolvimento
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
