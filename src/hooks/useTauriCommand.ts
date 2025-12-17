import { useState, useCallback } from 'react';
import { invoke } from '@tauri-apps/api/core';

interface UseTauriCommandOptions<T> {
  onSuccess?: (data: T) => void;
  onError?: (error: Error) => void;
}

interface UseTauriCommandReturn<T, A extends unknown[]> {
  data: T | null;
  error: Error | null;
  isLoading: boolean;
  execute: (...args: A) => Promise<T | null>;
  reset: () => void;
}

/**
 * Hook for executing Tauri commands with loading and error states
 */
export function useTauriCommand<T, A extends unknown[] = []>(
  command: string,
  options: UseTauriCommandOptions<T> = {}
): UseTauriCommandReturn<T, A> {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const execute = useCallback(
    async (...args: A): Promise<T | null> => {
      setIsLoading(true);
      setError(null);

      try {
        const result = await invoke<T>(command, args[0] as Record<string, unknown>);
        setData(result);
        options.onSuccess?.(result);
        return result;
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err));
        setError(error);
        options.onError?.(error);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [command, options]
  );

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setIsLoading(false);
  }, []);

  return { data, error, isLoading, execute, reset };
}

/**
 * Hook for executing Tauri commands that return void
 */
export function useTauriAction(
  command: string,
  options: UseTauriCommandOptions<void> = {}
) {
  return useTauriCommand<void>(command, options);
}
