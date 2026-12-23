import { Box, Pagination, Typography } from '@mui/material';

interface Props {
  page: number;
  pageSize: number;
  total: number;
  onChange: (page: number) => void;
  /** "x–y / total {unit}" */
  unit?: string;
}

/** Satıcı paneli listeleri: sayfa numaraları + gösterilen aralık. Tek sayfaysa yalnızca toplam yazılır. */
export default function ListPagination({ page, pageSize, total, onChange, unit = 'kayıt' }: Props) {
  if (total === 0) return null;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 3, px: 1 }}>
      <Typography variant="body2" color="text.secondary" className="tabular-nums">
        {pageCount > 1 ? `${from}–${to} / ${total} ${unit}` : `${total} ${unit}`}
      </Typography>
      {pageCount > 1 && (
        <Pagination count={pageCount} page={Math.min(page, pageCount)} onChange={(_, p) => onChange(p)} color="primary" shape="rounded" />
      )}
    </Box>
  );
}
