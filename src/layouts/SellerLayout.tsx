import { Box } from '@mui/material';
import NavigationProgress from '../components/common/NavigationProgress';
import PageTransition from '../components/common/PageTransition';
import SellerSidebar from '../components/layout/SellerSidebar';
import ScrollToTop from '../components/common/ScrollToTop';
import { colors } from '../theme/tokens';

/** Satıcı yönetim paneli: sol menü + sayfa (sayfalar kendi SellerTopbar'ını çizer) */
export default function SellerLayout() {
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: colors.surfaceContainerLow }}>
      <NavigationProgress />
      <ScrollToTop />
      <SellerSidebar />
      <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <PageTransition flex />
      </Box>
    </Box>
  );
}
