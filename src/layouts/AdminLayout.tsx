import { Box } from '@mui/material';
import { Outlet } from 'react-router';
import AdminSidebar from '../components/layout/AdminSidebar';
import ScrollToTop from '../components/common/ScrollToTop';
import { colors } from '../theme/tokens';

/** Satıcı yönetim paneli: sol menü + sayfa (sayfalar kendi AdminTopbar'ını çizer) */
export default function AdminLayout() {
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: colors.surfaceContainerLow }}>
      <ScrollToTop />
      <AdminSidebar />
      <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <Outlet />
      </Box>
    </Box>
  );
}
