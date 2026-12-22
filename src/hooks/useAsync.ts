import { useCallback, useEffect, useState } from 'react';

interface State<T> {
  data: T | undefined;
  error: unknown;
  key: string | null;
}

/**
 * Servis çağrılarını yükleme/hata durumuyla saran küçük yardımcı hook.
 * `deps` ilkel değerler (id, arama metni vb.) olmalıdır; değiştiklerinde istek yenilenir.
 */
export function useAsync<T>(fn: () => Promise<T>, deps: unknown[] = []) {
  const [version, setVersion] = useState(0);
  const [state, setState] = useState<State<T>>({ data: undefined, error: null, key: null });
  const key = JSON.stringify([...deps, version]);

  useEffect(() => {
    let active = true;
    fn()
      .then((data) => active && setState({ data, error: null, key }))
      .catch((error: unknown) => active && setState((s) => ({ ...s, error, key })));
    return () => {
      active = false;
    };
    // fn her render'da yeniden oluşur; isteği yalnızca deps değişince tekrarlıyoruz
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const setData = useCallback((data: T) => setState((s) => ({ ...s, data })), []);
  const reload = useCallback(() => setVersion((v) => v + 1), []);

  return { data: state.data, setData, loading: state.key !== key, error: state.error, reload };
}
