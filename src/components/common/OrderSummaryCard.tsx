import { Box, Divider, Paper, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { formatPrice } from '../../utils/format';

interface Row {
  label: string;
  value: number;
}

interface Props {
  title?: string;
  rows: Row[];
  total: number;
  totalLabel?: string;
  /** Satırlar ile toplam arasına (örn. indirim kodu) */
  middle?: ReactNode;
  /** Üstte ürün listesi vb. */
  header?: ReactNode;
  children?: ReactNode;
}

const money = (v: number) => (v === 0 ? 'Ücretsiz' : formatPrice(v));

export default function OrderSummaryCard({ title = 'Sipariş Özeti', rows, total, totalLabel = 'Toplam', middle, header, children }: Props) {
  return (
    <Paper variant="outlined" sx={{ p: 6, position: { md: 'sticky' }, top: { md: 104 }, display: 'flex', flexDirection: 'column', gap: 4 }}>
      <Typography variant="h4" component="h2">
        {title}
      </Typography>
      {header}
      {header && <Divider />}
      {rows.map((r) => (
        <Box key={r.label} sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Typography variant="body2" color="text.secondary">
            {r.label}
          </Typography>
          <Typography variant="subtitle1" className="tabular-nums" sx={{ color: r.value === 0 ? 'success.main' : undefined }}>
            {money(r.value)}
          </Typography>
        </Box>
      ))}
      <Divider />
      {middle}
      {middle && <Divider />}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <Typography variant="h6">{totalLabel}</Typography>
        <Typography variant="h3" component="span" className="tabular-nums">
          {formatPrice(total)}
        </Typography>
      </Box>
      {children}
    </Paper>
  );
}
