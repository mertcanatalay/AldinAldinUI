import { Box, Button, Checkbox, Divider, FormControlLabel, Paper, TextField, Typography } from '@mui/material';
import Star from '@mui/icons-material/Star';
import type { CatalogFacets, Category } from '../../types';
import { emptyFilters, type ProductFilters } from '../../utils/productFilters';
import { CATEGORIES } from '../../utils/constants';
import { colors, radius } from '../../theme/tokens';

const PRICE_PRESETS = [
  { label: '0 – 1.500 ₺', min: '', max: '1500' },
  { label: '1.500 – 3.000 ₺', min: '1500', max: '3000' },
  { label: '3.000 ₺+', min: '3000', max: '' },
];

interface Props {
  /** Seçenekler ve sayılar sunucudan (GET /products/facets); yüklenirken boş */
  facets?: CatalogFacets;
  value: ProductFilters;
  onChange: (value: ProductFilters) => void;
  /** Ana sayfadaki sade sürüm: marka/puan gizli */
  compact?: boolean;
}

const Heading = ({ children }: { children: string }) => (
  <Typography variant="h6" component="h2" sx={{ mb: 3 }}>
    {children}
  </Typography>
);

export default function FilterSidebar({ facets, value, onChange, compact }: Props) {
  const set = (patch: Partial<ProductFilters>) => onChange({ ...value, ...patch });
  // seçili marka bu kapsamda ürünü kalmasa da listede kalır (kaldırılabilsin)
  const brands = [
    ...(facets?.brands ?? []),
    ...value.brands.filter((b) => !facets?.brands.some((x) => x.name === b)).map((name) => ({ name, count: 0 })),
  ];
  const categoryCounts = facets?.categories ?? [];
  const countOf = (c: Category | null) =>
    c ? (categoryCounts.find((x) => x.name === c)?.count ?? 0) : categoryCounts.reduce((sum, x) => sum + x.count, 0);

  return (
    <Paper variant="outlined" sx={{ p: 5, position: { md: 'sticky' }, top: { md: 104 }, display: 'flex', flexDirection: 'column', gap: 5 }}>
      <Box>
        <Heading>Kategoriler</Heading>
        <Box sx={{ display: 'grid', gap: 1 }}>
          {[null, ...CATEGORIES].map((c) => {
            const active = value.category === c;
            return (
              <Box
                key={c ?? 'all'}
                component="button"
                type="button"
                onClick={() => set({ category: c, subCategory: null })}
                sx={{
                  all: 'unset',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  px: 3,
                  py: 2.5,
                  borderRadius: `${radius.md}px`,
                  fontFamily: 'Manrope',
                  fontWeight: 600,
                  fontSize: 14,
                  bgcolor: active ? colors.primary : 'transparent',
                  color: active ? colors.onPrimary : colors.onSurface,
                  '&:hover': { bgcolor: active ? colors.primary : colors.surfaceContainerLow },
                }}
              >
                <span>{c ?? 'Tümü'}</span>
                <span className="tabular-nums" style={{ opacity: 0.7 }}>
                  {countOf(c)}
                </span>
              </Box>
            );
          })}
        </Box>
      </Box>

      <Divider />

      <Box>
        <Heading>Fiyat Aralığı</Heading>
        {!compact && (
          <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
            <TextField size="small" type="number" placeholder="En az (₺)" value={value.minPrice} onChange={(e) => set({ minPrice: e.target.value })} />
            <TextField size="small" type="number" placeholder="En çok (₺)" value={value.maxPrice} onChange={(e) => set({ maxPrice: e.target.value })} />
          </Box>
        )}
        <Box sx={{ display: 'flex', flexDirection: compact ? 'column' : 'row', flexWrap: 'wrap', gap: compact ? 0 : 2 }}>
          {PRICE_PRESETS.map((p) => {
            const active = value.minPrice === p.min && value.maxPrice === p.max;
            return compact ? (
              <FormControlLabel
                key={p.label}
                label={<Typography variant="body2">{p.label}</Typography>}
                control={
                  <Checkbox size="small" checked={active} onChange={() => set(active ? { minPrice: '', maxPrice: '' } : { minPrice: p.min, maxPrice: p.max })} />
                }
              />
            ) : (
              <Button
                key={p.label}
                size="small"
                variant={active ? 'contained' : 'outlined'}
                color={active ? 'primary' : 'inherit'}
                onClick={() => set(active ? { minPrice: '', maxPrice: '' } : { minPrice: p.min, maxPrice: p.max })}
                sx={{ minHeight: 32, fontSize: 12, px: 3 }}
              >
                {p.label}
              </Button>
            );
          })}
        </Box>
      </Box>

      {!compact && (
        <>
          <Divider />
          <Box>
            <Heading>Marka</Heading>
            {brands.length === 0 && (
              <Typography variant="body2" color="text.secondary">Marka bulunamadı</Typography>
            )}
            {brands.map(({ name: b, count }) => (
              <FormControlLabel
                key={b}
                sx={{ display: 'flex' }}
                label={
                  <Typography variant="body2">
                    {b}{' '}
                    <Box component="span" className="tabular-nums" sx={{ color: 'text.secondary' }}>({count})</Box>
                  </Typography>
                }
                control={
                  <Checkbox
                    size="small"
                    checked={value.brands.includes(b)}
                    onChange={(e) => set({ brands: e.target.checked ? [...value.brands, b] : value.brands.filter((x) => x !== b) })}
                  />
                }
              />
            ))}
          </Box>
          <Divider />
          <Box>
            <Heading>Değerlendirme</Heading>
            {[4.8, 4.5].map((r) => (
              <FormControlLabel
                key={r}
                sx={{ display: 'flex' }}
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Star sx={{ fontSize: 16, color: colors.secondaryContainer }} />
                    <Typography variant="body2">{r} ve üzeri</Typography>
                  </Box>
                }
                control={<Checkbox size="small" checked={value.minRating === r} onChange={(e) => set({ minRating: e.target.checked ? r : null })} />}
              />
            ))}
          </Box>
        </>
      )}

      <Divider />

      <Box>
        <Heading>{compact ? 'Teslimat' : 'Teslimat ve Stok'}</Heading>
        <FormControlLabel
          sx={{ display: 'flex' }}
          label={<Typography variant="body2">Ücretsiz Kargo</Typography>}
          control={<Checkbox size="small" checked={value.freeShipping} onChange={(e) => set({ freeShipping: e.target.checked })} />}
        />
        {!compact && (
          <FormControlLabel
            sx={{ display: 'flex' }}
            label={<Typography variant="body2">Sadece Stokta Olanlar</Typography>}
            control={<Checkbox size="small" checked={value.inStock} onChange={(e) => set({ inStock: e.target.checked })} />}
          />
        )}
        <FormControlLabel
          sx={{ display: 'flex' }}
          label={<Typography variant="body2">Bugün Kargoda</Typography>}
          control={<Checkbox size="small" checked={value.shipsToday} onChange={(e) => set({ shipsToday: e.target.checked })} />}
        />
      </Box>

      {!compact && (
        <Button variant="outlined" color="inherit" onClick={() => onChange(emptyFilters)}>
          Filtreleri Temizle
        </Button>
      )}
    </Paper>
  );
}
