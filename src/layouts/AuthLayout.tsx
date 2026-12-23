import { Box, Container, Typography } from '@mui/material';
import { Link, useLocation } from 'react-router';
import BrandLogo from '../components/common/BrandLogo';
import NavigationProgress from '../components/common/NavigationProgress';
import PageTransition from '../components/common/PageTransition';
import { colors } from '../theme/tokens';

const headerLinks: Record<string, { text: string; label: string; to: string }> = {
  '/login': { text: 'Henüz hesabınız yok mu?', label: 'Kayıt Ol', to: '/register' },
  '/register': { text: 'Zaten hesabınız var mı?', label: 'Giriş Yap', to: '/login' },
  '/forgot-password': { text: 'Şifrenizi hatırladınız mı?', label: 'Giriş Yap', to: '/login' },
  '/reset-password': { text: 'Şifrenizi hatırladınız mı?', label: 'Giriş Yap', to: '/login' },
};

/** Giriş / kayıt / şifre sayfaları: sade üst bar */
export default function AuthLayout() {
  const { pathname } = useLocation();
  const link = headerLinks[pathname];

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: colors.surfaceContainerLow }}>
      <NavigationProgress />
      <Box component="header" sx={{ bgcolor: colors.surfaceContainerLowest, borderBottom: `1px solid ${colors.outlineVariant}` }}>
        <Container maxWidth="lg" sx={{ height: 80, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <BrandLogo />
          {link && (
            <Typography variant="body2" color="text.secondary">
              {link.text}{' '}
              <Typography component={Link} to={link.to} variant="subtitle1" sx={{ color: colors.primary, '&:hover': { textDecoration: 'underline' } }}>
                {link.label}
              </Typography>
            </Typography>
          )}
        </Container>
      </Box>
      <Box component="main" sx={{ flex: 1, display: 'flex', alignItems: 'center', py: 10 }}>
        <PageTransition />
      </Box>
    </Box>
  );
}
