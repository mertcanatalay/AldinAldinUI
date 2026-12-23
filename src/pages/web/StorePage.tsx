import { Avatar, Box, Chip, Container, Paper, Typography } from '@mui/material';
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
import ListPagination from '../../components/common/ListPagination';
import type { SortKey } from '../../utils/productFilters';
import { initials, formatDate } from '../../utils/format';
import { colors } from '../../theme/tokens';

const PAGE_SIZE = 24;

export default function StorePage() {
  const { id = '' } = useParams();
  const { data: store, loading } = useAsync(() => storeService.getById(id), [id]);
  const [sort, setSort] = useState<SortKey>('recommended');
  const [category, setCategory] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  // sıralama, kategori ve sayfalama sunucuda
  const { data: result, loading: loadingProducts } = useAsync(
    () => storeService.getProducts(id, { category, sort, page, pageSize: PAGE_SIZE }),
    [id, category, sort, page],
  );
  const products = result?.items ?? [];
  const categories = Object.entries(result?.counts ?? {}).filter(([c]) => c !== 'Tümü');
  const changeSort = (s: SortKey) => {
    setSort(s);
    setPage(1);
  };
  const changeCategory = (c: string | null) => {
    setCategory(c);
    setPage(1);
  };
  const goToPage = (p: number) => {
    setPage(p);
    document.getElementById('store-products')?.scrollIntoView({ behavior: 'smooth' });
  };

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

      <Box id="store-products" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 5, gap: 4, scrollMarginTop: 100 }}>
        <Typography variant="h4" component="h2">
          Mağazanın Ürünleri <Typography component="span" color="text.secondary">({result?.counts?.['Tümü'] ?? 0})</Typography>
        </Typography>
        <SortSelect value={sort} onChange={changeSort} options={['recommended', 'priceAsc', 'priceDesc', 'mostReviewed']} />
      </Box>
      {/* birden çok kategoride ürünü olan mağazada kategori filtresi */}
      {categories.length > 1 && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 5 }}>
          {[['Tümü', result?.counts?.['Tümü'] ?? 0] as const, ...categories].map(([c, n]) => {
            const value = c === 'Tümü' ? null : c;
            return (
              <Chip
                key={c}
                clickable
                label={`${c} (${n})`}
                color={category === value ? 'primary' : 'default'}
                variant={category === value ? 'filled' : 'outlined'}
                onClick={() => changeCategory(value)}
              />
            );
          })}
        </Box>
      )}
      {loadingProducts && !result ? (
        <PageLoader />
      ) : products.length === 0 ? (
        <EmptyState icon={<StorefrontOutlined />} title="Bu mağazada henüz ürün yok" />
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 6, opacity: loadingProducts ? 0.5 : 1, transition: 'opacity .2s' }}>
          <ProductGrid products={products} />
          <ListPagination page={page} pageSize={PAGE_SIZE} total={result?.total ?? 0} onChange={goToPage} unit="ürün" />
        </Box>
      )}
    </Container>
  );
}
