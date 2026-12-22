import { Avatar, Box, Divider, Paper, Typography } from '@mui/material';
import PersonOutline from '@mui/icons-material/PersonOutlineOutlined';
import ReceiptLongOutlined from '@mui/icons-material/ReceiptLongOutlined';
import LocationOnOutlined from '@mui/icons-material/LocationOnOutlined';
import FavoriteBorder from '@mui/icons-material/FavoriteBorder';
import Logout from '@mui/icons-material/Logout';
import AssignmentReturnOutlined from '@mui/icons-material/AssignmentReturnOutlined';
import CreditCardOutlined from '@mui/icons-material/CreditCardOutlined';
import NotificationsNoneOutlined from '@mui/icons-material/NotificationsNoneOutlined';
import { NavLink, useNavigate } from 'react-router';
import { useAuth } from '../../context/AuthContext';
import { initials } from '../../utils/format';
import { colors, motion, radius } from '../../theme/tokens';

const items = [
  { to: '/account', label: 'Hesap Bilgilerim', icon: <PersonOutline />, end: true },
  { to: '/account/orders', label: 'Siparişlerim', icon: <ReceiptLongOutlined /> },
  { to: '/account/returns', label: 'İade Taleplerim', icon: <AssignmentReturnOutlined /> },
  { to: '/account/addresses', label: 'Kayıtlı Adreslerim', icon: <LocationOnOutlined /> },
  { to: '/account/cards', label: 'Kayıtlı Kartlarım', icon: <CreditCardOutlined /> },
  { to: '/account/favorites', label: 'Favorilerim', icon: <FavoriteBorder /> },
  { to: '/account/notifications', label: 'Bildirim Tercihlerim', icon: <NotificationsNoneOutlined /> },
];

const linkSx = {
  display: 'flex',
  alignItems: 'center',
  gap: 3,
  px: 4,
  py: 3,
  borderRadius: `${radius.md}px`,
  fontFamily: 'Manrope',
  fontWeight: 600,
  fontSize: 14,
  color: colors.onSurfaceVariant,
  border: 0,
  bgcolor: 'transparent',
  width: '100%',
  cursor: 'pointer',
  transition: `background-color ${motion.stateChange}`,
  '& svg': { fontSize: 20 },
  '&:hover': { bgcolor: colors.surfaceContainerLow },
  '&.active': { bgcolor: colors.primary, color: colors.onPrimary },
} as const;

export default function AccountSidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const fullName = user ? `${user.firstName} ${user.lastName}` : 'Misafir';

  return (
    <Paper variant="outlined" sx={{ p: 4, position: { md: 'sticky' }, top: { md: 104 } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, p: 2 }}>
        <Avatar sx={{ bgcolor: colors.primary, width: 48, height: 48, fontFamily: 'Manrope', fontWeight: 700 }}>
          {initials(fullName)}
        </Avatar>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h6" noWrap>
            {fullName}
          </Typography>
          <Typography variant="caption" color="text.secondary" noWrap component="div">
            {user?.email}
          </Typography>
        </Box>
      </Box>
      <Divider sx={{ my: 3 }} />
      <Box component="nav" sx={{ display: 'grid', gap: 1 }}>
        {items.map((i) => (
          <Box key={i.to} component={NavLink} to={i.to} end={i.end} sx={linkSx}>
            {i.icon}
            {i.label}
          </Box>
        ))}
        <Box
          component="button"
          type="button"
          onClick={() => {
            logout();
            navigate('/login');
          }}
          sx={{ ...linkSx, color: colors.error }}
        >
          <Logout />
          Çıkış Yap
        </Box>
      </Box>
    </Paper>
  );
}
