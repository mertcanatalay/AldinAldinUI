import { Box, Button, Container, Divider, Paper, Typography } from '@mui/material';
import CheckCircle from '@mui/icons-material/CheckCircle';
import { Link, useLocation, useParams } from 'react-router';
import { orderService } from '../../api/services/orderService';
import { useAsync } from '../../hooks/useAsync';
import PageLoader from '../../components/common/PageLoader';
import type { CartItem } from '../../types';
import { formatPrice, formatDate } from '../../utils/format';
import { colors, radius } from '../../theme/tokens';

interface SummaryState {
  orderNo: string;
  total: number;
  items: CartItem[];
}

export default function OrderConfirmationPage() {
  const { orderNo = '' } = useParams();
  const state = useLocation().state as SummaryState | null;
  const { data: order, loading } = useAsync(() => orderService.getByNo(orderNo), [orderNo]);

  if (loading && !state) return <PageLoader />;

  const items = state
    ? state.items.map((i) => ({ key: `${i.product.listingId ?? i.product.id}:${i.color ?? ''}`, name: i.product.name, image: i.product.image, quantity: i.quantity, price: i.product.price * i.quantity }))
    : (order?.items ?? []).map((i) => ({ key: i.listingId ?? i.productId, name: i.name, image: i.image, quantity: i.quantity, price: i.unitPrice * i.quantity }));
  const total = state?.total ?? order?.total ?? 0;
  const estimated = order?.estimatedDelivery ? formatDate(order.estimatedDelivery) : '3-5 iş günü';

  return (
    <Container maxWidth="sm" sx={{ py: 12 }}>
      <Paper variant="outlined" component="section" sx={{ p: { xs: 6, sm: 10 }, textAlign: 'center' }}>
        <Box sx={{ width: 72, height: 72, mx: 'auto', borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: colors.successContainer, color: colors.success }}>
          <CheckCircle sx={{ fontSize: 40 }} />
        </Box>
        <Typography variant="h2" component="h1" sx={{ mt: 5 }}>
          Siparişiniz Alındı!
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mt: 2 }}>
          Siparişiniz özenle hazırlanıyor. Kargo takip bilgileri e-posta adresinize gönderildi.
        </Typography>

        <Box sx={{ mt: 8, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 3 }}>
          {[
            { label: 'Sipariş Numarası', value: `#${orderNo}` },
            { label: 'Tahmini Teslimat', value: estimated },
            { label: 'Ödenen Tutar', value: formatPrice(total) },
          ].map((x) => (
            <Box key={x.label} sx={{ p: 4, borderRadius: `${radius.md}px`, bgcolor: colors.surfaceContainerLow }}>
              <Typography variant="caption" color="text.secondary">
                {x.label}
              </Typography>
              <Typography variant="h6" className="tabular-nums" sx={{ mt: 1 }}>
                {x.value}
              </Typography>
            </Box>
          ))}
        </Box>

        <Box sx={{ mt: 8, textAlign: 'left' }}>
          <Typography variant="subtitle1" sx={{ mb: 3 }}>
            Sipariş Özeti
          </Typography>
          <Divider />
          {items.map((i) => (
            <Box key={i.key} sx={{ display: 'flex', alignItems: 'center', gap: 3, py: 3, borderBottom: `1px solid ${colors.outlineVariant}` }}>
              <Box component="img" src={i.image} alt={i.name} sx={{ width: 48, height: 48, borderRadius: `${radius.sm}px`, objectFit: 'cover' }} />
              <Typography variant="body2" sx={{ flex: 1 }}>
                {i.name} ({i.quantity}x)
              </Typography>
              <Typography variant="subtitle1" className="tabular-nums">
                {formatPrice(i.price)}
              </Typography>
            </Box>
          ))}
        </Box>

        <Box sx={{ mt: 8, display: 'flex', gap: 3, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Button component={Link} to="/account/orders" variant="contained" size="large">
            Siparişlerimi Görüntüle
          </Button>
          <Button component={Link} to="/" variant="outlined" color="inherit" size="large">
            Alışverişe Devam Et
          </Button>
        </Box>
      </Paper>
    </Container>
  );
}
