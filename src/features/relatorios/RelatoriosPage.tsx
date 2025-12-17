import { Card, CardContent, Button } from '@/components/ui';
import { BarChart3, FileDown, Calendar } from 'lucide-react';

export default function RelatoriosPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Relatórios</h1>
          <p className="text-gray-500 dark:text-gray-400">
            Relatórios gerenciais e operacionais
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" icon={<Calendar className="h-5 w-5" />}>
            Período
          </Button>
          <Button icon={<FileDown className="h-5 w-5" />}>Exportar</Button>
        </div>
      </div>

      <Card variant="bordered">
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12">
            <BarChart3 className="h-12 w-12 text-gray-400 mb-4" />
            <p className="text-gray-500 dark:text-gray-400">
              Módulo de relatórios em desenvolvimento
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
