import { Box, keyframes } from '@mui/material';
import { Outlet, useLocation } from 'react-router';

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(6px); }
  to   { opacity: 1; transform: none; }
`;

/**
 * Outlet'i sarar; her yeni sayfa kısa bir fade-in ile gelir.
 * `nested`: kendi alt layout'u (ve kendi PageTransition'ı) olan yol önekleri; bunların altındaki
 * geçişlerde bu katman yeniden canlanmaz, böylece örn. hesap menüsü her tıklamada titremez.
 */
export default function PageTransition({ flex = false, nested = [] }: { flex?: boolean; nested?: string[] }) {
  const { pathname } = useLocation();
  const key = nested.find((p) => pathname === p || pathname.startsWith(p + '/')) ?? pathname;
  return (
    <Box
      key={key}
      sx={{
        animation: `${fadeIn} 220ms ease-out both`,
        '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
        ...(flex ? { flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 } : { width: '100%' }),
      }}
    >
      <Outlet />
    </Box>
  );
}
