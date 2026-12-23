import { Box, Button, Checkbox, Chip, Container, FormControlLabel, TextField, Typography } from '@mui/material';
import LockOutlined from '@mui/icons-material/LockOutlined';
import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { toast } from 'react-toastify';
import { addressService } from '../../api/services/addressService';
import { orderService } from '../../api/services/orderService';
import { useAsync } from '../../hooks/useAsync';
import { SAME_DAY_SHIPPING_FEE, useShop } from '../../context/ShopContext';
import PageTitle from '../../components/common/PageTitle';
import SectionCard from '../../components/common/SectionCard';
import OptionCard from '../../components/common/OptionCard';
import OrderSummaryCard from '../../components/common/OrderSummaryCard';
import { formatPrice } from '../../utils/format';
import { listingIdOf } from '../../utils/offers';
import { colors, radius } from '../../theme/tokens';


export default function CheckoutPage() {
  const navigate = useNavigate();
  const { cart, cartTotal, shippingFee, clearCart } = useShop();
  const { data: addresses = [] } = useAsync(() => addressService.getAll());

  const [pickedAddressId, setAddressId] = useState('');
  const [shipping, setShipping] = useState<'standard' | 'sameDay'>('standard');
  const [card, setCard] = useState({ name: '', number: '', expiry: '', cvv: '' });
  const [accepted, setAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const addressId = pickedAddressId || (addresses.find((a) => a.isDefault) ?? addresses[0])?.id || '';

  if (cart.length === 0 && !submitting) return <Navigate to="/cart" replace />;

  const shippingCost = shipping === 'sameDay' ? SAME_DAY_SHIPPING_FEE : shippingFee;
  const total = cartTotal + shippingCost;

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!accepted) return toast.warn('Lütfen sözleşmeyi onaylayın');
    setSubmitting(true);
    try {
      const { orderNo } = await orderService.create({
        addressId,
        shipping,
        items: cart.map((i) => ({ listingId: listingIdOf(i.product), quantity: i.quantity, color: i.color })),
      });
      const summary = { orderNo, total, items: cart };
      clearCart();
      navigate(`/order-confirmation/${orderNo}`, { state: summary });
    } catch {
      setSubmitting(false);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 8 }}>
      <PageTitle title="Ödeme ve Teslimat" back={{ label: 'Sepetime Dön', to: '/cart' }} />

      <Box
        component="form"
        onSubmit={onSubmit}
        sx={{ display: 'grid', gap: 6, gridTemplateColumns: { xs: '1fr', md: '1fr 380px' }, alignItems: 'start' }}
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <SectionCard
            title="1. Teslimat Adresi"
            action={
              <Button component={Link} to="/account/addresses/new" size="small">
                + Yeni Adres Ekle
              </Button>
            }
          >
            <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
              {addresses.map((a) => (
                <OptionCard
                  key={a.id}
                  name="address"
                  selected={addressId === a.id}
                  onSelect={() => setAddressId(a.id)}
                  title={a.title}
                  description={`${a.line}, ${a.district} / ${a.city}`}
                />
              ))}
            </Box>
          </SectionCard>

          <SectionCard title="2. Teslimat Seçeneği">
            <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
              <OptionCard
                name="shipping"
                selected={shipping === 'standard'}
                onSelect={() => setShipping('standard')}
                title="Standart Kargo"
                description="1-2 iş günü içinde"
                trailing={shippingFee === 0 ? 'Ücretsiz' : formatPrice(shippingFee)}
              />
              <OptionCard
                name="shipping"
                selected={shipping === 'sameDay'}
                onSelect={() => setShipping('sameDay')}
                title="Aynı Gün Kurye"
                description="Bugün 18:00-22:00"
                trailing={formatPrice(SAME_DAY_SHIPPING_FEE)}
              />
            </Box>
          </SectionCard>

          <SectionCard
            title="3. Ödeme Bilgileri"
            action={<Chip icon={<LockOutlined sx={{ fontSize: 16 }} />} label="256-bit SSL" size="small" color="success" variant="outlined" />}
          >
            <Box sx={{ display: 'grid', gap: 4, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
              <TextField
                label="Kart Üzerindeki İsim"
                placeholder="ZEYNEP KAYA"
                required
                value={card.name}
                onChange={(e) => setCard({ ...card, name: e.target.value.toLocaleUpperCase('tr-TR') })}
                sx={{ gridColumn: { sm: 'span 2' } }}
              />
              <TextField
                label="Kart Numarası"
                placeholder="4543 •••• •••• 8912"
                required
                value={card.number}
                onChange={(e) =>
                  setCard({
                    ...card,
                    number: e.target.value
                      .replace(/\D/g, '')
                      .slice(0, 16)
                      .replace(/(.{4})/g, '$1 ')
                      .trim(),
                  })
                }
                sx={{ gridColumn: { sm: 'span 2' } }}
                slotProps={{ htmlInput: { inputMode: 'numeric' } }}
              />
              <TextField
                label="Son Kullanma (AA/YY)"
                placeholder="09/28"
                required
                value={card.expiry}
                onChange={(e) =>
                  setCard({ ...card, expiry: e.target.value.replace(/\D/g, '').slice(0, 4).replace(/^(\d{2})(\d)/, '$1/$2') })
                }
              />
              <TextField
                label="CVV"
                type="password"
                placeholder="•••"
                required
                value={card.cvv}
                onChange={(e) => setCard({ ...card, cvv: e.target.value.replace(/\D/g, '').slice(0, 3) })}
              />
            </Box>
          </SectionCard>
        </Box>

        <OrderSummaryCard
          rows={[
            { label: 'Ara Toplam', value: cartTotal },
            { label: 'Kargo', value: shippingCost },
          ]}
          total={total}
          header={
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {cart.map(({ product, quantity, color }) => (
                <Box key={`${listingIdOf(product)}:${color ?? ''}`} sx={{ display: 'flex', gap: 3, alignItems: 'center' }}>
                  <Box
                    component="img"
                    src={product.image}
                    alt={product.name}
                    sx={{ width: 56, height: 56, borderRadius: `${radius.md}px`, objectFit: 'cover', bgcolor: colors.surfaceContainerLow }}
                  />
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="subtitle1" noWrap>
                      {product.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {quantity} adet · {formatPrice(product.price)}
                    </Typography>
                  </Box>
                </Box>
              ))}
            </Box>
          }
        >
          <FormControlLabel
            control={<Checkbox size="small" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} />}
            label={
              <Typography variant="caption" color="text.secondary">
                <Link to="/distance-sales-agreement" target="_blank" style={{ color: colors.primary }}>Ön Bilgilendirme Koşulları ve Mesafeli Satış Sözleşmesi</Link>'ni onaylıyorum.
              </Typography>
            }
            sx={{ alignItems: 'flex-start', '& .MuiCheckbox-root': { pt: 0 } }}
          />
          <Button type="submit" variant="contained" size="large" fullWidth loading={submitting}>
            {formatPrice(total)} Öde ve Tamamla
          </Button>
        </OrderSummaryCard>
      </Box>
    </Container>
  );
}
