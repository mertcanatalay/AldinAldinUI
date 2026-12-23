import { useEffect, useState } from 'react';
import { Box } from '@mui/material';
import { useNavigation } from 'react-router';
import { colors } from '../../theme/tokens';

/** Sayfa geçişi sürerken üstte ince ilerleme çubuğu. Hızlı geçişlerde (<150ms) hiç görünmez. */
export default function NavigationProgress() {
  const busy = useNavigation().state !== 'idle';
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!busy) {
      const t = setTimeout(() => setVisible(false), 250);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setVisible(true), 150);
    return () => clearTimeout(t);
  }, [busy]);

  return (
    <Box
      aria-hidden
      sx={{
        position: 'fixed', top: 0, left: 0, right: 0, height: 3, zIndex: 2000, pointerEvents: 'none',
        opacity: visible ? 1 : 0, transition: 'opacity 200ms ease',
        '&::after': {
          content: '""', display: 'block', height: '100%', bgcolor: colors.primary,
          transformOrigin: 'left',
          transform: busy ? 'scaleX(0.85)' : 'scaleX(1)',
          transition: busy ? 'transform 8s cubic-bezier(0.1, 0.6, 0.2, 1)' : 'transform 200ms ease',
          ...(visible ? {} : { transform: 'scaleX(0)', transition: 'none' }),
        },
      }}
    />
  );
}
