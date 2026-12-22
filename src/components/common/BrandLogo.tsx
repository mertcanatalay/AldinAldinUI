import { Box, Typography } from '@mui/material';
import ShoppingBagOutlined from '@mui/icons-material/ShoppingBagOutlined';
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
        sx={{
          width: 40,
          height: 40,
          borderRadius: `${radius.md}px`,
          bgcolor: inverted ? colors.onPrimary : colors.primary,
          color: inverted ? colors.primary : colors.onPrimary,
          display: 'grid',
          placeItems: 'center',
        }}
      >
        <ShoppingBagOutlined sx={{ fontSize: 22 }} />
      </Box>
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
