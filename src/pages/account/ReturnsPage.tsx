import { Box, Button, Paper, Typography } from '@mui/material';
import AssignmentReturnOutlined from '@mui/icons-material/AssignmentReturnOutlined';
import { useState } from 'react';
import { Link } from 'react-router';
import { returnService } from '../../api/services/returnService';
import { useAsync } from '../../hooks/useAsync';
import PageTitle from '../../components/common/PageTitle';
import PageLoader from '../../components/common/PageLoader';
import EmptyState from '../../components/common/EmptyState';
import ListPagination from '../../components/common/ListPagination';
import StatusChip from '../../components/common/StatusChip';
import { formatPrice, formatDate } from '../../utils/format';
import { colors, radius } from '../../theme/tokens';

const PAGE_SIZE = 10;

export default function ReturnsPage() {
  const [page, setPage] = useState(1);
  const { data: result, loading } = useAsync(() => returnService.getMine({ page, pageSize: PAGE_SIZE }), [page]);
  const returns = result?.items ?? [];

  return (
    <>
      <PageTitle
        title="İade Taleplerim"
        action={<Button component={Link} to="/returns-policy" color="primary">İade koşulları</Button>}
      />
      {loading && !result ? (
        <PageLoader />
      ) : returns.length === 0 ? (
        <EmptyState
          icon={<AssignmentReturnOutlined />}
          title="İade talebiniz yok"
          description="Teslim edilen siparişlerinizin detay sayfasından iade talebi oluşturabilirsiniz."
          actionLabel="Siparişlerime Git"
          actionTo="/account/orders"
        />
      ) : (
        <Box sx={{ display: 'grid', gap: 4 }}>
          {returns.map((r) => (
            <Paper key={r.id} variant="outlined" sx={{ p: 5, display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
              <Box component="img" src={r.image} alt={r.productName} sx={{ width: 64, height: 64, borderRadius: `${radius.md}px`, objectFit: 'cover', bgcolor: colors.surfaceContainerLow }} />
              <Box sx={{ flex: 1, minWidth: 200 }}>
                <Typography variant="subtitle1">{r.productName}</Typography>
                <Typography variant="body2" color="text.secondary">
                  <Link to={`/account/orders/${r.orderNo}`} style={{ color: colors.primary }}>#{r.orderNo}</Link> · {r.reason} · {formatDate(r.createdAt)}
                </Typography>
              </Box>
              <Typography variant="h6" className="tabular-nums">{formatPrice(r.amount)}</Typography>
              <StatusChip status={r.status} />
            </Paper>
          ))}
          <ListPagination page={page} pageSize={PAGE_SIZE} total={result?.total ?? 0} onChange={setPage} unit="talep" />
        </Box>
      )}
    </>
  );
}
