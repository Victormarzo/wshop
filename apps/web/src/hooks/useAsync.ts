import { useState, useEffect } from 'react';

type AsyncState<T> = {
  data: T | null;
  loading: boolean;
  error: Error | null;
};

export default function useAsync<T>(handler: (...args: unknown[]) => Promise<T>, immediate = true) {
  const [state, setState] = useState<AsyncState<T>>({
    data: null,
    loading: immediate,
    error: null,
  });

  const act = async (...args: unknown[]) => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const data = await handler(...args);
      setState({ data, loading: false, error: null });
      return data;
    } catch (err) {
      setState((s) => ({ ...s, loading: false, error: err as Error }));
      throw err;
    }
  };

  useEffect(() => {
    if (immediate) act();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { ...state, act };
}
