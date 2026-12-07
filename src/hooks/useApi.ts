import { useEffect, useState } from 'react';

const cache = new Map<string, Promise<unknown>>();

export function useApi<T>(key: string, fn: () => Promise<T>) {
  const [state, setState] = useState<{
    data?: T;
    error?: Error;
    loading: boolean;
  }>({ loading: true });

  useEffect(() => {
    let cancelled = false;
    if (!cache.has(key)) {
      cache.set(
        key,
        fn().catch((e) => {
          cache.delete(key);
          throw e;
        }),
      );
    }
    (cache.get(key) as Promise<T>).then(
      (data) => !cancelled && setState({ data, loading: false }),
      (error) => !cancelled && setState({ error, loading: false }),
    );
    return () => {
      cancelled = true;
    };

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return state;
}
