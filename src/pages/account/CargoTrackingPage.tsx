import { useCallback } from 'react';
import { Box, IconButton, Paper, Tooltip, Typography } from '@mui/material';
import Check from '@mui/icons-material/Check';
import ContentCopy from '@mui/icons-material/ContentCopy';
import LocalShippingOutlined from '@mui/icons-material/LocalShippingOutlined';
import Inventory2Outlined from '@mui/icons-material/Inventory2Outlined';
import LocationOnOutlined from '@mui/icons-material/LocationOnOutlined';
import type { ReactNode } from 'react';
import { useParams } from 'react-router';
import { toast } from 'react-toastify';
import { orderService } from '../../api/services/orderService';
import { useRealtimeEvent } from '../../context/RealtimeContext';
import { useAsync } from '../../hooks/useAsync';
import PageTitle from '../../components/common/PageTitle';
import PageLoader from '../../components/common/PageLoader';
import SectionCard from '../../components/common/SectionCard';
import StatusChip from '../../components/common/StatusChip';
import EmptyState from '../../components/common/EmptyState';
import type { Order, OrderStatus } from '../../types';
import { formatPrice, formatDate } from '../../utils/format';
import { colors, radius } from '../../theme/tokens';

const STEPS: { label: string; icon: ReactNode; reachedAt: OrderStatus[]; date?: (o: Order) => string | undefined }[] = [
  { label: 'Sipariş Alındı', icon: <Check />, reachedAt: ['Hazırlanıyor', 'Kargoda', 'Teslim Edildi'], date: (o) => o.date },
  { label: 'Hazırlanıyor', icon: <Check />, reachedAt: ['Hazırlanıyor', 'Kargoda', 'Teslim Edildi'] },
  { label: 'Kargoya Verildi', icon: <LocalShippingOutlined />, reachedAt: ['Kargoda', 'Teslim Edildi'] },
  { label: 'Teslim Edildi', icon: <Inventory2Outlined />, reachedAt: ['Teslim Edildi'], date: (o) => o.deliveredAt },
];

