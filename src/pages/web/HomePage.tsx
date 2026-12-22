import { Box, Button, Chip, Container, Typography } from '@mui/material';
import ArrowForward from '@mui/icons-material/ArrowForward';
import Verified from '@mui/icons-material/Verified';
import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { productService } from '../../api/services/productService';
import { useAsync } from '../../hooks/useAsync';
import FilterSidebar from '../../components/product/FilterSidebar';
import SortSelect from '../../components/product/SortSelect';
import { applyFilters, emptyFilters, sortProducts, type SortKey } from '../../utils/productFilters';
import ProductGrid from '../../components/product/ProductGrid';
import PageLoader from '../../components/common/PageLoader';
import { formatPrice } from '../../utils/format';
import { colors, radius } from '../../theme/tokens';

export default function HomePage() {
  const { data: products = [], loading } = useAsync(() => productService.getAll());
  const [filters, setFilters] = useState(emptyFilters);
  const [sort, setSort] = useState<SortKey>('recommended');

  const visible = useMemo(() => sortProducts(applyFilters(products, filters), sort), [products, filters, sort]);
  const heroProducts = products.slice(0, 2);

  return (
    <Container maxWidth="lg" sx={{ py: 8, display: 'flex', flexDirection: 'column', gap: 8 }}>
      {/* Hero */}
      <Box
        component="section"
        sx={{
          borderRadius: `${radius.xl}px`,
          bgcolor: colors.primary,
          color: colors.onPrimary,
          p: { xs: 6, lg: 10 },
          display: 'grid',
          gap: 6,
          alignItems: 'center',
          gridTemplateColumns: { xs: '1fr', lg: '7fr 5fr' },
        }}
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'flex-start' }}>
          <Chip
            icon={<Verified sx={{ fontSize: 16, color: `${colors.secondaryContainer} !important` }} />}
            label="Yeni Sezon Seçkisi"
            sx={{ bgcolor: colors.primaryContainer, color: colors.onPrimaryContainer }}
          />
          <Typography variant="h1">Günlük yaşam için seçkin tasarımlar</Typography>
          <Typography variant="body1" sx={{ opacity: 0.8, maxWidth: '60ch' }}>
            Elektronikten ev yaşamına özenle seçilmiş ürünler; ₺500 üzeri ücretsiz kargo ve aynı gün teslimat avantajıyla.
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 4, pt: 1 }}>
            <Button
              href="#catalog"
              size="large"
              endIcon={<ArrowForward />}
              sx={{ bgcolor: colors.secondaryContainer, color: colors.onSecondaryContainer, '&:hover': { bgcolor: '#F28A22' } }}
            >
              Ürünleri Keşfet
            </Button>
            <Button
              component={Link}
              to="/products"
              size="large"
              variant="outlined"
              sx={{ color: colors.onPrimary, borderColor: colors.onPrimaryContainer, bgcolor: 'transparent' }}
            >
              Tüm Kategoriler
            </Button>
          </Box>
        </Box>
        <Box sx={{ display: { xs: 'none', sm: 'grid' }, gridTemplateColumns: '1fr 1fr', gap: 4 }}>
          {heroProducts.map((p, i) => (
            <Box
              key={p.id}
              component={Link}
              to={`/product/${p.id}`}
              sx={{
                borderRadius: `${radius.lg}px`,
                overflow: 'hidden',
                bgcolor: colors.primaryContainer,
                mt: i === 1 ? 8 : 0,
              }}
            >
              <Box component="img" src={p.image} alt={p.name} sx={{ width: '100%', aspectRatio: '4 / 5', objectFit: 'cover' }} />
              <Box sx={{ p: 3, display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="subtitle1">{p.name.split(' ').slice(0, 2).join(' ')}</Typography>
                <Typography variant="subtitle1" className="tabular-nums" sx={{ color: colors.secondaryContainer }}>
                  {formatPrice(p.price)}
                </Typography>
              </Box>
            </Box>
          ))}
        </Box>
      </Box>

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
