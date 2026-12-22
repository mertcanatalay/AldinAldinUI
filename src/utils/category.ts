import type { CategoryNode } from '../types';

export interface CategoryValue {
  category: string;
  subCategory: string;
}

/** Ağaçta olmayan (ör. mağaza türü değişmiş ya da eski ürün) seçimleri geçerli ilk seçeneğe çeker */
export function resolveCategory(tree: CategoryNode[], value: Partial<CategoryValue>): CategoryValue {
  const root = tree.find((c) => c.name === value.category) ?? tree[0];
  const sub = root?.children.find((c) => c.name === value.subCategory) ?? root?.children[0];
  return { category: root?.name ?? '', subCategory: sub?.name ?? '' };
}
