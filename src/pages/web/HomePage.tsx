import { Box, Container, Typography } from '@mui/material';
import { useMemo, useState } from 'react';
import HomeHero from '../../components/home/HomeHero';
import { productService } from '../../api/services/productService';
import { useAsync } from '../../hooks/useAsync';
import FilterSidebar from '../../components/product/FilterSidebar';
import SortSelect from '../../components/product/SortSelect';
import { applyFilters, emptyFilters, sortProducts, type SortKey } from '../../utils/productFilters';
import ProductGrid from '../../components/product/ProductGrid';
import PageLoader from '../../components/common/PageLoader';

export default function HomePage() {
  const { data: products = [], loading } = useAsync(() => productService.getAll());
  const [filters, setFilters] = useState(emptyFilters);
  const [sort, setSort] = useState<SortKey>('recommended');

  const visible = useMemo(() => sortProducts(applyFilters(products, filters), sort), [products, filters, sort]);

  return (
    <Container maxWidth="lg" sx={{ py: 8, display: 'flex', flexDirection: 'column', gap: 8 }}>
      <HomeHero products={products} />

      {/* Öne çıkan ürünler */}
      <Box component="section" id="catalog" sx={{ scrollMarginTop: 100 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 4, mb: 6 }}>
          <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 3 }}>
            <Typography variant="h3" component="h2">
              Öne Çıkan Ürünler
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {visible.length} ürün
            </Typography>
          </Box>
          <SortSelect value={sort} onChange={setSort} />
        </Box>

        <Box sx={{ display: 'grid', gap: 6, gridTemplateColumns: { xs: '1fr', md: '260px 1fr' }, alignItems: 'start' }}>
          <FilterSidebar compact products={products} value={filters} onChange={setFilters} />
          {loading ? <PageLoader /> : <ProductGrid products={visible} actionLabel="Ekle" />}
        </Box>
      </Box>
    </Container>
  );
}
