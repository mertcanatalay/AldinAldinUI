import { Chip } from '@mui/material';
import type { OrderStatus, ProductStatus, ReturnStatus } from '../../types';
import { colors } from '../../theme/tokens';

type Status = OrderStatus | ProductStatus | ReturnStatus;

const palette: Record<Status, { bg: string; fg: string }> = {
  Hazırlanıyor: { bg: '#FFE6CC', fg: colors.onSecondaryContainer },
  Kargoda: { bg: '#DCE3F9', fg: colors.primaryContainer },
  'Teslim Edildi': { bg: colors.successContainer, fg: colors.success },
  İptal: { bg: colors.errorContainer, fg: colors.onErrorContainer },
  Yayında: { bg: colors.successContainer, fg: colors.success },
  'Kritik Stok': { bg: '#FFE6CC', fg: colors.onSecondaryContainer },
  Tükeniyor: { bg: colors.errorContainer, fg: colors.onErrorContainer },
  Taslak: { bg: colors.surfaceContainerHigh, fg: colors.onSurfaceVariant },
  Arşivlendi: { bg: colors.surfaceContainerHigh, fg: colors.onSurfaceVariant },
  'Talep Alındı': { bg: '#FFE6CC', fg: colors.onSecondaryContainer },
  Onaylandı: { bg: '#DCE3F9', fg: colors.primaryContainer },
  Reddedildi: { bg: colors.errorContainer, fg: colors.onErrorContainer },
  'İade Edildi': { bg: colors.successContainer, fg: colors.success },
};

export default function StatusChip({ status, size = 'small' }: { status: Status; size?: 'small' | 'medium' }) {
  const c = palette[status];
  return <Chip label={status} size={size} sx={{ bgcolor: c.bg, color: c.fg, fontSize: 12 }} />;
}
