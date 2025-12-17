import { useState } from 'react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Input,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  StatusBadge,
} from '@/components/ui';
import { Plus, Search, ShoppingCart } from 'lucide-react';
import { formatCurrency, formatDateTime } from '@/lib/utils';

export default function VendasPage() {
  const [searchTerm, setSearchTerm] = useState('');

  // Mock data
  const vendas = [
    { id: '1', numero: 1001, total: 150.0, status: 'finalizada' as const, created_at: new Date().toISOString() },
    { id: '2', numero: 1002, total: 85.5, status: 'aberta' as const, created_at: new Date().toISOString() },
    { id: '3', numero: 1003, total: 320.0, status: 'finalizada' as const, created_at: new Date().toISOString() },
    { id: '4', numero: 1004, total: 45.0, status: 'cancelada' as const, created_at: new Date().toISOString() },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Vendas</h1>
          <p className="text-gray-500 dark:text-gray-400">
            Gerencie as vendas do estabelecimento
          </p>
        </div>
        <Button icon={<Plus className="h-5 w-5" />} shortcut="F2">
          Nova Venda
        </Button>
      </div>

      {/* Filters */}
      <Card variant="bordered" padding="sm">
        <div className="flex flex-wrap gap-4">
          <div className="flex-1 min-w-[200px]">
            <Input
              placeholder="Buscar por número, cliente..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              icon={<Search className="h-5 w-5" />}
            />
          </div>
          <Button variant="secondary">Filtrar por data</Button>
          <Button variant="secondary">Exportar</Button>
        </div>
      </Card>

      {/* Sales table */}
      <Card variant="bordered" padding="none">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Número</TableHead>
              <TableHead>Data/Hora</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {vendas.map((venda) => (
              <TableRow key={venda.id}>
                <TableCell className="font-medium">#{venda.numero}</TableCell>
                <TableCell>{formatDateTime(venda.created_at)}</TableCell>
                <TableCell className="font-medium">{formatCurrency(venda.total)}</TableCell>
                <TableCell>
                  <StatusBadge status={venda.status} />
                </TableCell>
                <TableCell className="text-right">
                  <Button size="sm" variant="ghost">
                    Ver detalhes
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
