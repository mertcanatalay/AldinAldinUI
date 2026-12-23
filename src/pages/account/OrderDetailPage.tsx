import { Box, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Typography } from '@mui/material';
import ReceiptLongOutlined from '@mui/icons-material/ReceiptLongOutlined';
import LocalShippingOutlined from '@mui/icons-material/LocalShippingOutlined';
import { useState, useCallback } from 'react';
import { Link, useParams } from 'react-router';
import { toast } from 'react-toastify';
import { orderService } from '../../api/services/orderService';
import { useRealtimeEvent } from '../../context/RealtimeContext';
import { useAsync } from '../../hooks/useAsync';
import PageTitle from '../../components/common/PageTitle';
import PageLoader from '../../components/common/PageLoader';
import EmptyState from '../../components/common/EmptyState';
import SectionCard from '../../components/common/SectionCard';
import StatusChip from '../../components/common/StatusChip';
import OrderItemsCard from '../../components/order/OrderItemsCard';
import InfoList from '../../components/order/InfoList';
import ReturnRequestDialog from '../../components/account/ReturnRequestDialog';
import ReviewDialog from '../../components/account/ReviewDialog';
import { reviewService } from '../../api/services/reviewService';
import type { OrderItem } from '../../types';
import { formatDate } from '../../utils/format';

export default function OrderDetailPage() {
  const { orderNo = '' } = useParams();
  const { data: order, setData, loading, reload } = useAsync(() => orderService.getByNo(orderNo), [orderNo]);
  useRealtimeEvent('orderUpdated', useCallback((e) => e.orderNo === orderNo && reload(), [orderNo, reload]));
  const [returnItem, setReturnItem] = useState<OrderItem | null>(null);
  const [reviewItem, setReviewItem] = useState<OrderItem | null>(null);

  // teslim edilen siparişte hangi ürünler henüz değerlendirilmemiş (productId -> yazabilir mi)
  // çok satıcılı siparişte paketler ayrı teslim edilir: kalem bazında bakılır
  const isDelivered = (i: OrderItem) => (i.status ?? order?.status) === 'Teslim Edildi';
  const productIds = (order?.items ?? []).filter(isDelivered).map((i) => i.productId);
  const { data: canReview = {}, setData: setCanReview } = useAsync(
    async () =>
      Object.fromEntries(
        await Promise.all(
          productIds.map(async (id) => [id, (await reviewService.getEligibility(id).catch(() => ({ canReview: false }))).canReview] as const),
        ),
      ) as Record<string, boolean>,
    [productIds.join(',')],
  );
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  if (loading) return <PageLoader />;
  if (!order) {
    return <EmptyState icon={<ReceiptLongOutlined />} title="Sipariş bulunamadı" actionLabel="Siparişlerime Dön" actionTo="/account/orders" />;
  }

  const cancel = async () => {
    setCancelling(true);
    try {
      await orderService.cancel(order.orderNo);
      setData({ ...order, status: 'İptal' });
      toast.success('Siparişiniz iptal edildi. Ödemeniz 3 iş günü içinde kartınıza iade edilecek.');
      setConfirmCancel(false);
    } finally {
      setCancelling(false);
    }
  };

  return (
    <>
      <PageTitle
        breadcrumbs={[{ label: 'Hesabım', to: '/account' }, { label: 'Siparişlerim', to: '/account/orders' }, { label: `#${order.orderNo}` }]}
        title={`#${order.orderNo}`}
        meta={<StatusChip status={order.status} />}
        action={
          <Box sx={{ display: 'flex', gap: 2 }}>
            {order.status === 'Hazırlanıyor' && (
              <Button variant="outlined" color="error" onClick={() => setConfirmCancel(true)}>Siparişi İptal Et</Button>
            )}
            {(order.status === 'Kargoda' || order.status === 'Hazırlanıyor') && (
              <Button component={Link} to={`/account/orders/${order.orderNo}/tracking`} variant="contained" startIcon={<LocalShippingOutlined />}>
                Kargo Takibi
              </Button>
            )}
          </Box>
        }
      />

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1fr 300px' }, gap: 6, alignItems: 'start' }}>
        <OrderItemsCard
          order={order}
          itemAction={(item) =>
            isDelivered(item) ? (
                  <Box sx={{ display: 'flex', gap: 2 }}>
                    {canReview[item.productId] === false ? (
                      <Button size="small" variant="outlined" color="inherit" disabled>
                        Değerlendirildi
                      </Button>
                    ) : (
                      <Button size="small" variant="contained" onClick={() => setReviewItem(item)} disabled={canReview[item.productId] === undefined}>
                        Değerlendir
                      </Button>
                    )}
                    <Button size="small" variant="outlined" color="inherit" onClick={() => setReturnItem(item)}>
                      İade Talebi
                    </Button>
                  </Box>
                ) : null
          }
        />
        <Box sx={{ display: 'grid', gap: 6 }}>
          <SectionCard title="Sipariş Bilgileri">
            <InfoList
              items={[
                { label: 'Sipariş Tarihi', value: formatDate(order.date) },
                { label: 'Tahmini Teslimat', value: order.status !== 'Teslim Edildi' && order.status !== 'İptal' ? formatDate(order.estimatedDelivery) : undefined },
                { label: 'Teslim Tarihi', value: formatDate(order.deliveredAt) },
                { label: 'Kargo Firması', value: order.cargoCompany },
                { label: 'Takip No', value: order.trackingNo },
              ]}
            />
          </SectionCard>
          {(order.shipments?.length ?? 0) > 1 && (
            <SectionCard title="Paketler" subtitle={`${order.shipments!.length} satıcıdan ayrı gönderim`}>
              <Box sx={{ display: 'grid', gap: 4 }}>
                {order.shipments!.map((s) => (
                  <Box key={s.id} sx={{ display: 'grid', gap: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
                      <Typography variant="subtitle2">{s.sellerName}</Typography>
                      <StatusChip status={s.status} />
                    </Box>
                    <Typography variant="caption" color="text.secondary">
                      {s.items.reduce((n, i) => n + i.quantity, 0)} ürün
                      {s.trackingNo ? ` · ${s.cargoCompany ?? 'Kargo'} · ${s.trackingNo}` : ''}
                      {s.deliveredAt ? ` · Teslim: ${formatDate(s.deliveredAt)}` : ''}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </SectionCard>
          )}
          <SectionCard title="Teslimat Adresi">
            <InfoList items={[{ label: 'Alıcı', value: order.customerName }, { label: 'Adres', value: order.address }]} />
          </SectionCard>
        </Box>
      </Box>

      <ReviewDialog
        item={reviewItem}
        onClose={() => setReviewItem(null)}
        onReviewed={(id) => setCanReview({ ...canReview, [id]: false })}
      />

      <ReturnRequestDialog orderNo={order.orderNo} item={returnItem} onClose={() => setReturnItem(null)} />

      <Dialog open={confirmCancel} onClose={() => setConfirmCancel(false)}>
        <DialogTitle>Siparişi iptal et</DialogTitle>
        <DialogContent>
          <DialogContentText>#{order.orderNo} numaralı siparişinizi iptal etmek istediğinize emin misiniz? Bu işlem geri alınamaz.</DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 6, pb: 5 }}>
          <Button color="inherit" onClick={() => setConfirmCancel(false)}>Vazgeç</Button>
          <Button variant="contained" color="error" onClick={cancel} loading={cancelling}>İptal Et</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
