import { useAppStore } from '@/stores/useAppStore';
import { Menu, Bell, User, LogOut, Settings, Moon, Sun, Wifi, WifiOff } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

interface HeaderProps {
  onToggleSidebar: () => void;
}

export function Header({ onToggleSidebar }: HeaderProps) {
  const { user, caixaAtual, isOnline, theme, setTheme, logout } = useAppStore();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  return (
    <header className="flex h-16 items-center justify-between border-b border-gray-200 bg-white px-4 dark:border-gray-700 dark:bg-gray-800">
      {/* Left side */}
      <div className="flex items-center gap-4">
        <button
          onClick={onToggleSidebar}
          className="rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-gray-700 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Caixa status */}
        {caixaAtual && (
          <div className="flex items-center gap-2 rounded-lg bg-green-100 px-3 py-1.5 text-green-800 dark:bg-green-900 dark:text-green-200">
            <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-sm font-medium">
              Caixa {caixaAtual.numero} aberto
            </span>
          </div>
        )}

        {!caixaAtual && (
          <div className="flex items-center gap-2 rounded-lg bg-yellow-100 px-3 py-1.5 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
            <div className="h-2 w-2 rounded-full bg-yellow-500" />
            <span className="text-sm font-medium">Caixa fechado</span>
          </div>
        )}
      </div>

      {/* Right side */}
      <div className="flex items-center gap-2">
        {/* Connection status */}
        <div
          className={cn(
            'flex items-center gap-1 rounded-lg px-2 py-1 text-sm',
            isOnline
              ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
              : 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300'
          )}
        >
          {isOnline ? (
            <>
              <Wifi className="h-4 w-4" />
              <span className="hidden sm:inline">Online</span>
            </>
          ) : (
            <>
              <WifiOff className="h-4 w-4" />
              <span className="hidden sm:inline">Offline</span>
            </>
          )}
        </div>

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-gray-700"
          title={theme === 'light' ? 'Modo escuro' : 'Modo claro'}
        >
          {theme === 'light' ? (
            <Moon className="h-5 w-5" />
          ) : (
            <Sun className="h-5 w-5" />
          )}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            <Bell className="h-5 w-5" />
            <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-red-500" />
          </button>

          {showNotifications && (
            <div className="absolute right-0 top-full mt-2 w-80 rounded-lg border bg-white shadow-lg dark:border-gray-700 dark:bg-gray-800">
              <div className="border-b p-3 dark:border-gray-700">
                <h3 className="font-semibold">Notificações</h3>
              </div>
              <div className="max-h-80 overflow-y-auto p-2">
                <p className="p-4 text-center text-gray-500 dark:text-gray-400">
                  Nenhuma notificação
                </p>
              </div>
            </div>
          )}
        </div>

        {/* User menu */}
        <div className="relative">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-2 rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-500 text-white">
              <User className="h-5 w-5" />
            </div>
            <span className="hidden text-sm font-medium sm:block">
              {user?.nome || 'Usuário'}
            </span>
          </button>

          {showUserMenu && (
            <div className="absolute right-0 top-full mt-2 w-48 rounded-lg border bg-white shadow-lg dark:border-gray-700 dark:bg-gray-800">
              <div className="p-2">
                <div className="border-b pb-2 dark:border-gray-700">
                  <p className="px-2 text-sm font-medium">{user?.nome}</p>
                  <p className="px-2 text-xs text-gray-500 dark:text-gray-400">
                    {user?.email}
                  </p>
                </div>
                <button className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700">
                  <Settings className="h-4 w-4" />
                  Configurações
                </button>
                <button
                  onClick={logout}
                  className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
                >
                  <LogOut className="h-4 w-4" />
                  Sair
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
