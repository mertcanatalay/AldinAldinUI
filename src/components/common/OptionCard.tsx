import { Box, Radio, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { colors, motion, radius } from '../../theme/tokens';

interface Props {
  selected: boolean;
  onSelect: () => void;
  title: ReactNode;
  description?: ReactNode;
  trailing?: ReactNode;
  name: string;
}

/** Radyo seçimli kart (adres, kargo seçeneği vb.) */
export default function OptionCard({ selected, onSelect, title, description, trailing, name }: Props) {
  return (
    <Box
      component="label"
      sx={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 2,
        p: 4,
        cursor: 'pointer',
        borderRadius: `${radius.md}px`,
        border: `1px solid ${selected ? colors.primary : colors.outlineVariant}`,
        bgcolor: selected ? colors.surfaceContainerLow : colors.surfaceContainerLowest,
        boxShadow: selected ? `inset 0 0 0 1px ${colors.primary}` : 'none',
        transition: `all ${motion.stateChange}`,
      }}
    >
      <Radio checked={selected} onChange={onSelect} name={name} size="small" sx={{ p: 0.5, mt: -0.5 }} />
      <Box sx={{ flex: 1 }}>
        <Typography variant="subtitle1">{title}</Typography>
        {description && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {description}
          </Typography>
        )}
      </Box>
      {trailing && (
        <Typography variant="subtitle1" className="tabular-nums">
          {trailing}
        </Typography>
      )}
    </Box>
  );
}
