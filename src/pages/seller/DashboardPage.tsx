import { useCallback } from 'react';
import { Box, Button, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import PaymentsOutlined from '@mui/icons-material/PaymentsOutlined';
import LocalShippingOutlined from '@mui/icons-material/LocalShippingOutlined';
import Inventory2Outlined from '@mui/icons-material/Inventory2Outlined';
import ShoppingCartOutlined from '@mui/icons-material/ShoppingCartOutlined';
import ReceiptLongOutlined from '@mui/icons-material/ReceiptLongOutlined';
import Add from '@mui/icons-material/Add';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { orderService } from '../../api/services/orderService';
import { productService } from '../../api/services/productService';
import { useRealtimeEvent } from '../../context/RealtimeContext';
import { useAsync } from '../../hooks/useAsync';
import SellerTopbar from '../../components/layout/SellerTopbar';
import SectionCard from '../../components/common/SectionCard';
import StatusChip from '../../components/common/StatusChip';
import PageLoader from '../../components/common/PageLoader';
import { formatPrice, formatDate } from '../../utils/format';
import { colors, radius } from '../../theme/tokens';

function StatCard({ label, value, hint, icon, positive }: { label: string; value: string; hint: string; icon: ReactNode; positive?: boolean }) {
  return (
    <Paper variant="outlined" sx={{ p: 5, display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="subtitle2" color="text.secondary">
          {label}
        </Typography>
        <Box sx={{ width: 36, height: 36, borderRadius: `${radius.md}px`, bgcolor: colors.surfaceContainerLow, color: colors.primary, display: 'grid', placeItems: 'center', '& svg': { fontSize: 20 } }}>
          {icon}
        </Box>
      </Box>
      <Typography variant="h2" component="p" className="tabular-nums">
        {value}
      </Typography>
      <Typography variant="subtitle2" sx={{ color: positive ? colors.success : colors.secondary }}>
        {hint}
      </Typography>
    </Paper>
  );
}

export default function DashboardPage() {
  const { data: stats, loading, reload: reloadStats } = useAsync(() => orderService.getDashboard());
  // yalnızca gereken kadar: son 4 sipariş ve en az stoklu 3 teklif
  const { data: recentOrders, reload: reloadOrders } = useAsync(() => orderService.getStoreOrders({ pageSize: 4 }));
  const { data: lowStock, reload: reloadProducts } = useAsync(() => productService.getSellerProducts({ sort: 'stock', pageSize: 3 }));
  const orders = recentOrders?.items ?? [];
  // yeni sipariş / kritik stok bildirimi: özet kartları canlı güncellenir
  useRealtimeEvent('notification', useCallback((n) => {
    if (n.type === 'order') { reloadStats(); reloadOrders(); }
    if (n.type === 'order' || n.type === 'stock') reloadProducts();
  }, [reloadStats, reloadOrders, reloadProducts]));

  const critical = (lowStock?.items ?? []).filter((p) => p.stock <= 6);
  const maxWeekly = Math.max(...(stats?.weeklyRevenue.map((d) => d.value) ?? [1]));
  const weeklyTotal = stats?.weeklyRevenue.reduce((s, d) => s + d.value, 0) ?? 0;

  return (
    <>
      <SellerTopbar title="Dashboard" />
      <Box component="main" sx={{ p: { xs: 5, md: 8 }, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 4 }}>
          <Box>
            <Typography variant="h3" component="h2">
              Mağaza Özeti
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Son 30 günlük satış, sipariş ve stok performansı
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 3 }}>
            <Button component={Link} to="/seller/orders" variant="outlined" color="inherit" startIcon={<ReceiptLongOutlined />}>
              Siparişleri Yönet
            </Button>
            <Button component={Link} to="/seller/products/new" variant="contained" startIcon={<Add />}>
              Yeni Ürün Ekle
            </Button>
          </Box>
        </Box>

        {loading || !stats ? (
          <PageLoader />
        ) : (
          <>
            <Box component="section" sx={{ display: 'grid', gap: 4, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: 'repeat(4, 1fr)' } }}>
              <StatCard label="Aylık Ciro" value={formatPrice(stats.monthlyRevenue)} hint={`+%${stats.revenueChange.toString().replace('.', ',')}`} icon={<PaymentsOutlined />} positive />
              <StatCard label="Aktif Siparişler" value={String(stats.activeOrders)} hint={`${stats.preparingOrders} hazırlanıyor`} icon={<LocalShippingOutlined />} />
              <StatCard label="Katalogdaki Ürünler" value={String(stats.catalogCount)} hint={`${stats.criticalStockCount} kritik stok`} icon={<Inventory2Outlined />} />
              <StatCard label="Ortalama Sepet" value={formatPrice(stats.averageBasket)} hint={`+%${stats.basketChange.toString().replace('.', ',')}`} icon={<ShoppingCartOutlined />} positive />
            </Box>

            <Box component="section" sx={{ display: 'grid', gap: 6, gridTemplateColumns: { xs: '1fr', lg: '2fr 1fr' } }}>
              <SectionCard
                title="Haftalık Gelir Akışı"
                subtitle="Son 7 günlük onaylanan sipariş tutarları"
                action={
                  <Typography variant="subtitle1" className="tabular-nums">
                    Toplam: {formatPrice(weeklyTotal)}
                  </Typography>
                }
              >
                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 3, alignItems: 'end', height: 240 }}>
                  {stats.weeklyRevenue.map((d) => {
                    const isMax = d.value === maxWeekly;
                    return (
                      <Box key={d.day} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, height: '100%', justifyContent: 'flex-end' }}>
                        <Typography variant="caption" color="text.secondary" className="tabular-nums">
                          ₺{(d.value / 1000).toLocaleString('tr-TR', { maximumFractionDigits: 1 })}b
                        </Typography>
                        <Box
                          title={formatPrice(d.value)}
                          sx={{
                            width: '100%',
                            maxWidth: 48,
                            height: `${(d.value / maxWeekly) * 75}%`,
                            borderRadius: `${radius.sm}px ${radius.sm}px 4px 4px`,
                            bgcolor: isMax ? colors.secondaryContainer : colors.primary,
                          }}
                        />
                        <Typography variant="subtitle2" color="text.secondary">
                          {d.day}
                        </Typography>
                      </Box>
                    );
                  })}
                </Box>
              </SectionCard>

              <SectionCard
                title="Kritik Stok"
                action={
                  <Button component={Link} to="/seller/products" size="small">
                    Tümü
                  </Button>
                }
              >
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {critical.map((p) => (
                    <Box key={p.id} sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                      <Box component="img" src={p.image} alt={p.name} sx={{ width: 48, height: 48, borderRadius: `${radius.md}px`, objectFit: 'cover' }} />
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography variant="subtitle1" noWrap>
                          {p.name}
                        </Typography>
                        <Typography variant="caption" sx={{ color: colors.error }}>
                          Kalan: {p.stock} adet
                        </Typography>
                      </Box>
                    </Box>
                  ))}
                </Box>
              </SectionCard>
            </Box>
          </>
        )}

        <Paper variant="outlined" component="section" sx={{ overflow: 'hidden' }}>
          <Box sx={{ p: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h4" component="h3">
              Son Siparişler
            </Typography>
            <Button component={Link} to="/seller/orders" size="small">
              Tüm Siparişler
            </Button>
          </Box>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  {['Sipariş No', 'Müşteri', 'Tarih', 'Ürün', 'Tutar', 'Durum'].map((h) => (
                    <TableCell key={h}>{h}</TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {orders.slice(0, 4).map((o) => (
                  <TableRow key={o.orderNo} hover>
                    <TableCell sx={{ fontWeight: 600 }}>#{o.orderNo}</TableCell>
                    <TableCell>{o.customerName}</TableCell>
                    <TableCell>{formatDate(o.date)}</TableCell>
                    <TableCell>{o.items.length} ürün</TableCell>
                    <TableCell className="tabular-nums" sx={{ fontWeight: 600 }}>
                      {formatPrice(o.total)}
                    </TableCell>
                    <TableCell>
                      <StatusChip status={o.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </Box>
    </>
  );
}
