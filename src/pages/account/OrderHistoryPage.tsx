import { Box, Button, Paper, Typography } from '@mui/material';
import ReceiptLongOutlined from '@mui/icons-material/ReceiptLongOutlined';
import { useState } from 'react';
import { Link } from 'react-router';
import { orderService } from '../../api/services/orderService';
import { productService } from '../../api/services/productService';
import { useRealtimeEvent } from '../../context/RealtimeContext';
import { useAsync } from '../../hooks/useAsync';
import { useShop } from '../../context/ShopContext';
import PageTitle from '../../components/common/PageTitle';
import PageLoader from '../../components/common/PageLoader';
import StatusChip from '../../components/common/StatusChip';
import EmptyState from '../../components/common/EmptyState';
import ListPagination from '../../components/common/ListPagination';
import type { Order, OrderStatus } from '../../types';
import { formatPrice, formatDate } from '../../utils/format';
import { withOffer } from '../../utils/offers';
import { colors, radius } from '../../theme/tokens';

const PAGE_SIZE = 10;

const FILTERS: (OrderStatus | 'Tümü')[] = ['Tümü', 'Hazırlanıyor', 'Kargoda', 'Teslim Edildi'];

function orderInfo(o: Order) {
  if (o.status === 'Teslim Edildi') return `${formatDate(o.deliveredAt)} tarihinde teslim edildi`;
  if (o.status === 'Kargoda') {
    // çok satıcılı siparişte paketler ayrı ilerler
    const n = o.shipments?.length ?? 1;
    if (n > 1) return `${o.shipments!.filter((s) => s.status === 'Kargoda' || s.status === 'Teslim Edildi').length}/${n} paket yolda`;
    return `Kargo Firması: ${o.cargoCompany ?? '-'}`;
  }
  return `Tahmini teslimat: ${formatDate(o.estimatedDelivery) || '-'}`;
}

export default function OrderHistoryPage() {
  const { addToCart } = useShop();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('Tümü');
  const [page, setPage] = useState(1);
  // durum filtresi ve sayfalama sunucuda
  const { data: result, loading, reload } = useAsync(
    () => orderService.getMyOrders({ status: filter === 'Tümü' ? undefined : filter, page, pageSize: PAGE_SIZE }),
    [filter, page],
  );
  useRealtimeEvent('orderUpdated', reload);
  const visible = result?.items ?? [];
  const changeFilter = (f: (typeof FILTERS)[number]) => {
    setFilter(f);
    setPage(1);
  };
  const goToPage = (p: number) => {
    setPage(p);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const buyAgain = async (o: Order) => {
    for (const item of o.items) {
      const p = await productService.getById(item.productId);
      if (!p) continue;
      // önceki satıcının teklifi hâlâ satıştaysa ondan, değilse öne çıkan tekliften
      const same = p.offers?.find((o) => o.listingId === item.listingId && o.stock > 0);
      addToCart(same ? withOffer(p, same) : p, item.quantity);
    }
  };

  return (
    <>
      <PageTitle title="Siparişlerim" />
      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 6 }}>
        {FILTERS.map((f) => (
          <Button
            key={f}
            size="small"
            variant={filter === f ? 'contained' : 'outlined'}
            color={filter === f ? 'primary' : 'inherit'}
            onClick={() => changeFilter(f)}
          >
            {f} ({result?.counts?.[f] ?? 0})
          </Button>
        ))}
      </Box>

      {loading && !result ? (
        <PageLoader />
      ) : visible.length === 0 ? (
        <EmptyState icon={<ReceiptLongOutlined />} title="Sipariş bulunamadı" actionLabel="Alışverişe Başla" actionTo="/products" />
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {visible.map((o) => (
            <Paper key={o.orderNo} variant="outlined" sx={{ overflow: 'hidden' }}>
              <Box
                sx={{
                  px: 5,
                  py: 3,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  flexWrap: 'wrap',
                  bgcolor: colors.surfaceContainerLow,
                  borderBottom: `1px solid ${colors.outlineVariant}`,
                }}
              >
                <Typography variant="h6">#{o.orderNo}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {formatDate(o.date)}
                </Typography>
                <StatusChip status={o.status} />
                <Typography variant="h5" className="tabular-nums" sx={{ ml: 'auto' }}>
                  {formatPrice(o.total)}
                </Typography>
              </Box>
              <Box sx={{ p: 5, display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
                <Box sx={{ display: 'flex', gap: 2 }}>
                  {o.items.map((i) => (
                    <Box
                      key={i.listingId ?? i.productId}
                      component="img"
                      src={i.image}
                      alt={i.name}
                      sx={{ width: 64, height: 64, borderRadius: `${radius.md}px`, objectFit: 'cover', bgcolor: colors.surfaceContainerLow }}
                    />
                  ))}
                </Box>
                <Box sx={{ flex: 1, minWidth: 200 }}>
                  <Typography variant="subtitle1">
                    {o.items.length > 1 ? `${o.items.length} ürün · ${o.address.split(', ').pop()}` : o.items[0]?.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {orderInfo(o)}
                  </Typography>
                </Box>
                <Button component={Link} to={`/account/orders/${o.orderNo}`} variant="outlined" color="inherit">
                  Sipariş Detayı
                </Button>
                {o.status === 'Teslim Edildi' ? (
                  <Button variant="outlined" color="primary" onClick={() => buyAgain(o)}>
                    Tekrar Satın Al
                  </Button>
                ) : (
                  <Button component={Link} to={`/account/orders/${o.orderNo}/tracking`} variant="contained">
                    Kargo Takibi
                  </Button>
                )}
              </Box>
            </Paper>
          ))}
          <ListPagination page={page} pageSize={PAGE_SIZE} total={result?.total ?? 0} onChange={goToPage} unit="sipariş" />
        </Box>
      )}
    </>
  );
}
