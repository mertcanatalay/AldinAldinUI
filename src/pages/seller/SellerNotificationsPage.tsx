import { useCallback, useState } from 'react';
import { Box, Button, Paper, Typography } from '@mui/material';
import NotificationsNoneOutlined from '@mui/icons-material/NotificationsNoneOutlined';
import ShoppingBagOutlined from '@mui/icons-material/ShoppingBagOutlined';
import Inventory2Outlined from '@mui/icons-material/Inventory2Outlined';
import RateReviewOutlined from '@mui/icons-material/RateReviewOutlined';
import AssignmentReturnOutlined from '@mui/icons-material/AssignmentReturnOutlined';
import InfoOutlined from '@mui/icons-material/InfoOutlined';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { notificationService } from '../../api/services/notificationService';
import { useRealtimeEvent } from '../../context/RealtimeContext';
import { useAsync } from '../../hooks/useAsync';
import SellerTopbar from '../../components/layout/SellerTopbar';
import PageLoader from '../../components/common/PageLoader';
import ListPagination from '../../components/common/ListPagination';
import EmptyState from '../../components/common/EmptyState';
import type { NotificationType } from '../../types';
import { colors, radius } from '../../theme/tokens';
import { formatDate } from '../../utils/format';

const ICONS: Record<NotificationType, ReactNode> = {
  order: <ShoppingBagOutlined />,
  stock: <Inventory2Outlined />,
  review: <RateReviewOutlined />,
  return: <AssignmentReturnOutlined />,
  system: <InfoOutlined />,
};

/**
 * Eski bildirimler satıcı paneli /admin altındayken oluşturuldu; onları güncel /seller adreslerine çevirir.
 * (Eski stok uyarısı linki /admin/products/{id} hiç var olmayan bir sayfaydı -> düzenleme sayfası.)
 */
const sellerLink = (link?: string | null) =>
  link
    ?.replace(/^\/admin\/products\/([^/]+)$/, '/seller/products/$1/edit')
    .replace(/^\/admin(?=\/|$)/, '/seller') || undefined;

const PAGE_SIZE = 20;

export default function SellerNotificationsPage() {
  const [page, setPage] = useState(1);
  const { data: result, setData, loading, reload } = useAsync(
    () => notificationService.getSellerNotifications({ page, pageSize: PAGE_SIZE }),
    [page],
  );
  const items = result?.items ?? [];
  const unread = result?.counts?.['Okunmamış'] ?? 0;
  // yeni bildirim gelince liste ve okunmamış sayısı sunucudan tazelenir
  useRealtimeEvent('notification', useCallback(() => reload(), [reload]));

  const markAllRead = async () => {
    await notificationService.markAllRead();
    if (result) setData({ ...result, items: items.map((n) => ({ ...n, read: true })), counts: { ...result.counts, Okunmamış: 0 } });
  };

  return (
    <>
      <SellerTopbar title="Bildirimler" />
      <Box component="main" sx={{ p: { xs: 5, md: 8 }, display: 'flex', flexDirection: 'column', gap: 6, maxWidth: 880 }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Typography variant="body2" color="text.secondary">{unread > 0 ? `${unread} okunmamış bildirim` : 'Tüm bildirimler okundu'}</Typography>
          <Button sx={{ ml: 'auto' }} onClick={markAllRead} disabled={unread === 0}>Tümünü okundu işaretle</Button>
        </Box>
        {loading && !result ? (
          <PageLoader />
        ) : items.length === 0 ? (
          <EmptyState icon={<NotificationsNoneOutlined />} title="Bildiriminiz yok" />
        ) : (
          <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
            {items.map((n, i) => (
              <Box
                key={n.id}
                component={n.link ? Link : 'div'}
                to={sellerLink(n.link)}
                onClick={() => !n.read && result && setData({ ...result, items: items.map((x) => (x.id === n.id ? { ...x, read: true } : x)) })}
                sx={{
                  display: 'flex',
                  gap: 4,
                  p: 5,
                  borderTop: i ? `1px solid ${colors.outlineVariant}` : 0,
                  bgcolor: n.read ? 'transparent' : colors.surfaceContainerLow,
                  '&:hover': n.link ? { bgcolor: colors.surfaceContainerHigh } : undefined,
                }}
              >
                <Box sx={{ width: 40, height: 40, flexShrink: 0, borderRadius: `${radius.md}px`, display: 'grid', placeItems: 'center', bgcolor: colors.surfaceContainerLowest, color: colors.primary, border: `1px solid ${colors.outlineVariant}` }}>
                  {ICONS[n.type]}
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="subtitle1">{n.title}</Typography>
                  <Typography variant="body2" color="text.secondary">{n.message}</Typography>
                  <Typography variant="caption" color="text.secondary">{formatDate(n.date, true)}</Typography>
                </Box>
                {!n.read && <Box aria-label="Okunmadı" sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: colors.secondary, mt: 2 }} />}
              </Box>
            ))}
          </Paper>
        )}
        <ListPagination page={page} pageSize={PAGE_SIZE} total={result?.total ?? 0} onChange={setPage} unit="bildirim" />
      </Box>
    </>
  );
}
