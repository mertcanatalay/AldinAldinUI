import { Box, Button, Chip, Container, Typography } from '@mui/material';
import SearchOff from '@mui/icons-material/SearchOff';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { productService } from '../../api/services/productService';
import { useAsync } from '../../hooks/useAsync';
import FilterSidebar from '../../components/product/FilterSidebar';
import SubCategoryChips from '../../components/product/SubCategoryChips';
import SortSelect from '../../components/product/SortSelect';
import { applyFilters, emptyFilters, sortProducts, type ProductFilters, type SortKey } from '../../utils/productFilters';
import ProductGrid from '../../components/product/ProductGrid';
import PageLoader from '../../components/common/PageLoader';
import PageTitle from '../../components/common/PageTitle';
import EmptyState from '../../components/common/EmptyState';
import type { Category } from '../../types';

const activeLabels = (f: ProductFilters) => {
  const list: { label: string; clear: Partial<ProductFilters> }[] = [];
  if (f.category) list.push({ label: f.category, clear: { category: null, subCategory: null } });
  if (f.minPrice || f.maxPrice) list.push({ label: `${f.minPrice || 0} – ${f.maxPrice || '∞'} ₺`, clear: { minPrice: '', maxPrice: '' } });
  f.brands.forEach((b) => list.push({ label: b, clear: { brands: f.brands.filter((x) => x !== b) } }));
  if (f.minRating) list.push({ label: `${f.minRating}+ puan`, clear: { minRating: null } });
  if (f.freeShipping) list.push({ label: 'Ücretsiz Kargo', clear: { freeShipping: false } });
  if (f.inStock) list.push({ label: 'Stokta Var', clear: { inStock: false } });
  if (f.shipsToday) list.push({ label: 'Bugün Kargoda', clear: { shipsToday: false } });
  return list;
};

export default function CatalogPage() {
  const [params, setParams] = useSearchParams();
  const search = params.get('q') ?? '';
  const categoryParam = params.get('category') as Category | null;
  const subParam = categoryParam ? params.get('sub') : null;

  const { data: products = [], loading } = useAsync(() => productService.getAll({ search }), [search]);
  const [otherFilters, setOtherFilters] = useState<ProductFilters>(emptyFilters);
  const [sort, setSort] = useState<SortKey>('recommended');
  // Kategori / alt kategori URL'de tutulur (üst menü linkleriyle senkron kalır)
  const filters = useMemo(() => ({ ...otherFilters, category: categoryParam, subCategory: subParam }), [otherFilters, categoryParam, subParam]);

  const changeFilters = (f: ProductFilters) => {
    setOtherFilters(f);
    const next = new URLSearchParams(params);
    if (f.category) next.set('category', f.category);
    else next.delete('category');
    if (f.category && f.subCategory) next.set('sub', f.subCategory);
    else next.delete('sub');
    setParams(next, { replace: true });
  };

  const visible = useMemo(() => sortProducts(applyFilters(products, filters), sort), [products, filters, sort]);
  const chips = activeLabels(filters);

  return (
    <Container maxWidth="lg" sx={{ py: 8 }}>
      <PageTitle
        breadcrumbs={[{ label: 'Ana Sayfa', to: '/' }, { label: 'Ürün Kataloğu' }]}
        title={search ? `"${search}" için sonuçlar` : (filters.subCategory ?? filters.category ?? 'Tüm Ürünler')}
        meta={`${visible.length} ürün`}
        action={<SortSelect value={sort} onChange={setSort} options={['recommended', 'priceAsc', 'priceDesc', 'mostReviewed']} />}
      />

      {filters.category && (
        <SubCategoryChips
          category={filters.category}
          value={filters.subCategory}
          products={products}
          onChange={(subCategory) => changeFilters({ ...filters, subCategory })}
        />
      )}

      {chips.length > 0 && (
        <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 2, mb: 6 }}>
          <Typography variant="subtitle2" color="text.secondary">
            Aktif filtreler:
          </Typography>
          {chips.map((c) => (
            <Chip key={c.label} label={c.label} size="small" color="primary" onDelete={() => changeFilters({ ...filters, ...c.clear })} />
          ))}
          <Button size="small" onClick={() => changeFilters(emptyFilters)} sx={{ minHeight: 28 }}>
            Tümünü Temizle
          </Button>
        </Box>
      )}

      <Box sx={{ display: 'grid', gap: 6, gridTemplateColumns: { xs: '1fr', md: '280px 1fr' }, alignItems: 'start' }}>
        <FilterSidebar products={products} value={filters} onChange={changeFilters} />
        {loading ? (
          <PageLoader />
        ) : visible.length === 0 ? (
          <EmptyState icon={<SearchOff />} title="Ürün bulunamadı" description="Filtreleri değiştirerek tekrar deneyebilirsiniz." />
        ) : (
          <ProductGrid products={visible} />
        )}
      </Box>
    </Container>
  );
}