export default function CargoTrackingPage() {
  const { orderNo = '' } = useParams();
  const { data: order, loading, reload } = useAsync(() => orderService.getByNo(orderNo), [orderNo]);
  useRealtimeEvent('orderUpdated', useCallback((e) => e.orderNo === orderNo && reload(), [orderNo, reload]));

  const header = (
    <PageTitle
      breadcrumbs={[{ label: 'Hesabım', to: '/account' }, { label: 'Siparişlerim', to: '/account/orders' }, { label: `#${orderNo}` }]}
      title="Kargo Takip"
      back={{ label: 'Siparişlerime Dön', to: '/account/orders' }}
    />
  );

  if (loading) return <>{header}<PageLoader /></>;
  if (!order) return <>{header}<EmptyState icon={<LocalShippingOutlined />} title="Sipariş bulunamadı" /></>;

  return (
    <>
      {header}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <Paper variant="outlined" component="section" sx={{ p: 6 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
            <Typography variant="h4">#{order.orderNo}</Typography>
            <StatusChip status={order.status} size="medium" />
            <Typography variant="body2" color="text.secondary" sx={{ ml: { sm: 'auto' } }}>
              Tahmini Teslimat: {formatDate(order.estimatedDelivery) || '-'}
            </Typography>
          </Box>

          {/* her satıcı paketi kendi kargosuyla gelir; tek paketlide tek kart */}
          {(order.shipments?.length
            ? order.shipments.filter((sh) => sh.trackingNo).map((sh) => ({ key: sh.id, company: sh.cargoCompany, no: sh.trackingNo!, seller: order.shipments!.length > 1 ? sh.sellerName : null, status: sh.status }))
            : order.trackingNo ? [{ key: 'order', company: order.cargoCompany, no: order.trackingNo, seller: null, status: null }] : []
          ).map((t) => (
            <Box key={t.key} sx={{ mt: 5, p: 4, borderRadius: `${radius.md}px`, bgcolor: colors.surfaceContainerLow, display: 'flex', alignItems: 'center', gap: 3 }}>
              <LocalShippingOutlined sx={{ color: colors.primary }} />
              <Box sx={{ flex: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  {[t.seller, t.company ?? 'Kargo'].filter(Boolean).join(' · ')} · Takip No
                </Typography>
                <Typography variant="h6" className="tabular-nums">
                  {t.no}
                </Typography>
              </Box>
              {t.status && t.seller && <StatusChip status={t.status} />}
              <Tooltip title="Kopyala">
                <IconButton
                  onClick={() => {
                    navigator.clipboard.writeText(t.no);
                    toast.success('Takip numarası kopyalandı');
                  }}
                >
                  <ContentCopy fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
          ))}

          {/* Adım göstergesi */}
          <Box sx={{ mt: 8, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', position: 'relative' }}>
            {STEPS.map((s, i) => {
              const done = s.reachedAt.includes(order.status);
              const nextDone = STEPS[i + 1]?.reachedAt.includes(order.status);
              return (
                <Box key={s.label} sx={{ position: 'relative', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                  {i < STEPS.length - 1 && (
                    <Box
                      sx={{
                        position: 'absolute',
                        top: 20,
                        left: '50%',
                        width: '100%',
                        height: 3,
                        bgcolor: nextDone ? colors.primary : colors.outlineVariant,
                      }}
                    />
                  )}
                  <Box
                    sx={{
                      position: 'relative',
                      width: 40,
                      height: 40,
                      borderRadius: '50%',
                      display: 'grid',
                      placeItems: 'center',
                      bgcolor: done ? colors.primary : colors.surfaceContainerHigh,
                      color: done ? colors.onPrimary : colors.outline,
                      '& svg': { fontSize: 20 },
                    }}
                  >
                    {s.icon}
                  </Box>
                  <Typography variant="subtitle1">{s.label}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {done ? formatDate(s.date?.(order), true) : 'Bekleniyor'}
                  </Typography>
                </Box>
              );
            })}
          </Box>
        </Paper>

        {order.trackingEvents && (
          <SectionCard title="Kargo Hareketleri">
            <Box component="ol" sx={{ listStyle: 'none', m: 0, p: 0 }}>
              {order.trackingEvents.map((ev, i) => (
                <Box component="li" key={`${ev.date}-${i}`} sx={{ display: 'flex', gap: 4, pb: 5, position: 'relative' }}>
                  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <Box sx={{ width: 12, height: 12, mt: 1, borderRadius: '50%', bgcolor: i === 0 ? colors.secondaryContainer : colors.outlineVariant, flexShrink: 0 }} />
                    {i < order.trackingEvents!.length - 1 && <Box sx={{ width: 2, flex: 1, bgcolor: colors.outlineVariant, mt: 1 }} />}
                  </Box>
                  <Box>
                    <Typography variant="subtitle1">{ev.title}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {formatDate(ev.date, true)} · {ev.location}
                    </Typography>
                  </Box>
                </Box>
              ))}
            </Box>
          </SectionCard>
        )}

        <Box sx={{ display: 'grid', gap: 6, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
          <SectionCard title={<Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}><LocationOnOutlined sx={{ color: colors.primary }} />Teslimat Adresi</Box>}>
            <Typography variant="subtitle1">{order.customerName}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              {order.address}
            </Typography>
            {order.customerPhone && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                {order.customerPhone}
              </Typography>
            )}
          </SectionCard>
          <SectionCard title="Kargodaki Ürün">
            {order.items.map((i) => (
              <Box key={i.listingId ?? i.productId} sx={{ display: 'flex', gap: 3, alignItems: 'center' }}>
                <Box component="img" src={i.image} alt={i.name} sx={{ width: 64, height: 64, borderRadius: `${radius.md}px`, objectFit: 'cover' }} />
                <Box>
                  <Typography variant="subtitle1">{i.name}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    Adet: {i.quantity} · {formatPrice(i.unitPrice)}
                  </Typography>
                </Box>
              </Box>
            ))}
          </SectionCard>
        </Box>
      </Box>
    </>
  );
}
