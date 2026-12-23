import { Avatar, Box, Chip, Divider, IconButton, Tooltip, Typography } from '@mui/material';
import Logout from '@mui/icons-material/Logout';
import DashboardOutlined from '@mui/icons-material/DashboardOutlined';
import ReceiptLongOutlined from '@mui/icons-material/ReceiptLongOutlined';
import Inventory2Outlined from '@mui/icons-material/Inventory2Outlined';
import ManageAccountsOutlined from '@mui/icons-material/ManageAccountsOutlined';
import AssignmentReturnOutlined from '@mui/icons-material/AssignmentReturnOutlined';
import RateReviewOutlined from '@mui/icons-material/RateReviewOutlined';
import NotificationsNoneOutlined from '@mui/icons-material/NotificationsNoneOutlined';
import { useCallback, useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router';
import BrandLogo from '../common/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { useRealtimeEvent } from '../../context/RealtimeContext';
import { orderService } from '../../api/services/orderService';
import { returnService } from '../../api/services/returnService';
import { reviewService } from '../../api/services/reviewService';
import { notificationService } from '../../api/services/notificationService';
import { initials } from '../../utils/format';
import { colors, motion, radius } from '../../theme/tokens';

export const SELLER_SIDEBAR_WIDTH = 272;

type BadgeKey = 'orders' | 'returns' | 'reviews' | 'notifications';
type Badges = Partial<Record<BadgeKey, number>>;

const items: { to: string; label: string; icon: React.ReactNode; end?: boolean; badge?: BadgeKey; hint?: string }[] = [
  { to: '/seller', label: 'Dashboard', icon: <DashboardOutlined />, end: true },
  { to: '/seller/orders', label: 'Siparişler', icon: <ReceiptLongOutlined />, badge: 'orders', hint: 'hazırlanmayı bekleyen sipariş' },
  { to: '/seller/products', label: 'Ürünler', icon: <Inventory2Outlined /> },
  { to: '/seller/returns', label: 'İadeler', icon: <AssignmentReturnOutlined />, badge: 'returns', hint: 'yanıt bekleyen iade talebi' },
  { to: '/seller/reviews', label: 'Değerlendirmeler', icon: <RateReviewOutlined />, badge: 'reviews', hint: 'cevaplanmamış değerlendirme' },
  { to: '/seller/notifications', label: 'Bildirimler', icon: <NotificationsNoneOutlined />, badge: 'notifications', hint: 'okunmamış bildirim' },
  { to: '/seller/account', label: 'Satıcı Hesabım', icon: <ManageAccountsOutlined /> },
];

/** Menü rozetleri: gerçek verilerden "bekleyen iş" sayıları. Biri başarısız olursa diğerleri yine gösterilir. */
function useSellerBadges(): Badges {
  const [badges, setBadges] = useState<Badges>({});
  const { pathname } = useLocation();

  const load = useCallback(async () => {
    const [orders, returns, reviews, notifications] = await Promise.allSettled([
      orderService.getStoreOrders(),
      returnService.getStoreReturns(),
      reviewService.getStoreReviews(),
      notificationService.getSellerNotifications(),
    ]);
    const count = <T,>(r: PromiseSettledResult<T[]>, pred: (x: T) => boolean) =>
      r.status === 'fulfilled' ? r.value.filter(pred).length : undefined;
    setBadges({
      orders: count(orders, (o) => o.status === 'Hazırlanıyor'),
      returns: count(returns, (r) => r.status === 'Talep Alındı'),
      reviews: count(reviews, (r) => !r.reply),
      notifications: count(notifications, (n) => !n.read),
    });
  }, []);

  // sayfa değişince (örn. sipariş güncelleyip geri dönünce) ve canlı bildirim gelince tazele
  useEffect(() => {
    void load();
  }, [load, pathname]);
  useRealtimeEvent('notification', load);

  return badges;
}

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
  transition: `background-color ${motion.stateChange}`,
  '& svg': { fontSize: 20 },
  '&:hover': { bgcolor: colors.surfaceContainerLow },
  '&.active': { bgcolor: colors.primary, color: colors.onPrimary },
  '&.active .MuiChip-root': { bgcolor: colors.secondaryContainer, color: colors.onSecondaryContainer },
} as const;

export default function SellerSidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const badges = useSellerBadges();
  const fullName = user?.role === 'seller' ? `${user.firstName} ${user.lastName}` : 'Ahmet Yılmaz';

  return (
    <Box
      component="aside"
      sx={{
        width: SELLER_SIDEBAR_WIDTH,
        flexShrink: 0,
        height: '100vh',
        position: 'sticky',
        top: 0,
        display: { xs: 'none', md: 'flex' },
        flexDirection: 'column',
        bgcolor: colors.surfaceContainerLowest,
        borderRight: `1px solid ${colors.outlineVariant}`,
        p: 5,
      }}
    >
      <Box sx={{ px: 2, py: 2 }}>
        <BrandLogo to="/seller" subtitle="Yönetim Paneli" />
      </Box>
      <Box component="nav" sx={{ display: 'grid', gap: 1, mt: 8 }}>
        {items.map((i) => {
          const count = i.badge ? badges[i.badge] : undefined;
          return (
          <Box key={i.to} component={NavLink} to={i.to} end={i.end} sx={linkSx}>
            {i.icon}
            <Box sx={{ flex: 1 }}>{i.label}</Box>
            {!!count && (
              <Chip
                title={`${count} ${i.hint}`}
                label={count > 99 ? '99+' : count}
                size="small"
                sx={{ height: 20, fontSize: 11, bgcolor: colors.surfaceContainerHigh, color: colors.onSurfaceVariant }}
              />
            )}
          </Box>
          );
        })}
      </Box>

      <Box sx={{ mt: 'auto', display: 'grid', gap: 3 }}>
        <Divider />
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Box component={Link} to="/seller/account" sx={{ display: 'flex', alignItems: 'center', gap: 3, px: 2, flex: 1, minWidth: 0 }}>
          <Avatar sx={{ bgcolor: colors.primaryContainer, fontFamily: 'Manrope', fontWeight: 700, fontSize: 14 }}>
            {initials(fullName)}
          </Avatar>
          <Box>
            <Typography variant="subtitle1">{fullName}</Typography>
            <Typography variant="caption" color="text.secondary">
              Mağaza Yöneticisi
            </Typography>
          </Box>
        </Box>
        <Tooltip title="Çıkış Yap">
          <IconButton
            aria-label="Çıkış Yap"
            onClick={() => {
              logout();
              navigate('/login');
            }}
            sx={{ color: colors.error }}
          >
            <Logout />
          </IconButton>
        </Tooltip>
        </Box>
      </Box>
    </Box>
  );
}
