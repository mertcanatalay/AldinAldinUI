import { mockResponse } from './axiosClient';
import type { Paged } from '../types';

/** Örnek veri modu: sunucudaki sayfalamanın aynısı (counts: sekme anahtarı -> sayı, "Tümü" dahil) */
export function mockPage<T>(
  all: T[],
  opts: { page?: number; pageSize?: number; match?: (x: T) => boolean; tab?: (x: T) => string; tabValue?: string | null },
): Promise<Paged<T>> {
  const searched = opts.match ? all.filter(opts.match) : all;
  const counts: Record<string, number> = { Tümü: searched.length };
  if (opts.tab) for (const x of searched) counts[opts.tab(x)] = (counts[opts.tab(x)] ?? 0) + 1;
  const list = opts.tab && opts.tabValue && opts.tabValue !== 'Tümü' ? searched.filter((x) => opts.tab!(x) === opts.tabValue) : searched;
  const page = opts.page ?? 1;
  const size = opts.pageSize ?? 20;
  return mockResponse({ items: list.slice((page - 1) * size, page * size), total: list.length, page, pageSize: size, counts });
}
