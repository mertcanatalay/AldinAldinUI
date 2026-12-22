import { Box, Paper, Typography, type SxProps, type Theme } from '@mui/material';
import type { ReactNode } from 'react';

interface Props {
  title?: ReactNode;
  subtitle?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  sx?: SxProps<Theme>;
  padding?: number;
}

/** Beyaz yüzey + ince çerçeve: tasarımdaki standart kart bölümü */
export default function SectionCard({ title, subtitle, action, children, sx, padding = 6 }: Props) {
  return (
    <Paper variant="outlined" sx={{ p: padding, ...sx } as SxProps<Theme>}>
      {(title || action) && (
        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 4, mb: 5 }}>
          <Box>
            {title && (
              <Typography variant="h4" component="h2">
                {title}
              </Typography>
            )}
            {subtitle && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                {subtitle}
              </Typography>
            )}
          </Box>
          {action}
        </Box>
      )}
      {children}
    </Paper>
  );
}
