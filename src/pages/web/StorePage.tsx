import { Avatar, Box, Container, Paper, Typography } from '@mui/material';
import Star from '@mui/icons-material/Star';
import StorefrontOutlined from '@mui/icons-material/StorefrontOutlined';
import { useState } from 'react';
import { useParams } from 'react-router';
import { storeService } from '../../api/services/storeService';
import { useAsync } from '../../hooks/useAsync';
import PageTitle from '../../components/common/PageTitle';
import PageLoader from '../../components/common/PageLoader';
import EmptyState from '../../components/common/EmptyState';
import ProductGrid from '../../components/product/ProductGrid';
import SortSelect from '../../components/product/SortSelect';
import { sortProducts, type SortKey } from '../../utils/productFilters';
import { initials, formatDate } from '../../utils/format';
import { colors } from '../../theme/tokens';

export default function StorePage() {
  const { id = '' } = useParams();
  const { data: store, loading } = useAsync(() => storeService.getById(id), [id]);
  const { data: products = [], loading: loadingProducts } = useAsync(() => storeService.getProducts(id), [id]);
  const [sort, setSort] = useState<SortKey>('recommended');

  if (loading) return <PageLoader />;
  if (!store) {
    return (
      <Container maxWidth="sm" sx={{ py: 16 }}>
        <EmptyState icon={<StorefrontOutlined />} title="Mağaza bulunamadı" actionLabel="Ürünlere Dön" actionTo="/products" />
      </Container>
    );
  }

  const stats = [
    { label: 'Mağaza Puanı', value: <><Star sx={{ fontSize: 18, color: colors.secondaryContainer, verticalAlign: 'text-bottom' }} /> {store.rating}</> },
    { label: 'Değerlendirme', value: store.reviewCount.toLocaleString('tr-TR') },
    { label: 'Ürün', value: store.productCount },
    { label: 'Yanıt Süresi', value: store.responseTime },
  ];

  return (
    <Container maxWidth="lg" sx={{ py: 10 }}>
      <PageTitle breadcrumbs={[{ label: 'Ana Sayfa', to: '/' }, { label: 'Mağazalar' }, { label: store.name }]} />
      <Paper variant="outlined" sx={{ p: { xs: 6, md: 8 }, mb: 8, display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
        <Avatar src={store.logoUrl} alt={store.name} sx={{ width: 80, height: 80, bgcolor: colors.primary, fontFamily: 'Manrope', fontWeight: 800, fontSize: 28 }}>{initials(store.name)}</Avatar>
        <Box sx={{ flex: 1, minWidth: 240 }}>
          <Typography variant="h2" component="h1">{store.name}</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            {store.city} · {formatDate(store.joinedAt)}'dan beri satıcı
          </Typography>
          <Typography variant="body1" sx={{ mt: 3, maxWidth: 640 }}>{store.description}</Typography>
        </Box>
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, auto)', gap: 5, columnGap: 8 }}>
          {stats.map((s) => (
            <Box key={s.label}>
              <Typography variant="caption" color="text.secondary">{s.label}</Typography>
              <Typography variant="h5" component="p" className="tabular-nums">{s.value}</Typography>
            </Box>
          ))}
        </Box>
      </Paper>

      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 5, gap: 4 }}>
        <Typography variant="h4" component="h2">Mağazanın Ürünleri <Typography component="span" color="text.secondary">({products.length})</Typography></Typography>
        <SortSelect value={sort} onChange={setSort} />
      </Box>
      {loadingProducts ? <PageLoader /> : <ProductGrid products={sortProducts(products, sort)} />}
    </Container>
  );
}
