import { Box, Button, MenuItem, TextField } from '@mui/material';
import ReceiptLongOutlined from '@mui/icons-material/ReceiptLongOutlined';
import ArrowBack from '@mui/icons-material/ArrowBack';
import PrintOutlined from '@mui/icons-material/PrintOutlined';
import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { toast } from 'react-toastify';
import { orderService } from '../../api/services/orderService';
import { useAsync } from '../../hooks/useAsync';
import SellerTopbar from '../../components/layout/SellerTopbar';
import PageLoader from '../../components/common/PageLoader';
import EmptyState from '../../components/common/EmptyState';
import SectionCard from '../../components/common/SectionCard';
import StatusChip from '../../components/common/StatusChip';
import OrderItemsCard from '../../components/order/OrderItemsCard';
import InfoList from '../../components/order/InfoList';
import type { Order, OrderStatus } from '../../types';
import { ORDER_STATUSES, CARGO_COMPANIES } from '../../utils/constants';
import { formatDate } from '../../utils/format';


/** Durum + kargo bilgisi formu; sipariş yüklenince key ile sıfırlanır */
function FulfillmentForm({ order, onSaved }: { order: Order; onSaved: (o: Order) => void }) {
  const [status, setStatus] = useState<OrderStatus>(order.status);
  const [cargoCompany, setCargoCompany] = useState(order.cargoCompany ?? CARGO_COMPANIES[0]!);
  const [trackingNo, setTrackingNo] = useState(order.trackingNo ?? '');
  const [saving, setSaving] = useState(false);
  const needsCargo = status === 'Kargoda';

  const save = async () => {
    setSaving(true);
    try {
      await orderService.updateStatus(order.orderNo, status, needsCargo ? { cargoCompany, trackingNo: trackingNo.trim() } : undefined);
      // sunucudaki güncel hali göster (yerel tahmin değil)
      onSaved((await orderService.getStoreOrderByNo(order.orderNo)) ?? { ...order, status });
      toast.success(`#${order.orderNo} güncellendi`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <SectionCard title="Siparişi Güncelle">
      <Box sx={{ display: 'grid', gap: 4 }}>
        <TextField select label="Sipariş Durumu" value={status} onChange={(e) => setStatus(e.target.value as OrderStatus)}>
          {ORDER_STATUSES.map((s) => (
            <MenuItem key={s} value={s}>{s}</MenuItem>
          ))}
        </TextField>
        {needsCargo && (
          <>
            <TextField select label="Kargo Firması" value={cargoCompany} onChange={(e) => setCargoCompany(e.target.value)}>
              {CARGO_COMPANIES.map((c) => (
                <MenuItem key={c} value={c}>{c}</MenuItem>
              ))}
            </TextField>
            <TextField label="Takip Numarası" required value={trackingNo} onChange={(e) => setTrackingNo(e.target.value)} />
          </>
        )}
        <Button variant="contained" size="large" onClick={save} loading={saving} disabled={needsCargo && !trackingNo}>
          Kaydet
        </Button>
      </Box>
    </SectionCard>
  );
}

export default function SellerOrderDetailPage() {
  const { orderNo = '' } = useParams();
  const { data: order, setData, loading } = useAsync(() => orderService.getStoreOrderByNo(orderNo), [orderNo]);

  return (
    <>
      <SellerTopbar title={`Sipariş #${orderNo}`} />
      <Box component="main" sx={{ p: { xs: 5, md: 8 }, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
          <Button component={Link} to="/seller/orders" color="inherit" startIcon={<ArrowBack />}>Siparişlere Dön</Button>
          {order && <StatusChip status={order.status} size="medium" />}
          <Button sx={{ ml: 'auto' }} variant="outlined" color="inherit" startIcon={<PrintOutlined />} onClick={() => window.print()}>
            Yazdır
          </Button>
        </Box>
        {loading ? (
          <PageLoader />
        ) : !order ? (
          <EmptyState icon={<ReceiptLongOutlined />} title="Sipariş bulunamadı" actionLabel="Siparişlere Dön" actionTo="/seller/orders" />
        ) : (
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1fr 360px' }, gap: 6, alignItems: 'start' }}>
            <Box sx={{ display: 'grid', gap: 6 }}>
              <OrderItemsCard order={order} />
              <SectionCard title="Müşteri ve Teslimat">
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 6 }}>
                  <InfoList items={[{ label: 'Müşteri', value: order.customerName }, { label: 'E-posta', value: order.customerEmail }]} />
                  <InfoList items={[{ label: 'Teslimat Adresi', value: order.address }, { label: 'Sipariş Tarihi', value: formatDate(order.date) }]} />
                </Box>
              </SectionCard>
            </Box>
            <Box sx={{ display: 'grid', gap: 6 }}>
              <FulfillmentForm key={order.orderNo} order={order} onSaved={setData} />
              {(order.cargoCompany || order.trackingNo) && (
                <SectionCard title="Kargo">
                  <InfoList items={[{ label: 'Kargo Firması', value: order.cargoCompany }, { label: 'Takip No', value: order.trackingNo }]} />
                </SectionCard>
              )}
            </Box>
          </Box>
        )}
      </Box>
    </>
  );
}
