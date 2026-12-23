import { useEffect, useState } from 'react';

/** Arama kutusu gibi hızlı değişen değerler: her tuşta değil, yazma durunca sunucuya sorulur */
export function useDebouncedValue<T>(value: T, delay = 350): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(t);
  }, [value, delay]);
  return debounced;
}
