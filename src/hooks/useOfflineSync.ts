import { useEffect, useCallback } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';
import { useAppStore } from '@/stores/useAppStore';

/**
 * Hook for managing offline/online sync functionality
 * Handles connection status, pending operations queue, and automatic sync
 */
export function useOfflineSync() {
  const { setOnlineStatus, setSyncStatus, isOnline, syncStatus } = useAppStore();

  // Monitor online/offline status
  useEffect(() => {
    const handleOnline = () => {
      setOnlineStatus(true);
      // Trigger sync when coming back online
      triggerSync();
    };

    const handleOffline = () => {
      setOnlineStatus(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Initial check
    setOnlineStatus(navigator.onLine);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [setOnlineStatus]);

  // Listen for sync events from backend
  useEffect(() => {
    let unlisten: (() => void) | undefined;

    const setupListener = async () => {
      unlisten = await listen<{ pending: number; lastSync: string }>('sync-status', (event) => {
        setSyncStatus({
          pendingChanges: event.payload.pending,
          lastSync: event.payload.lastSync,
        });
      });
    };

    setupListener();

    return () => {
      unlisten?.();
    };
  }, [setSyncStatus]);

  // Trigger manual sync
  const triggerSync = useCallback(async () => {
    if (!isOnline || syncStatus.isSyncing) return;

    setSyncStatus({ isSyncing: true });

    try {
      await invoke('sync_pending_operations');
      const status = await invoke<{ pending: number; lastSync: string }>('get_sync_status');
      setSyncStatus({
        pendingChanges: status.pending,
        lastSync: status.lastSync,
        isSyncing: false,
      });
    } catch (error) {
      console.error('Sync failed:', error);
      setSyncStatus({ isSyncing: false });
    }
  }, [isOnline, syncStatus.isSyncing, setSyncStatus]);

  // Queue operation for sync
  const queueOperation = useCallback(
    async (type: 'create' | 'update' | 'delete', entity: string, data: unknown) => {
      try {
        await invoke('queue_sync_operation', { type, entity, data });
        setSyncStatus((prev) => ({ ...prev, pendingChanges: prev.pendingChanges + 1 }));

        // If online, try to sync immediately
        if (isOnline) {
          triggerSync();
        }
      } catch (error) {
        console.error('Failed to queue operation:', error);
      }
    },
    [isOnline, setSyncStatus, triggerSync]
  );

  return {
    isOnline,
    syncStatus,
    triggerSync,
    queueOperation,
  };
}
