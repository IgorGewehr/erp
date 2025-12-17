import { Link, useLocation } from 'react-router-dom';
import {
  Home,
  ShoppingCart,
  Package,
  Users,
  Fuel,
  FileText,
  CreditCard,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  Receipt,
  Wallet,
  Truck,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

const menuItems = [
  { path: '/', icon: Home, label: 'Dashboard', shortcut: 'F1' },
  { path: '/vendas', icon: ShoppingCart, label: 'Vendas', shortcut: 'F2' },
  { path: '/caixa', icon: Wallet, label: 'Caixa', shortcut: 'F3' },
  { path: '/abastecimento', icon: Fuel, label: 'Abastecimento', shortcut: 'F4' },
  { path: '/produtos', icon: Package, label: 'Produtos', shortcut: 'F5' },
  { path: '/estoque', icon: Truck, label: 'Estoque', shortcut: 'F6' },
  { path: '/clientes', icon: Users, label: 'Clientes', shortcut: 'F7' },
  { path: '/fiscal', icon: FileText, label: 'Fiscal', shortcut: 'F8' },
  { path: '/tef', icon: CreditCard, label: 'TEF', shortcut: 'F9' },
  { path: '/relatorios', icon: BarChart3, label: 'Relatórios', shortcut: 'F10' },
  { path: '/configuracoes', icon: Settings, label: 'Configurações', shortcut: 'F11' },
];

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const location = useLocation();

  return (
    <aside
      className={cn(
        'flex flex-col bg-slate-800 text-white transition-all duration-300',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      {/* Logo */}
      <div className="flex h-16 items-center justify-between px-4 border-b border-slate-700">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <Fuel className="h-8 w-8 text-amber-500" />
            <span className="font-bold text-lg">ERP Posto</span>
          </div>
        )}
        {collapsed && <Fuel className="h-8 w-8 text-amber-500 mx-auto" />}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4">
        <ul className="space-y-1 px-2">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;

            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors',
                    'hover:bg-slate-700',
                    isActive && 'bg-amber-600 hover:bg-amber-600'
                  )}
                  title={collapsed ? `${item.label} (${item.shortcut})` : undefined}
                >
                  <Icon className="h-5 w-5 flex-shrink-0" />
                  {!collapsed && (
                    <>
                      <span className="flex-1">{item.label}</span>
                      <span className="text-xs text-slate-400">{item.shortcut}</span>
                    </>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Collapse button */}
      <button
        onClick={onToggle}
        className="flex items-center justify-center h-12 border-t border-slate-700 hover:bg-slate-700 transition-colors"
        title={collapsed ? 'Expandir menu' : 'Recolher menu'}
      >
        {collapsed ? (
          <ChevronRight className="h-5 w-5" />
        ) : (
          <ChevronLeft className="h-5 w-5" />
        )}
      </button>
    </aside>
  );
}
