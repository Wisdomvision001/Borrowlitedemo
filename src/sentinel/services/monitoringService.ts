import { useCallback, useEffect, useState } from 'react';
import { getMonitoringProvider } from './providerRegistry';

export const monitoringService = getMonitoringProvider();

export interface MonitoringQueryState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  simulateError: boolean;
  setSimulateError: (val: boolean) => void;
  reload: () => void;
}

export function useMonitoringQuery<T>(
  fetcher: () => Promise<T>,
  deps: unknown[] = []
): MonitoringQueryState<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [simulateError, setSimulateError] = useState<boolean>(false);
  const [reloadTick, setReloadTick] = useState<number>(0);

  const reload = useCallback(() => {
    setReloadTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    if (simulateError) {
      const timer = window.setTimeout(() => {
        if (!cancelled) {
          setData(null);
          setError(
            'Simulated provider fetch failure: unable to retrieve monitoring snapshot from provider.'
          );
          setLoading(false);
        }
      }, 150);
      return () => {
        cancelled = true;
        window.clearTimeout(timer);
      };
    }

    fetcher()
      .then((res) => {
        if (!cancelled) {
          setData(res);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Failed to load monitoring data from provider.'
          );
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [simulateError, reloadTick, ...deps]);

  return {
    data,
    loading,
    error,
    simulateError,
    setSimulateError,
    reload,
  };
}
