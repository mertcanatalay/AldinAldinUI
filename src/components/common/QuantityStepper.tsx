import { Box, IconButton, Typography } from '@mui/material';
import Add from '@mui/icons-material/Add';
import Remove from '@mui/icons-material/Remove';
import { colors, radius } from '../../theme/tokens';

interface Props {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  size?: 'small' | 'medium';
}

export default function QuantityStepper({ value, onChange, min = 1, max = 99, size = 'medium' }: Props) {
  const h = size === 'small' ? 36 : 48;
  return (
    <Box
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        height: h,
        border: `1px solid ${colors.outlineVariant}`,
        borderRadius: `${radius.full}px`,
        bgcolor: colors.surfaceContainerLowest,
        px: 1,
      }}
    >
      <IconButton size="small" aria-label="Azalt" disabled={value <= min} onClick={() => onChange(value - 1)}>
        <Remove fontSize="small" />
      </IconButton>
      <Typography variant="subtitle1" className="tabular-nums" sx={{ minWidth: 28, textAlign: 'center' }}>
        {value}
      </Typography>
      <IconButton size="small" aria-label="Artır" disabled={value >= max} onClick={() => onChange(value + 1)}>
        <Add fontSize="small" />
      </IconButton>
    </Box>
  );
}
