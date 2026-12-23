import { Box, Button, Chip, Container, Pagination, Typography } from '@mui/material';
import SearchOff from '@mui/icons-material/SearchOff';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { productService } from '../../api/services/productService';
import { useAsync } from '../../hooks/useAsync';
import FilterSidebar from '../../components/product/FilterSidebar';
import SubCategoryChips from '../../components/product/SubCategoryChips';
import SortSelect from '../../components/product/SortSelect';
import { emptyFilters, toCatalogQuery, type ProductFilters, type SortKey } from '../../utils/productFilters';
import ProductGrid from '../../components/product/ProductGrid';
import PageLoader from '../../components/common/PageLoader';
import PageTitle from '../../components/common/PageTitle';
import EmptyState from '../../components/common/EmptyState';
import type { Category } from '../../types';

const PAGE_SIZE = 24;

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

  const page = Math.max(1, Number(params.get('page')) || 1);
  const [otherFilters, setOtherFilters] = useState<ProductFilters>(emptyFilters);
  const [sort, setSort] = useState<SortKey>('recommended');
  // Kategori / alt kategori / sayfa URL'de tutulur (üst menü linkleriyle senkron, paylaşılabilir, geri tuşu çalışır)
  const filters = useMemo(() => ({ ...otherFilters, category: categoryParam, subCategory: subParam }), [otherFilters, categoryParam, subParam]);

  // filtreleme, sıralama ve sayfalama sunucuda
  const query = { ...toCatalogQuery(filters, sort, search), page, pageSize: PAGE_SIZE };
  const { data: result, loading } = useAsync(() => productService.getPage(query), [JSON.stringify(query)]);
  const { data: facets } = useAsync(
    () => productService.getFacets({ category: query.category, subCategory: query.subCategory, search: query.search }),
    [query.category, query.subCategory, query.search],
  );
  const items = result?.items ?? [];
  const total = result?.total ?? 0;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

  // filtre / sıralama değişince ilk sayfaya dönülür
  const changeFilters = (f: ProductFilters) => {
    setOtherFilters(f);
    const next = new URLSearchParams(params);
    if (f.category) next.set('category', f.category);
    else next.delete('category');
    if (f.category && f.subCategory) next.set('sub', f.subCategory);
    else next.delete('sub');
    next.delete('page');
    setParams(next, { replace: true });
  };
  const changeSort = (s: SortKey) => {
    setSort(s);
    const next = new URLSearchParams(params);
    next.delete('page');
    setParams(next, { replace: true });
  };
  const goToPage = (p: number) => {
    const next = new URLSearchParams(params);
    if (p > 1) next.set('page', String(p));
    else next.delete('page');
    setParams(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const firstPageHref = (() => {
    const next = new URLSearchParams(params);
    next.delete('page');
    return `/products${next.size ? `?${next}` : ''}`;
  })();

  const chips = activeLabels(filters);

  return (
    <Container maxWidth="lg" sx={{ py: 8 }}>
      <PageTitle
        breadcrumbs={[{ label: 'Ana Sayfa', to: '/' }, { label: 'Ürün Kataloğu' }]}
        title={search ? `"${search}" için sonuçlar` : (filters.subCategory ?? filters.category ?? 'Tüm Ürünler')}
        meta={result ? `${total} ürün` : undefined}
        action={<SortSelect value={sort} onChange={changeSort} options={['recommended', 'priceAsc', 'priceDesc', 'mostReviewed']} />}
      />

      {filters.category && (
        <SubCategoryChips
          category={filters.category}
          value={filters.subCategory}
          counts={facets?.subCategories ?? []}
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
        <FilterSidebar facets={facets} value={filters} onChange={changeFilters} />
        {loading && !result ? (
          <PageLoader />
        ) : items.length === 0 ? (
          <EmptyState
            icon={<SearchOff />}
            title="Ürün bulunamadı"
            description={page > 1 ? 'Bu sayfada ürün yok.' : 'Filtreleri değiştirerek tekrar deneyebilirsiniz.'}
            actionLabel={page > 1 ? 'İlk sayfaya dön' : undefined}
            actionTo={page > 1 ? firstPageHref : undefined}
          />
        ) : (
          // yeni sayfa yüklenirken eski sonuçlar soluk kalır (boş ekran yerine)
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 6, opacity: loading ? 0.5 : 1, transition: 'opacity .2s' }} aria-busy={loading}>
            <ProductGrid products={items} />
            {pageCount > 1 && (
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                <Pagination count={pageCount} page={Math.min(page, pageCount)} onChange={(_, p) => goToPage(p)} color="primary" shape="rounded" />
                <Typography variant="caption" color="text.secondary" className="tabular-nums">
                  {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)} / {total} ürün
                </Typography>
              </Box>
            )}
          </Box>
        )}
      </Box>
    </Container>
  );
}
