import { Card, CardHeader, CardTitle, CardContent, Button, Input } from '@/components/ui';
import { Settings, Building, Printer, CreditCard, Database, Users } from 'lucide-react';

export default function ConfiguracoesPage() {
  const sections = [
    { icon: Building, title: 'Dados da Empresa', description: 'Razão social, CNPJ, endereço' },
    { icon: Printer, title: 'Impressora', description: 'Configurar impressora térmica' },
    { icon: CreditCard, title: 'TEF', description: 'Configurar terminal de pagamento' },
    { icon: Database, title: 'Backup', description: 'Backup e restauração de dados' },
    { icon: Users, title: 'Usuários', description: 'Gerenciar usuários e permissões' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Configurações</h1>
        <p className="text-gray-500 dark:text-gray-400">
          Configurações do sistema
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sections.map((section) => (
          <Card
            key={section.title}
            variant="bordered"
            className="cursor-pointer hover:border-amber-500 transition-colors"
          >
            <CardContent className="flex items-start gap-4">
              <div className="rounded-lg bg-amber-100 p-3 dark:bg-amber-900/30">
                <section.icon className="h-6 w-6 text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white">
                  {section.title}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {section.description}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
