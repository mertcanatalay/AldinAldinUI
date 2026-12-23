import { Box, Divider, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import SectionCard from '../common/SectionCard';
import type { Order, OrderItem } from '../../types';
import { formatPrice } from '../../utils/format';
import { colors, radius } from '../../theme/tokens';

interface Props {
  order: Order;
  /** Her ürün satırının sağına eklenecek aksiyon (ör. iade butonu) */
  itemAction?: (item: OrderItem) => ReactNode;
}

/** Sipariş kalemleri + ara toplam / kargo / toplam özeti */
export default function OrderItemsCard({ order, itemAction }: Props) {
  const subtotal = order.items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
  const shipping = Math.max(0, order.total - subtotal);

  return (
    <SectionCard title="Ürünler" subtitle={`${order.items.length} ürün`}>
      <Box sx={{ display: 'grid', gap: 4 }}>
        {order.items.map((i) => (
          <Box key={i.listingId ?? i.productId} sx={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
            <Box component="img" src={i.image} alt={i.name} sx={{ width: 72, height: 72, borderRadius: `${radius.md}px`, objectFit: 'cover', bgcolor: colors.surfaceContainerLow }} />
            <Box sx={{ flex: 1, minWidth: 160 }}>
              <Typography variant="subtitle1">{i.name}</Typography>
              <Typography variant="body2" color="text.secondary" className="tabular-nums">
                {i.quantity} adet × {formatPrice(i.unitPrice)}
              </Typography>
              {i.sellerName && (
                <Typography variant="caption" color="text.secondary">
                  Satıcı: {i.sellerName}
                </Typography>
              )}
            </Box>
            <Typography variant="h6" className="tabular-nums">{formatPrice(i.unitPrice * i.quantity)}</Typography>
            {itemAction?.(i)}
          </Box>
        ))}
      </Box>
      <Divider sx={{ my: 5 }} />
      <Box sx={{ display: 'grid', gap: 2, ml: 'auto', maxWidth: 320 }}>
        <Row label="Ara Toplam" value={formatPrice(subtotal)} />
        <Row label="Kargo" value={shipping === 0 ? 'Ücretsiz' : formatPrice(shipping)} />
        <Divider />
        <Row label={<strong>Toplam</strong>} value={<Typography variant="h5" component="span">{formatPrice(order.total)}</Typography>} />
      </Box>
    </SectionCard>
  );
}

function Row({ label, value }: { label: ReactNode; value: ReactNode }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <Typography variant="body2" color="text.secondary" component="span">{label}</Typography>
      <Typography variant="subtitle1" component="span" className="tabular-nums">{value}</Typography>
    </Box>
  );
}
