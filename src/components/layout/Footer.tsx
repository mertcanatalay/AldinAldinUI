import { Box, Container, Typography } from '@mui/material';
import { Link } from 'react-router';
import BrandLogo from '../common/BrandLogo';
import { colors } from '../../theme/tokens';

const columns = [
  {
    title: 'Kategoriler',
    links: [
      { label: 'Elektronik', to: '/products?category=Elektronik' },
      { label: 'Ev & Yaşam', to: `/products?category=${encodeURIComponent('Ev & Yaşam')}` },
      { label: 'Giyim & Aksesuar', to: '/products?category=Giyim' },
    ],
  },
  {
    title: 'Müşteri Hizmetleri',
    links: [
      { label: 'Sipariş Takibi', to: '/account/orders' },
      { label: 'Teslimat Koşulları', to: '/delivery' },
      { label: 'İade ve Değişim', to: '/returns-policy' },
      { label: 'Sıkça Sorulan Sorular', to: '/faq' },
      { label: 'İletişim', to: '/contact' },
    ],
  },
  {
    title: 'Hesabım',
    links: [
      { label: 'Giriş Yap', to: '/login' },
      { label: 'Kayıt Ol', to: '/register' },
      { label: 'Sepetim', to: '/cart' },
      { label: 'Hakkımızda', to: '/about' },
    ],
  },
];

const legalLinks = [
  { label: 'Mesafeli Satış Sözleşmesi', to: '/distance-sales-agreement' },
  { label: 'Üyelik Sözleşmesi', to: '/terms' },
  { label: 'KVKK Aydınlatma Metni', to: '/privacy' },
  { label: 'Çerez Politikası', to: '/cookies' },
];

const YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <Box component="footer" sx={{ bgcolor: colors.surfaceContainerLowest, borderTop: `1px solid ${colors.outlineVariant}`, mt: 'auto' }}>
      <Container
        maxWidth="lg"
        sx={{ py: 12, display: 'grid', gap: 8, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '2fr 1fr 1fr 1fr' } }}
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <BrandLogo />
          <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 280 }}>
            Günlük yaşam için özenle seçilmiş ürünler ve hızlı teslimat deneyimi.
          </Typography>
        </Box>
        {columns.map((col) => (
          <Box key={col.title}>
            <Typography variant="subtitle1" component="h4" sx={{ mb: 3 }}>
              {col.title}
            </Typography>
            <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: 2 }}>
              {col.links.map((l) => (
                <li key={l.label}>
                  <Typography
                    component={Link}
                    to={l.to}
                    variant="body2"
                    color="text.secondary"
                    sx={{ '&:hover': { color: colors.primary } }}
                  >
                    {l.label}
                  </Typography>
                </li>
              ))}
            </Box>
          </Box>
        ))}
      </Container>
      <Box sx={{ borderTop: `1px solid ${colors.outlineVariant}`, py: 4 }}>
        <Container maxWidth="lg" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 4, flexWrap: 'wrap' }}>
          <Typography variant="caption" color="text.secondary">
            © {YEAR} AldinAldin. Tüm hakları saklıdır.
          </Typography>
          <Box component="nav" aria-label="Yasal" sx={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
            {legalLinks.map((l) => (
              <Typography key={l.to} component={Link} to={l.to} variant="caption" color="text.secondary" sx={{ '&:hover': { color: colors.primary } }}>
                {l.label}
              </Typography>
            ))}
          </Box>
        </Container>
      </Box>
    </Box>
  );
}
