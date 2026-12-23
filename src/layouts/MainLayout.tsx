import { Box } from '@mui/material';
import NavigationProgress from '../components/common/NavigationProgress';
import PageTransition from '../components/common/PageTransition';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import ScrollToTop from '../components/common/ScrollToTop';

/** Mağaza (müşteri) sayfaları: üst menü + içerik + alt bilgi */
export default function MainLayout() {
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <NavigationProgress />
      <ScrollToTop />
      <Header />
      <Box component="main" sx={{ flex: 1 }}>
        <PageTransition nested={['/account']} />
      </Box>
      <Footer />
    </Box>
  );
}
