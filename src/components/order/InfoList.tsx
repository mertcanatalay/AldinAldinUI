import { Box, Typography } from '@mui/material';
import type { ReactNode } from 'react';

/** Etiket / değer çiftleri listesi (sipariş bilgileri, teslimat adresi vb.) */
export default function InfoList({ items }: { items: { label: string; value?: ReactNode }[] }) {
  return (
    <Box component="dl" sx={{ m: 0, display: 'grid', gap: 4 }}>
      {items
        .filter((i) => i.value)
        .map((i) => (
          <Box key={i.label}>
            <Typography component="dt" variant="caption" color="text.secondary">{i.label}</Typography>
            <Typography component="dd" variant="subtitle1" sx={{ m: 0 }}>{i.value}</Typography>
          </Box>
        ))}
    </Box>
  );
}
