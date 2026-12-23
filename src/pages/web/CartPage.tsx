import { Box, Button, Container, IconButton, Paper, TextField, Typography } from '@mui/material';
import DeleteOutline from '@mui/icons-material/DeleteOutlineOutlined';
import ShoppingCartOutlined from '@mui/icons-material/ShoppingCartOutlined';
import { useState } from 'react';
import { Link } from 'react-router';
import { toast } from 'react-toastify';
import { useShop } from '../../context/ShopContext';
import PageTitle from '../../components/common/PageTitle';
import QuantityStepper from '../../components/common/QuantityStepper';
import OrderSummaryCard from '../../components/common/OrderSummaryCard';
import EmptyState from '../../components/common/EmptyState';
import { formatPrice } from '../../utils/format';
import { listingIdOf } from '../../utils/offers';
import { colors, radius } from '../../theme/tokens';

export default function CartPage() {
  const { cart, cartCount, cartTotal, shippingFee, updateQuantity, removeFromCart } = useShop();
  const [coupon, setCoupon] = useState('');

  if (cart.length === 0) {
    return (
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <EmptyState
          icon={<ShoppingCartOutlined />}
          title="Sepetiniz boş"
          description="Beğendiğiniz ürünleri sepete ekleyerek alışverişe başlayabilirsiniz."
          actionLabel="Alışverişe Başla"
          actionTo="/products"
        />
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 8 }}>
      <PageTitle
        title="Sepetim"
        meta={`${cartCount} ürün`}
        action={
          <Button component={Link} to="/products" variant="outlined" color="inherit">
            Alışverişe Devam Et
          </Button>
        }
      />

      <Box sx={{ display: 'grid', gap: 6, gridTemplateColumns: { xs: '1fr', md: '1fr 360px' }, alignItems: 'start' }}>
        <Box component="section" sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {cart.map(({ product, quantity, color }) => (
            <Paper key={`${listingIdOf(product)}:${color ?? ''}`} variant="outlined" sx={{ p: 4, display: 'flex', gap: 4, alignItems: 'center' }}>
              <Box
                component={Link}
                to={`/product/${product.id}`}
                sx={{ width: 112, height: 112, flexShrink: 0, borderRadius: `${radius.md}px`, overflow: 'hidden', bgcolor: colors.surfaceContainerLow }}
              >
                <Box component="img" src={product.image} alt={product.name} sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </Box>
              <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  {[product.category, color].filter(Boolean).join(' · ')}
                </Typography>
                <Typography component={Link} to={`/product/${product.id}`} variant="h6" sx={{ '&:hover': { textDecoration: 'underline' } }}>
                  {product.name}
                </Typography>
                {product.sellerName && (
                  <Typography variant="body2" color="text.secondary">
                    Satıcı: <strong>{product.sellerName}</strong>
                  </Typography>
                )}
                {(product.freeShipping || product.shipsToday) && (
                  <Typography variant="subtitle2" sx={{ color: 'success.main' }}>
                    {[product.freeShipping && 'Ücretsiz Kargo', product.shipsToday && '24 Saatte Kargoda'].filter(Boolean).join(' · ')}
                  </Typography>
                )}
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 2, gap: 3, flexWrap: 'wrap' }}>
                  <QuantityStepper size="small" value={quantity} max={product.stock} onChange={(q) => updateQuantity(listingIdOf(product), q, color)} />
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Typography variant="h4" className="tabular-nums">
                      {formatPrice(product.price * quantity)}
                    </Typography>
                    <IconButton aria-label="Sepetten çıkar" onClick={() => removeFromCart(listingIdOf(product), color)} sx={{ color: colors.error }}>
                      <DeleteOutline />
                    </IconButton>
                  </Box>
                </Box>
              </Box>
            </Paper>
          ))}
        </Box>

        <OrderSummaryCard
          rows={[
            { label: 'Ürünler Toplamı', value: cartTotal },
            { label: 'Kargo Ücreti', value: shippingFee },
          ]}
          total={cartTotal + shippingFee}
          totalLabel="Genel Toplam"
          middle={
            <Box
              component="form"
              onSubmit={(e) => {
                e.preventDefault();
                toast.info(coupon ? 'İndirim kodu geçersiz' : 'Lütfen bir kod girin');
              }}
              sx={{ display: 'flex', gap: 2 }}
            >
              <TextField size="small" placeholder="İndirim kodu" value={coupon} onChange={(e) => setCoupon(e.target.value)} />
              <Button type="submit" variant="outlined" color="inherit">
                Uygula
              </Button>
            </Box>
          }
        >
          <Button component={Link} to="/checkout" variant="contained" size="large" fullWidth>
            Ödemeye Geç
          </Button>
        </OrderSummaryCard>
      </Box>
    </Container>
  );
}
