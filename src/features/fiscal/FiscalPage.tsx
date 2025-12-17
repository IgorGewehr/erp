import { Card, CardContent, Button } from '@/components/ui';
import { FileText, Send, XCircle } from 'lucide-react';

export default function FiscalPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Fiscal</h1>
          <p className="text-gray-500 dark:text-gray-400">
            Emissão e gerenciamento de documentos fiscais
          </p>
        </div>
        <div className="flex gap-2">
          <Button icon={<Send className="h-5 w-5" />}>Emitir NFC-e</Button>
          <Button variant="secondary" icon={<XCircle className="h-5 w-5" />}>
            Cancelar NFC-e
          </Button>
        </div>
      </div>

      <Card variant="bordered">
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12">
            <FileText className="h-12 w-12 text-gray-400 mb-4" />
            <p className="text-gray-500 dark:text-gray-400">
              Módulo fiscal em desenvolvimento
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
