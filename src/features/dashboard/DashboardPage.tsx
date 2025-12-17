import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui';
import { useAppStore } from '@/stores/useAppStore';
import {
  ShoppingCart,
  TrendingUp,
  Users,
  Fuel,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

function StatCard({
  title,
  value,
  icon: Icon,
  trend,
  trendValue,
}: {
  title: string;
  value: string;
  icon: React.ElementType;
  trend?: 'up' | 'down';
  trendValue?: string;
}) {
  return (
    <Card variant="bordered" className="flex-1">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
          <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">
            {value}
          </p>
          {trend && trendValue && (
            <div
              className={`mt-1 flex items-center text-sm ${
                trend === 'up' ? 'text-green-600' : 'text-red-600'
              }`}
            >
              {trend === 'up' ? (
                <ArrowUpRight className="h-4 w-4" />
              ) : (
                <ArrowDownRight className="h-4 w-4" />
              )}
              <span>{trendValue}</span>
            </div>
          )}
        </div>
        <div className="rounded-lg bg-amber-100 p-3 dark:bg-amber-900/30">
          <Icon className="h-6 w-6 text-amber-600 dark:text-amber-400" />
        </div>
      </div>
    </Card>
  );
}

export default function DashboardPage() {
  const { user, caixaAtual } = useAppStore();

  // Mock data - would come from API
  const stats = {
    vendasHoje: 15420.5,
    vendasMes: 458320.0,
    clientesAtivos: 234,
    litrosHoje: 8542.3,
  };

  return (
    <div className="space-y-6">
      {/* Welcome header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Olá, {user?.nome?.split(' ')[0] || 'Usuário'}!
        </h1>
        <p className="text-gray-500 dark:text-gray-400">
          Bem-vindo ao seu painel de controle
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Vendas Hoje"
          value={formatCurrency(stats.vendasHoje)}
          icon={ShoppingCart}
          trend="up"
          trendValue="+12.5% vs ontem"
        />
        <StatCard
          title="Vendas no Mês"
          value={formatCurrency(stats.vendasMes)}
          icon={TrendingUp}
          trend="up"
          trendValue="+8.3% vs mês anterior"
        />
        <StatCard
          title="Clientes Ativos"
          value={stats.clientesAtivos.toString()}
          icon={Users}
          trend="up"
          trendValue="+15 novos"
        />
        <StatCard
          title="Litros Vendidos Hoje"
          value={`${stats.litrosHoje.toLocaleString('pt-BR')} L`}
          icon={Fuel}
        />
      </div>

      {/* Main content grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent sales */}
        <Card variant="bordered">
          <CardHeader>
            <CardTitle>Vendas Recentes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className="flex items-center justify-between border-b border-gray-100 pb-3 last:border-0 dark:border-gray-700"
                >
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      Venda #{1000 + i}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {i} minuto(s) atrás
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-gray-900 dark:text-white">
                      {formatCurrency(Math.random() * 500 + 50)}
                    </p>
                    <p className="text-sm text-green-600">Finalizada</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Pump status */}
        <Card variant="bordered">
          <CardHeader>
            <CardTitle>Status das Bombas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2">
              {[1, 2, 3, 4].map((bomba) => (
                <div
                  key={bomba}
                  className="flex items-center gap-3 rounded-lg border border-gray-200 p-3 dark:border-gray-700"
                >
                  <div
                    className={`h-3 w-3 rounded-full ${
                      bomba % 2 === 0
                        ? 'bg-green-500 animate-pulse'
                        : 'bg-gray-300'
                    }`}
                  />
                  <div className="flex-1">
                    <p className="font-medium text-gray-900 dark:text-white">
                      Bomba {bomba}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {bomba % 2 === 0 ? 'Abastecendo' : 'Disponível'}
                    </p>
                  </div>
                  {bomba % 2 === 0 && (
                    <p className="font-mono text-lg font-bold text-amber-600">
                      {(Math.random() * 50 + 10).toFixed(1)} L
                    </p>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tank levels */}
      <Card variant="bordered">
        <CardHeader>
          <CardTitle>Níveis dos Tanques</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { name: 'Gasolina Comum', level: 75, capacity: 15000 },
              { name: 'Gasolina Aditivada', level: 45, capacity: 10000 },
              { name: 'Etanol', level: 82, capacity: 10000 },
              { name: 'Diesel S10', level: 30, capacity: 20000 },
            ].map((tank) => (
              <div key={tank.name} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {tank.name}
                  </span>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {tank.level}%
                  </span>
                </div>
                <div className="h-4 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                  <div
                    className={`h-full rounded-full transition-all ${
                      tank.level > 50
                        ? 'bg-green-500'
                        : tank.level > 25
                        ? 'bg-yellow-500'
                        : 'bg-red-500'
                    }`}
                    style={{ width: `${tank.level}%` }}
                  />
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {((tank.level / 100) * tank.capacity).toLocaleString('pt-BR')} /{' '}
                  {tank.capacity.toLocaleString('pt-BR')} L
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
