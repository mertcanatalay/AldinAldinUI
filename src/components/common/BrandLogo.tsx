import { Box, Typography } from '@mui/material';
import { Link } from 'react-router';
import { colors, radius } from '../../theme/tokens';

interface Props {
  to?: string;
  subtitle?: string;
  inverted?: boolean;
}

export default function BrandLogo({ to = '/', subtitle, inverted }: Props) {
  return (
    <Box component={Link} to={to} sx={{ display: 'flex', alignItems: 'center', gap: 2, flexShrink: 0 }}>
      <Box
        component="img"
        src="/logo-mark.png"
        alt=""
        sx={{
          width: 44,
          height: 44,
          objectFit: 'contain',
          // koyu zeminde lacivert kısım kaybolmasın
          ...(inverted && { bgcolor: colors.onPrimary, borderRadius: `${radius.md}px`, p: 0.5 }),
        }}
      />
      <Box>
        <Typography variant="h5" sx={{ color: inverted ? colors.onPrimary : colors.onSurface, letterSpacing: -0.2 }}>
          AldinAldin
        </Typography>
        {subtitle && (
          <Typography variant="caption" color="text.secondary" component="div">
            {subtitle}
          </Typography>
        )}
      </Box>
    </Box>
  );
}
