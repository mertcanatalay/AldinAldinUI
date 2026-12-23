import { Box } from '@mui/material';
import { Outlet } from 'react-router';
import SellerSidebar from '../components/layout/SellerSidebar';
import ScrollToTop from '../components/common/ScrollToTop';
import { colors } from '../theme/tokens';

/** Satıcı yönetim paneli: sol menü + sayfa (sayfalar kendi SellerTopbar'ını çizer) */
export default function SellerLayout() {
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: colors.surfaceContainerLow }}>
      <ScrollToTop />
      <SellerSidebar />
      <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <Outlet />
      </Box>
    </Box>
  );
}
