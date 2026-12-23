import { Box, Button, Container, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import HomeHero from '../../components/home/HomeHero';
import { productService } from '../../api/services/productService';
import { useAsync } from '../../hooks/useAsync';
import FilterSidebar from '../../components/product/FilterSidebar';
import SortSelect from '../../components/product/SortSelect';
import { emptyFilters, toCatalogQuery, type SortKey } from '../../utils/productFilters';
import ProductGrid from '../../components/product/ProductGrid';
import PageLoader from '../../components/common/PageLoader';
import type { Product } from '../../types';

const PAGE_SIZE = 12;

interface Loaded {
  /** hangi filtre/sıralama için yüklendi: değişince liste baştan başlar */
  key: string;
  items: Product[];
  total: number;
  page: number;
}

export default function HomePage() {
  const [filters, setFilters] = useState(emptyFilters);
  const [sort, setSort] = useState<SortKey>('recommended');
  const [page, setPage] = useState(1);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [error, setError] = useState(false);

  const query = toCatalogQuery(filters, sort);
  const key = JSON.stringify(query);
  const { data: facets } = useAsync(() => productService.getFacets({}), []);

  // "Daha fazla göster": sonraki sayfa mevcut listenin sonuna eklenir; filtre değişince 1. sayfadan başlar
  useEffect(() => {
    let active = true;
    productService
      .getPage({ ...query, page, pageSize: PAGE_SIZE })
      .then((res) => {
        if (!active) return;
        setError(false);
        setLoaded((prev) => ({
          key,
          items: page > 1 && prev?.key === key ? [...prev.items, ...res.items.filter((p) => !prev.items.some((x) => x.id === p.id))] : res.items,
          total: res.total,
          page,
        }));
      })
      .catch(() => active && setError(true));   // mesajı axios interceptor'ı gösterir
    return () => {
      active = false;
    };
    // query, key'den türetilir
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, page]);

  const current = loaded?.key === key ? loaded : null;
  const loadingMore = !!current && current.page < page;
  const changeFilters = (f: typeof filters) => {
    setFilters(f);
    setPage(1);
  };
  const changeSort = (s: SortKey) => {
    setSort(s);
    setPage(1);
  };

  return (
    <Container maxWidth="lg" sx={{ py: 8, display: 'flex', flexDirection: 'column', gap: 8 }}>
      <HomeHero />

      {/* Öne çıkan ürünler */}
      <Box component="section" id="catalog" sx={{ scrollMarginTop: 100 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 4, mb: 6 }}>
          <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 3 }}>
            <Typography variant="h3" component="h2">
              Öne Çıkan Ürünler
            </Typography>
            {current && (
              <Typography variant="body2" color="text.secondary">
                {current.total} ürün
              </Typography>
            )}
          </Box>
          <SortSelect value={sort} onChange={changeSort} />
        </Box>

        <Box sx={{ display: 'grid', gap: 6, gridTemplateColumns: { xs: '1fr', md: '260px 1fr' }, alignItems: 'start' }}>
          <FilterSidebar compact facets={facets} value={filters} onChange={changeFilters} />
          {!current ? (
            error ? (
              <Typography color="text.secondary">Ürünler yüklenemedi.</Typography>
            ) : (
              <PageLoader />
            )
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {current.items.length === 0 ? (
                <Typography color="text.secondary">Bu filtrelere uyan ürün yok.</Typography>
              ) : (
                <ProductGrid products={current.items} actionLabel="Ekle" />
              )}
              {current.items.length < current.total && (
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                  <Button variant="outlined" size="large" disabled={loadingMore} onClick={() => setPage(current.page + 1)} sx={{ minWidth: 240 }}>
                    {loadingMore ? 'Yükleniyor…' : 'Daha Fazla Göster'}
                  </Button>
                  <Typography variant="caption" color="text.secondary" className="tabular-nums">
                    {current.items.length} / {current.total} ürün gösteriliyor
                  </Typography>
                </Box>
              )}
            </Box>
          )}
        </Box>
      </Box>
    </Container>
  );
}
