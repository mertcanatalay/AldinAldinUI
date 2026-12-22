import { Box, Chip } from '@mui/material';
import type { Category, Product } from '../../types';
import { useAsync } from '../../hooks/useAsync';
import { categoryService } from '../../api/services/categoryService';
import { colors } from '../../theme/tokens';

interface Props {
  category: Category;
  value: string | null;
  /** Sayımlar için: kategori dışındaki filtreler uygulanmadan önceki ürünler */
  products: Product[];
  onChange: (subCategory: string | null) => void;
}

/** Seçili ana kategorinin alt kategorileri: ürün listesinin üstünde yatay kayan chip satırı */
export default function SubCategoryChips({ category, value, products, onChange }: Props) {
  const { data: tree = [] } = useAsync(() => categoryService.getTree(), []);
  const inCategory = products.filter((p) => p.category === category);
  // yalnızca ürünü olan alt kategoriler (seçili olan her zaman görünür)
  const subs = (tree.find((c) => c.name === category)?.children ?? [])
    .map((s) => ({ ...s, count: inCategory.filter((p) => p.subCategory === s.name).length }))
    .filter((s) => s.count > 0 || s.name === value);

  if (subs.length === 0) return null;

  const chip = (key: string, label: string, count: number, active: boolean, onClick: () => void) => (
    <Chip
      key={key}
      clickable
      onClick={onClick}
      aria-pressed={active}
      label={
        <>
          {label}
          <Box component="span" className="tabular-nums" sx={{ ml: 1.5, opacity: 0.65 }}>{count}</Box>
        </>
      }
      sx={{
        flexShrink: 0,
        height: 38,
        px: 1,
        borderRadius: 999,
        fontFamily: 'Manrope',
        fontWeight: 600,
        fontSize: 14,
        border: `1px solid ${active ? colors.primary : colors.outlineVariant}`,
        bgcolor: active ? colors.primary : colors.surfaceContainerLowest,
        color: active ? colors.onPrimary : colors.onSurface,
        '&:hover': { bgcolor: active ? colors.primary : colors.surfaceContainerLow },
        '&.MuiChip-clickable:hover': { bgcolor: active ? colors.primary : colors.surfaceContainerLow },
      }}
    />
  );

  return (
    <Box
      role="group"
      aria-label={`${category} alt kategorileri`}
      sx={{
        display: 'flex',
        gap: 2,
        overflowX: 'auto',
        pb: 1,
        mb: 6,
        scrollbarWidth: 'none',
        '&::-webkit-scrollbar': { display: 'none' },
        // kenarda yumuşak geçiş: kaydırılabildiği belli olsun
        maskImage: 'linear-gradient(to right, black calc(100% - 32px), transparent)',
      }}
    >
      {chip('all', 'Tümü', inCategory.length, !value, () => onChange(null))}
      {subs.map((s) => chip(s.id, s.name, s.count, value === s.name, () => onChange(value === s.name ? null : s.name)))}
    </Box>
  );
}
