import { Box, Button, Chip, Container, IconButton, Paper, Typography } from '@mui/material';
import Star from '@mui/icons-material/Star';
import ShoppingBagOutlined from '@mui/icons-material/ShoppingBagOutlined';
import Favorite from '@mui/icons-material/Favorite';
import FavoriteBorder from '@mui/icons-material/FavoriteBorder';
import LocalShippingOutlined from '@mui/icons-material/LocalShippingOutlined';
import BoltOutlined from '@mui/icons-material/BoltOutlined';
import VerifiedUserOutlined from '@mui/icons-material/VerifiedUserOutlined';
import Inventory2Outlined from '@mui/icons-material/Inventory2Outlined';
import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { productService } from '../../api/services/productService';
import { useAsync } from '../../hooks/useAsync';
import { useShop } from '../../context/ShopContext';
import PageLoader from '../../components/common/PageLoader';
import PageTitle from '../../components/common/PageTitle';
import QuantityStepper from '../../components/common/QuantityStepper';
import EmptyState from '../../components/common/EmptyState';
import SectionCard from '../../components/common/SectionCard';
import ListPagination from '../../components/common/ListPagination';
import { formatDate, formatPrice, warrantyLabel } from '../../utils/format';
import { withOffer } from '../../utils/offers';
import { colors, radius } from '../../theme/tokens';

const REVIEW_PAGE_SIZE = 5;

