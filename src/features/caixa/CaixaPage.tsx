import { useState } from 'react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
  Button,
  Input,
  Badge,
} from '@/components/ui';
import { useAppStore } from '@/stores/useAppStore';
import {
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  Lock,
  Unlock,
  DollarSign,
  CreditCard,
  Banknote,
  Smartphone,
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

export default function CaixaPage() {
  const { caixaAtual, user } = useAppStore();
  const [valorAbertura, setValorAbertura] = useState('');

  // Mock data for summary
  const resumo = {
    totalVendas: 15420.5,
    totalDinheiro: 5230.0,
    totalPix: 4120.5,
    totalDebito: 3200.0,
    totalCredito: 2870.0,
    totalSangrias: 500.0,
    totalSuprimentos: 200.0,
    quantidadeVendas: 45,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Caixa</h1>
          <p className="text-gray-500 dark:text-gray-400">
            Controle de abertura, fechamento e movimentações
          </p>
        </div>
        {caixaAtual ? (
          <Badge variant="success" size="md">
            <Unlock className="mr-1 h-4 w-4" />
            Caixa {caixaAtual.numero} Aberto
          </Badge>
        ) : (
          <Badge variant="warning" size="md">
            <Lock className="mr-1 h-4 w-4" />
            Caixa Fechado
          </Badge>
        )}
      </div>

      {/* Open/Close card */}
      {!caixaAtual ? (
        <Card variant="bordered">
          <CardHeader>
            <CardTitle>Abrir Caixa</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="max-w-md">
              <Input
                label="Valor de Abertura"
                type="text"
                placeholder="0,00"
                value={valorAbertura}
                onChange={(e) => setValorAbertura(e.target.value)}
                icon={<DollarSign className="h-5 w-5" />}
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button icon={<Unlock className="h-5 w-5" />} shortcut="F3">
              Abrir Caixa
            </Button>
          </CardFooter>
        </Card>
      ) : (
        <>
          {/* Summary cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card variant="bordered">
              <div className="flex items-center gap-4">
                <div className="rounded-lg bg-green-100 p-3 dark:bg-green-900/30">
                  <Wallet className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Total Vendas</p>
                  <p className="text-xl font-bold text-gray-900 dark:text-white">
                    {formatCurrency(resumo.totalVendas)}
                  </p>
                </div>
              </div>
            </Card>

            <Card variant="bordered">
              <div className="flex items-center gap-4">
                <div className="rounded-lg bg-blue-100 p-3 dark:bg-blue-900/30">
                  <Banknote className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Dinheiro</p>
                  <p className="text-xl font-bold text-gray-900 dark:text-white">
                    {formatCurrency(resumo.totalDinheiro)}
                  </p>
                </div>
              </div>
            </Card>

            <Card variant="bordered">
              <div className="flex items-center gap-4">
                <div className="rounded-lg bg-purple-100 p-3 dark:bg-purple-900/30">
                  <CreditCard className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Cartões</p>
                  <p className="text-xl font-bold text-gray-900 dark:text-white">
                    {formatCurrency(resumo.totalDebito + resumo.totalCredito)}
                  </p>
                </div>
              </div>
            </Card>

            <Card variant="bordered">
              <div className="flex items-center gap-4">
                <div className="rounded-lg bg-teal-100 p-3 dark:bg-teal-900/30">
                  <Smartphone className="h-6 w-6 text-teal-600 dark:text-teal-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">PIX</p>
                  <p className="text-xl font-bold text-gray-900 dark:text-white">
                    {formatCurrency(resumo.totalPix)}
                  </p>
                </div>
              </div>
            </Card>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-4">
            <Button
              variant="secondary"
              icon={<ArrowDownLeft className="h-5 w-5 text-red-500" />}
            >
              Sangria
            </Button>
            <Button
              variant="secondary"
              icon={<ArrowUpRight className="h-5 w-5 text-green-500" />}
            >
              Suprimento
            </Button>
            <Button
              variant="danger"
              icon={<Lock className="h-5 w-5" />}
              className="ml-auto"
            >
              Fechar Caixa
            </Button>
          </div>

          {/* Detailed breakdown */}
          <Card variant="bordered">
            <CardHeader>
              <CardTitle>Resumo Detalhado</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-3">
                  <h4 className="font-medium text-gray-900 dark:text-white">
                    Formas de Pagamento
                  </h4>
                  <div className="space-y-2">
                    {[
                      { label: 'Dinheiro', value: resumo.totalDinheiro },
                      { label: 'PIX', value: resumo.totalPix },
                      { label: 'Débito', value: resumo.totalDebito },
                      { label: 'Crédito', value: resumo.totalCredito },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className="flex items-center justify-between border-b border-gray-100 pb-2 dark:border-gray-700"
                      >
                        <span className="text-gray-600 dark:text-gray-400">
                          {item.label}
                        </span>
                        <span className="font-medium text-gray-900 dark:text-white">
                          {formatCurrency(item.value)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-medium text-gray-900 dark:text-white">
                    Movimentações
                  </h4>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between border-b border-gray-100 pb-2 dark:border-gray-700">
                      <span className="text-gray-600 dark:text-gray-400">
                        Valor de Abertura
                      </span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {formatCurrency(caixaAtual.valor_abertura)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between border-b border-gray-100 pb-2 dark:border-gray-700">
                      <span className="text-red-600 dark:text-red-400">Sangrias</span>
                      <span className="font-medium text-red-600 dark:text-red-400">
                        -{formatCurrency(resumo.totalSangrias)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between border-b border-gray-100 pb-2 dark:border-gray-700">
                      <span className="text-green-600 dark:text-green-400">
                        Suprimentos
                      </span>
                      <span className="font-medium text-green-600 dark:text-green-400">
                        +{formatCurrency(resumo.totalSuprimentos)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-2">
                      <span className="font-medium text-gray-900 dark:text-white">
                        Saldo em Caixa
                      </span>
                      <span className="text-lg font-bold text-amber-600">
                        {formatCurrency(
                          caixaAtual.valor_abertura +
                            resumo.totalDinheiro +
                            resumo.totalSuprimentos -
                            resumo.totalSangrias
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
