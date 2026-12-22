import { Badge, Box, IconButton, InputBase, Typography } from '@mui/material';
import NotificationsOutlined from '@mui/icons-material/NotificationsOutlined';
import { Link } from 'react-router';
import Search from '@mui/icons-material/Search';
import { colors, radius } from '../../theme/tokens';

interface Props {
  title: string;
  searchPlaceholder?: string;
  onSearch?: (value: string) => void;
}

export default function AdminTopbar({ title, searchPlaceholder = 'Sipariş veya ürün ara...', onSearch }: Props) {
  return (
    <Box
      component="header"
      sx={{
        position: 'sticky',
        top: 0,
        zIndex: 20,
        height: 80,
        px: { xs: 5, md: 8 },
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        bgcolor: colors.surfaceContainerLowest,
        borderBottom: `1px solid ${colors.outlineVariant}`,
      }}
    >
      <Typography variant="h3" component="h1" sx={{ flex: 1 }}>
        {title}
      </Typography>
      <Box
        component="form"
        role="search"
        onSubmit={(e) => e.preventDefault()}
        sx={{
          width: 320,
          display: { xs: 'none', sm: 'flex' },
          alignItems: 'center',
          gap: 2,
          px: 3.5,
          height: 42,
          borderRadius: `${radius.full}px`,
          bgcolor: colors.surfaceContainerLow,
          border: `1px solid ${colors.outlineVariant}`,
          '&:focus-within': { bgcolor: colors.surfaceContainerLowest, borderColor: colors.primary },
        }}
      >
        <Search sx={{ fontSize: 20, color: colors.onSurfaceVariant }} />
        <InputBase
          placeholder={searchPlaceholder}
          onChange={(e) => onSearch?.(e.target.value)}
          inputProps={{ type: 'search', 'aria-label': searchPlaceholder }}
          sx={{ flex: 1, fontSize: 14 }}
        />
      </Box>
      <IconButton component={Link} to="/admin/notifications" aria-label="Bildirimler" sx={{ border: `1px solid ${colors.outlineVariant}` }}>
        <Badge variant="dot" color="secondary">
          <NotificationsOutlined sx={{ fontSize: 20 }} />
        </Badge>
      </IconButton>
    </Box>
  );
}