export default function ProductDetailPage() {
  const { id = '' } = useParams();
  const { data: product, loading } = useAsync(() => productService.getById(id), [id]);
  // yorumlar sayfalı: yıldız filtresi + sayfa sunucuda
  const [reviewRating, setReviewRating] = useState<number | null>(null);
  const [reviewPage, setReviewPage] = useState(1);
  const { data: reviewResult, loading: reviewsLoading } = useAsync(
    () => productService.getReviews(id, { rating: reviewRating, page: reviewPage, pageSize: REVIEW_PAGE_SIZE }),
    [id, reviewRating, reviewPage],
  );
  const reviews = reviewResult?.items ?? [];
  const reviewCounts = reviewResult?.counts ?? {};
  const { addToCart, isFavorite, toggleFavorite } = useShop();

  const [quantity, setQuantity] = useState(1);
  const [color, setColor] = useState<string | undefined>();
  const [activeImage, setActiveImage] = useState(0);
  // seçili satıcı teklifi (varsayılan: öne çıkan teklif)
  const [listingId, setListingId] = useState<string | undefined>();

  if (loading) return <PageLoader />;
  if (!product)
    return <EmptyState icon={<Inventory2Outlined />} title="Ürün bulunamadı" actionLabel="Ürünlere Dön" actionTo="/products" />;

  const selectedColor = color ?? product.colors?.[0]?.name;
  const offers = product.offers ?? [];
  const selectedOffer = offers.find((o) => o.listingId === (listingId ?? product.listingId));
  // fiyat / stok / satıcı seçili tekliften
  const view = selectedOffer ? withOffer(product, selectedOffer) : product;
  // rozetler seçili satıcı teklifinden (kargo) ve üründen (garanti) gelir; doğru olmayan gösterilmez
  const badges = [
              { icon: <LocalShippingOutlined />, label: 'Ücretsiz Kargo', show: view.freeShipping },
              { icon: <BoltOutlined />, label: '24 Saatte Kargoda', show: view.shipsToday },
              { icon: <VerifiedUserOutlined />, label: `${warrantyLabel(product.warrantyMonths ?? 0)} Garanti`, show: !!product.warrantyMonths },
            ].filter((x) => x.show);
  const discount = view.oldPrice ? Math.round((1 - view.price / view.oldPrice) * 100) : 0;
  const gallery = product.images?.length ? product.images : [product.image];
  const fav = isFavorite(product.id);

  return (
    <Container maxWidth="lg" sx={{ py: 8 }}>
      <PageTitle
        breadcrumbs={[
          { label: 'Ana Sayfa', to: '/' },
          { label: product.category, to: `/products?category=${encodeURIComponent(product.category)}` },
          { label: product.name },
        ]}
      />

      <Box component="section" sx={{ display: 'grid', gap: 8, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
        {/* Galeri */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Paper variant="outlined" sx={{ overflow: 'hidden', bgcolor: colors.surfaceContainerLow }}>
            <Box component="img" src={gallery[activeImage]} alt={product.name} sx={{ width: '100%', aspectRatio: '1 / 1', objectFit: 'cover' }} />
          </Paper>
          {/* tek görselde küçük resim şeridi gösterilmez */}
          <Box sx={{ display: gallery.length > 1 ? 'grid' : 'none', gridTemplateColumns: 'repeat(4, 1fr)', gap: 3 }}>
            {gallery.map((src, i) => (
              <Box
                key={i}
                component="button"
                type="button"
                onClick={() => setActiveImage(i)}
                aria-label={`Görünüm ${i + 1}`}
                sx={{
                  p: 0,
                  cursor: 'pointer',
                  borderRadius: `${radius.md}px`,
                  overflow: 'hidden',
                  border: `2px solid ${activeImage === i ? colors.primary : colors.outlineVariant}`,
                  bgcolor: colors.surfaceContainerLow,
                }}
              >
                <Box component="img" src={src} alt="" sx={{ width: '100%', aspectRatio: '1 / 1', objectFit: 'cover' }} />
              </Box>
            ))}
          </Box>
        </Box>

        {/* Bilgi */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
            <Typography variant="subtitle2" sx={{ color: colors.secondary, textTransform: 'uppercase', letterSpacing: 1 }}>
              {product.brand}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Star sx={{ fontSize: 18, color: colors.secondaryContainer }} />
              <Typography variant="subtitle1" className="tabular-nums">
                {product.rating}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                ({product.reviewCount} değerlendirme)
              </Typography>
            </Box>
          </Box>

          <Typography variant="h2" component="h1">
            {product.name}
          </Typography>
          {view.sellerId && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: -3 }}>
              Satıcı:{' '}
              <Typography component={Link} to={`/store/${view.sellerId}`} variant="subtitle2" sx={{ color: colors.primary, '&:hover': { textDecoration: 'underline' } }}>
                {view.sellerName}
              </Typography>
            </Typography>
          )}

          <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 3 }}>
            <Typography variant="h2" component="span" className="tabular-nums">
              {formatPrice(view.price)}
            </Typography>
            {view.oldPrice && (
              <>
                <Typography variant="h5" component="span" color="text.secondary" sx={{ textDecoration: 'line-through' }} className="tabular-nums">
                  {formatPrice(view.oldPrice)}
                </Typography>
                <Chip label={`%${discount} indirim`} size="small" sx={{ bgcolor: colors.secondaryContainer, color: colors.onSecondaryContainer }} />
              </>
            )}
          </Box>

          <Typography variant="body1" color="text.secondary">
            {product.description}
          </Typography>

          {product.colors && (
            <Box>
              <Typography variant="subtitle1" sx={{ mb: 3 }}>
                Renk: <Box component="span" sx={{ fontWeight: 400, color: colors.onSurfaceVariant }}>{selectedColor}</Box>
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                {product.colors.map((c) => {
                  const active = c.name === selectedColor;
                  return (
                    <Button
                      key={c.name}
                      variant={active ? 'contained' : 'outlined'}
                      color={active ? 'primary' : 'inherit'}
                      onClick={() => setColor(c.name)}
                      startIcon={<Box sx={{ width: 14, height: 14, borderRadius: '50%', bgcolor: c.hex, border: `1px solid ${colors.outlineVariant}` }} />}
                      sx={{ fontSize: 13 }}
                    >
                      {c.name}
                    </Button>
                  );
                })}
              </Box>
            </Box>
          )}

          <Box sx={{ display: 'flex', gap: 3, alignItems: 'center' }}>
            <QuantityStepper value={quantity} onChange={setQuantity} max={view.stock} />
            <Button
              variant="contained"
              size="large"
              startIcon={<ShoppingBagOutlined />}
              sx={{ flex: 1 }}
              disabled={view.stock === 0}
              onClick={() => addToCart(view, quantity, selectedColor)}
            >
              Sepete Ekle
            </Button>
            <IconButton
              aria-label="Favorilere ekle"
              onClick={() => toggleFavorite(product)}
              sx={{ width: 48, height: 48, border: `1px solid ${colors.outlineVariant}`, color: fav ? colors.error : colors.onSurface }}
            >
              {fav ? <Favorite /> : <FavoriteBorder />}
            </IconButton>
          </Box>

          {badges.length > 0 && (
            <Paper variant="outlined" sx={{ p: 4, display: 'grid', gridTemplateColumns: `repeat(${badges.length}, 1fr)`, gap: 3, bgcolor: colors.surfaceContainerLow }}>
              {badges.map((x) => (
                <Box key={x.label} sx={{ display: 'flex', alignItems: 'center', gap: 2, color: colors.primary }}>
                  {x.icon}
                  <Typography variant="subtitle2" color="text.primary">
                    {x.label}
                  </Typography>
                </Box>
              ))}
            </Paper>
          )}

          {offers.length > 1 && (
            <Paper variant="outlined" sx={{ p: 4, display: 'flex', flexDirection: 'column', gap: 3 }}>
              <Typography variant="subtitle1">Bu ürünü satan satıcılar ({offers.length})</Typography>
              {offers.map((o) => {
                const active = o.listingId === view.listingId;
                return (
                  <Box
                    key={o.listingId}
                    sx={{
                      display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap', p: 3,
                      borderRadius: `${radius.md}px`,
                      border: `1px solid ${active ? colors.primary : colors.outlineVariant}`,
                      bgcolor: active ? colors.surfaceContainerLow : 'transparent',
                    }}
                  >
                    <Box sx={{ flex: 1, minWidth: 160 }}>
                      <Typography component={Link} to={`/store/${o.sellerId}`} variant="subtitle2" sx={{ color: colors.primary, '&:hover': { textDecoration: 'underline' } }}>
                        {o.sellerName}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 0.5, flexWrap: 'wrap' }}>
                        {o.sellerRating > 0 && (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <Star sx={{ fontSize: 14, color: colors.secondaryContainer }} />
                            <Typography variant="caption" className="tabular-nums">{o.sellerRating}</Typography>
                          </Box>
                        )}
                        {o.freeShipping && <Typography variant="caption" sx={{ color: 'success.main' }}>Ücretsiz kargo</Typography>}
                        {o.shipsToday && <Typography variant="caption" sx={{ color: 'success.main' }}>Bugün kargoda</Typography>}
                        {o.stock === 0 && <Typography variant="caption" color="error">Tükendi</Typography>}
                      </Box>
                    </Box>
                    <Typography variant="h6" className="tabular-nums">{formatPrice(o.price)}</Typography>
                    <Button
                      size="small"
                      variant={active ? 'contained' : 'outlined'}
                      color={active ? 'primary' : 'inherit'}
                      disabled={o.stock === 0}
                      onClick={() => {
                        setListingId(o.listingId);
                        setQuantity(1);
                      }}
                    >
                      {active ? 'Seçili' : 'Bu satıcıdan al'}
                    </Button>
                  </Box>
                );
              })}
            </Paper>
          )}
        </Box>
      </Box>

      <Box component="section" sx={{ display: 'grid', gap: 6, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, mt: 10 }}>
        {product.specs && (
          <SectionCard title="Öne Çıkan Özellikler">
            {product.specs.map((s) => (
              <Box
                key={s.label}
                sx={{ display: 'flex', justifyContent: 'space-between', py: 3, borderBottom: `1px solid ${colors.outlineVariant}`, '&:last-child': { border: 0 } }}
              >
                <Typography variant="body2" color="text.secondary">
                  {s.label}
                </Typography>
                <Typography variant="subtitle1">{s.value}</Typography>
              </Box>
            ))}
          </SectionCard>
        )}
        <SectionCard
          title="Müşteri Yorumları"
          action={
            <Typography variant="body2" color="text.secondary">
              {product.reviewCount} yorum
            </Typography>
          }
        >
          {(reviewCounts['Tümü'] ?? 0) > 0 && (
            <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mr: 2 }}>
                <Star sx={{ color: colors.secondaryContainer }} />
                <Typography variant="h5" className="tabular-nums">{(reviewResult?.average ?? 0).toFixed(1).replace('.', ',')}</Typography>
                <Typography variant="body2" color="text.secondary">/ 5</Typography>
              </Box>
              {[null, 5, 4, 3, 2, 1].map((s) => {
                const count = reviewCounts[s === null ? 'Tümü' : String(s)] ?? 0;
                const active = reviewRating === s;
                return (
                  <Chip
                    key={s ?? 'all'}
                    size="small"
                    clickable
                    disabled={count === 0 && !active}
                    color={active ? 'primary' : 'default'}
                    variant={active ? 'filled' : 'outlined'}
                    label={`${s === null ? 'Tümü' : `${s} ★`} (${count})`}
                    onClick={() => {
                      setReviewRating(s);
                      setReviewPage(1);
                    }}
                  />
                );
              })}
            </Box>
          )}
          {!reviewsLoading && reviews.length === 0 && (
            <Typography variant="body2" color="text.secondary">
              {reviewRating ? 'Bu puanla yapılmış yorum yok.' : 'Henüz yorum yapılmamış.'}
            </Typography>
          )}
          {reviews.map((r) => (
            <Box key={r.id ?? r.author} sx={{ p: 4, borderRadius: `${radius.md}px`, bgcolor: colors.surfaceContainerLow }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                <Typography variant="subtitle1">
                  {r.author}
                  {r.date && (
                    <Typography component="span" variant="caption" color="text.secondary" sx={{ ml: 2 }}>
                      {formatDate(r.date)}
                    </Typography>
                  )}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Star sx={{ fontSize: 16, color: colors.secondaryContainer }} />
                  <Typography variant="subtitle2" className="tabular-nums">
                    {r.rating.toFixed(1).replace('.', ',')} / 5
                  </Typography>
                </Box>
              </Box>
              <Typography variant="body2" color="text.secondary">
                {r.comment}
              </Typography>
              {r.reply && (
                <Box sx={{ mt: 3, pl: 3, borderLeft: `3px solid ${colors.primary}` }}>
                  <Typography variant="caption" color="text.secondary">Satıcı yanıtı</Typography>
                  <Typography variant="body2">{r.reply}</Typography>
                </Box>
              )}
            </Box>
          ))}
          <ListPagination page={reviewPage} pageSize={REVIEW_PAGE_SIZE} total={reviewResult?.total ?? 0} onChange={setReviewPage} unit="yorum" />
        </SectionCard>
      </Box>
    </Container>
  );
}
