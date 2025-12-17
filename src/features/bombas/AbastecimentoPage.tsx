import { Card, CardHeader, CardTitle, CardContent, Button, Badge } from '@/components/ui';
import { Fuel, Play, Square, RefreshCw } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

export default function AbastecimentoPage() {
  // Mock data for pumps
  const bombas = [
    { id: 1, status: 'disponivel', combustivel: 'Gasolina Comum', preco: 5.79 },
    { id: 2, status: 'abastecendo', combustivel: 'Gasolina Aditivada', preco: 6.19, litros: 23.5, valor: 145.47 },
    { id: 3, status: 'disponivel', combustivel: 'Etanol', preco: 3.89 },
    { id: 4, status: 'manutencao', combustivel: 'Diesel S10', preco: 5.99 },
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'disponivel':
        return <Badge variant="success">Disponível</Badge>;
      case 'abastecendo':
        return <Badge variant="info">Abastecendo</Badge>;
      case 'manutencao':
        return <Badge variant="warning">Manutenção</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Abastecimento</h1>
          <p className="text-gray-500 dark:text-gray-400">
            Controle de bombas e abastecimentos
          </p>
        </div>
        <Button variant="secondary" icon={<RefreshCw className="h-5 w-5" />}>
          Atualizar Status
        </Button>
      </div>

      {/* Pumps grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {bombas.map((bomba) => (
          <Card key={bomba.id} variant="bordered" className="relative overflow-hidden">
            {bomba.status === 'abastecendo' && (
              <div className="absolute inset-0 bg-gradient-to-t from-amber-500/10 to-transparent" />
            )}

            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Fuel className="h-5 w-5 text-amber-500" />
                  Bomba {bomba.id}
                </CardTitle>
                {getStatusBadge(bomba.status)}
              </div>
            </CardHeader>

            <CardContent>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Combustível</p>
                  <p className="font-medium text-gray-900 dark:text-white">{bomba.combustivel}</p>
                </div>

                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Preço/Litro</p>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {formatCurrency(bomba.preco)}
                  </p>
                </div>

                {bomba.status === 'abastecendo' && (
                  <div className="rounded-lg bg-amber-50 p-3 dark:bg-amber-900/20">
                    <div className="flex justify-between text-sm">
                      <span className="text-amber-700 dark:text-amber-300">Litros</span>
                      <span className="font-mono font-bold text-amber-700 dark:text-amber-300">
                        {bomba.litros?.toFixed(2)} L
                      </span>
                    </div>
                    <div className="mt-1 flex justify-between text-sm">
                      <span className="text-amber-700 dark:text-amber-300">Valor</span>
                      <span className="font-mono font-bold text-amber-700 dark:text-amber-300">
                        {formatCurrency(bomba.valor || 0)}
                      </span>
                    </div>
                  </div>
                )}

                <div className="flex gap-2">
                  {bomba.status === 'disponivel' && (
                    <Button size="sm" className="flex-1" icon={<Play className="h-4 w-4" />}>
                      Iniciar
                    </Button>
                  )}
                  {bomba.status === 'abastecendo' && (
                    <Button size="sm" variant="danger" className="flex-1" icon={<Square className="h-4 w-4" />}>
                      Finalizar
                    </Button>
                  )}
                  {bomba.status === 'manutencao' && (
                    <Button size="sm" variant="secondary" className="flex-1" disabled>
                      Em manutenção
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent fueling */}
      <Card variant="bordered">
        <CardHeader>
          <CardTitle>Abastecimentos Recentes</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-gray-500 dark:text-gray-400 py-8">
            Funcionalidade em desenvolvimento
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
