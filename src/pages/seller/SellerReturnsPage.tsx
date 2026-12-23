import { Box, Button, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import AssignmentReturnOutlined from '@mui/icons-material/AssignmentReturnOutlined';
import { useState } from 'react';
import { Link } from 'react-router';
import { toast } from 'react-toastify';
import { returnService } from '../../api/services/returnService';
import { useAsync } from '../../hooks/useAsync';
import SellerTopbar from '../../components/layout/SellerTopbar';
import PageLoader from '../../components/common/PageLoader';
import ListPagination from '../../components/common/ListPagination';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import EmptyState from '../../components/common/EmptyState';
import StatusChip from '../../components/common/StatusChip';
import type { ReturnStatus } from '../../types';
import { RETURN_STATUSES } from '../../utils/constants';
import { formatPrice, formatDate } from '../../utils/format';
import { colors, radius } from '../../theme/tokens';

/** Bir durumdan sonra yapılabilecek işlemler */
const NEXT_ACTIONS: Partial<Record<ReturnStatus, { label: string; status: ReturnStatus; color: 'primary' | 'error' | 'success' }[]>> = {
  'Talep Alındı': [
    { label: 'Onayla', status: 'Onaylandı', color: 'primary' },
    { label: 'Reddet', status: 'Reddedildi', color: 'error' },
  ],
  Onaylandı: [{ label: 'Ücreti İade Et', status: 'İade Edildi', color: 'success' }],
};

const PAGE_SIZE = 20;

export default function SellerReturnsPage() {
  const [filter, setFilter] = useState<ReturnStatus | 'Tümü'>('Tümü');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const term = useDebouncedValue(search.trim());
  const [busyId, setBusyId] = useState<string | null>(null);
  // filtre, arama ve sayfalama sunucuda
  const { data: result, loading, reload } = useAsync(
    () => returnService.getStoreReturns({ status: filter, search: term || undefined, page, pageSize: PAGE_SIZE }),
    [filter, term, page],
  );
  const visible = result?.items ?? [];
  const changeFilter = (f: ReturnStatus | 'Tümü') => {
    setFilter(f);
    setPage(1);
  };
  const changeSearch = (s: string) => {
    setSearch(s);
    setPage(1);
  };

  const update = async (id: string, status: ReturnStatus) => {
    setBusyId(id);
    try {
      await returnService.updateStatus(id, status);
      reload();   // liste ve sekme sayıları sunucudan güncel gelsin
      toast.success(`İade talebi: ${status}`);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <SellerTopbar title="İade Talepleri" searchPlaceholder="Sipariş no, müşteri veya ürün..." onSearch={changeSearch} />
      <Box component="main" sx={{ p: { xs: 5, md: 8 }, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          {(['Tümü', ...RETURN_STATUSES] as const).map((f) => (
            <Button key={f} size="small" variant={filter === f ? 'contained' : 'outlined'} color={filter === f ? 'primary' : 'inherit'} onClick={() => changeFilter(f)}>
              {f} ({result?.counts?.[f] ?? 0})
            </Button>
          ))}
        </Box>
        {loading && !result ? (
          <PageLoader />
        ) : visible.length === 0 ? (
          <EmptyState icon={<AssignmentReturnOutlined />} title="İade talebi bulunamadı" />
        ) : (
          <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    {['Ürün', 'Sipariş', 'Müşteri', 'Neden', 'Tutar', 'Durum', ''].map((h) => (
                      <TableCell key={h}>{h}</TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {visible.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                          <Box component="img" src={r.image} alt="" sx={{ width: 40, height: 40, borderRadius: `${radius.sm}px`, objectFit: 'cover', bgcolor: colors.surfaceContainerLow }} />
                          <Typography variant="subtitle2">{r.productName}</Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography component={Link} to={`/seller/orders/${r.orderNo}`} variant="subtitle2" sx={{ color: colors.primary }}>#{r.orderNo}</Typography>
                        <Typography variant="caption" color="text.secondary" component="div">{formatDate(r.createdAt)}</Typography>
                      </TableCell>
                      <TableCell>{r.customerName}</TableCell>
                      <TableCell>
                        {r.reason}
                        {r.note && <Typography variant="caption" color="text.secondary" component="div">"{r.note}"</Typography>}
                      </TableCell>
                      <TableCell className="tabular-nums" sx={{ fontWeight: 600 }}>{formatPrice(r.amount)}</TableCell>
                      <TableCell><StatusChip status={r.status} /></TableCell>
                      <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                        {NEXT_ACTIONS[r.status]?.map((a) => (
                          <Button key={a.status} size="small" color={a.color} loading={busyId === r.id} onClick={() => update(r.id, a.status)}>
                            {a.label}
                          </Button>
                        ))}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            <Box sx={{ p: 3, borderTop: `1px solid ${colors.outlineVariant}` }}>
              <ListPagination page={page} pageSize={PAGE_SIZE} total={result?.total ?? 0} onChange={setPage} unit="talep" />
            </Box>
          </Paper>
        )}
      </Box>
    </>
  );
}
