import { CssBaseline, ThemeProvider } from '@mui/material';
import { RouterProvider } from 'react-router';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { theme } from './theme/theme';
import { router } from './routes/router';
import { prefetchPages } from './routes/pages';

prefetchPages();
import { AuthProvider } from './context/AuthContext';
import { ShopProvider } from './context/ShopContext';
import { RealtimeProvider } from './context/RealtimeContext';

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <RealtimeProvider>
          <ShopProvider>
            <RouterProvider router={router} />
            <ToastContainer position="bottom-right" autoClose={2500} hideProgressBar newestOnTop theme="colored" />
          </ShopProvider>
        </RealtimeProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
