import { Box, Container } from '@mui/material';
import PageTransition from '../components/common/PageTransition';
import AccountSidebar from '../components/layout/AccountSidebar';

/** Hesabım sayfaları: sol menü + içerik */
export default function AccountLayout() {
  return (
    <Container maxWidth="lg" sx={{ py: 8 }}>
      <Box sx={{ display: 'grid', gap: 6, gridTemplateColumns: { xs: '1fr', md: '280px 1fr' }, alignItems: 'start' }}>
        <AccountSidebar />
        <Box sx={{ minWidth: 0 }}>
          <PageTransition />
        </Box>
      </Box>
    </Container>
  );
}
