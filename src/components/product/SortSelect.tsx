import { Box, MenuItem, Select, Typography } from '@mui/material';
import { SORT_LABELS, type SortKey } from '../../utils/productFilters';

interface Props {
  value: SortKey;
  onChange: (key: SortKey) => void;
  options?: SortKey[];
}

export default function SortSelect({ value, onChange, options = ['recommended', 'priceAsc', 'priceDesc'] }: Props) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
      <Typography variant="subtitle2" color="text.secondary">
        Sıralama:
      </Typography>
      <Select size="small" value={value} onChange={(e) => onChange(e.target.value as SortKey)} sx={{ minWidth: 200, fontSize: 14 }}>
        {options.map((o) => (
          <MenuItem key={o} value={o}>
            {SORT_LABELS[o]}
          </MenuItem>
        ))}
      </Select>
    </Box>
  );
}
