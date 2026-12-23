import { Box, Button, Divider, MenuItem, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography } from '@mui/material';
import { useState, useCallback } from 'react';
import { toast } from 'react-toastify';
import { Link } from 'react-router';
import { orderService } from '../../api/services/orderService';
import { useRealtimeEvent } from '../../context/RealtimeContext';
import { useAsync } from '../../hooks/useAsync';
import SellerTopbar from '../../components/layout/SellerTopbar';
import StatusChip from '../../components/common/StatusChip';
import PageLoader from '../../components/common/PageLoader';
import EmptyState from '../../components/common/EmptyState';
import ReceiptLongOutlined from '@mui/icons-material/ReceiptLongOutlined';
import ListPagination from '../../components/common/ListPagination';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import type { OrderStatus } from '../../types';
import { CARGO_COMPANIES, ORDER_STATUSES } from '../../utils/constants';
import { formatPrice, formatDate } from '../../utils/format';
import { colors } from '../../theme/tokens';

const PAGE_SIZE = 20;

export default function SellerOrdersPage() {
  const [filter, setFilter] = useState<OrderStatus | 'Tümü'>('Tümü');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const term = useDebouncedValue(search.trim());
  // filtre, arama ve sayfalama sunucuda
  const { data: result, setData, loading, reload } = useAsync(
    () => orderService.getStoreOrders({ status: filter, search: term || undefined, page, pageSize: PAGE_SIZE }),
    [filter, term, page],
  );
  const orders = result?.items ?? [];
  useRealtimeEvent('notification', useCallback((n) => n.type === 'order' && reload(), [reload]));
  const [selectedNo, setSelectedNo] = useState<string | null>(null);
  const [draft, setDraft] = useState<{ orderNo: string; status: OrderStatus } | null>(null);
  const [saving, setSaving] = useState(false);
  const [cargoCompany, setCargoCompany] = useState(CARGO_COMPANIES[0]!);
  const [trackingNo, setTrackingNo] = useState('');

  const visible = orders;
  const changeFilter = (f: OrderStatus | 'Tümü') => {
    setFilter(f);
    setPage(1);
  };
  const changeSearch = (s: string) => {
    setSearch(s);
    setPage(1);
  };

  const selected = orders.find((o) => o.orderNo === selectedNo) ?? orders[0];

  const newStatus = draft && draft.orderNo === selected?.orderNo ? draft.status : (selected?.status ?? 'Hazırlanıyor');
  const setNewStatus = (status: OrderStatus) => selected && setDraft({ orderNo: selected.orderNo, status });

  const needsCargo = newStatus === 'Kargoda' && selected?.status !== 'Kargoda';

  const saveStatus = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      const cargo = needsCargo ? { cargoCompany, trackingNo: trackingNo.trim() } : undefined;
      await orderService.updateStatus(selected.orderNo, newStatus, cargo);
      if (result) setData({ ...result, items: orders.map((o) => (o.orderNo === selected.orderNo ? { ...o, status: newStatus, ...cargo } : o)) });
      reload();   // sekme sayıları güncellensin
      setTrackingNo('');
      toast.success(`#${selected.orderNo} durumu güncellendi`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <SellerTopbar title="Sipariş Yönetimi" searchPlaceholder="Sipariş no veya müşteri..." onSearch={changeSearch} />
      <Box component="main" sx={{ p: { xs: 5, md: 8 }, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          {(['Tümü', ...ORDER_STATUSES] as const).map((f) => (
            <Button key={f} size="small" variant={filter === f ? 'contained' : 'outlined'} color={filter === f ? 'primary' : 'inherit'} onClick={() => changeFilter(f)}>
              {f} ({result?.counts?.[f] ?? 0})
            </Button>
          ))}
        </Box>

        {loading && !result ? (
          <PageLoader />
        ) : orders.length === 0 ? (
          <EmptyState icon={<ReceiptLongOutlined />} title="Sipariş bulunamadı" />
        ) : (
          <Box sx={{ display: 'grid', gap: 6, gridTemplateColumns: { xs: '1fr', lg: '1fr 360px' }, alignItems: 'start' }}>
            <Paper variant="outlined" component="section" sx={{ overflow: 'hidden' }}>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      {['Sipariş', 'Müşteri', 'Tarih', 'Tutar', 'Durum'].map((h) => (
                        <TableCell key={h}>{h}</TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {visible.map((o) => (
                      <TableRow
                        key={o.orderNo}
                        hover
                        selected={selected?.orderNo === o.orderNo}
                        onClick={() => setSelectedNo(o.orderNo)}
                        sx={{ cursor: 'pointer', '&.Mui-selected': { bgcolor: colors.surfaceContainerLow } }}
                      >
                        <TableCell sx={{ fontWeight: 600 }}>#{o.orderNo}</TableCell>
                        <TableCell>{o.customerName}</TableCell>
                        <TableCell>{formatDate(o.date)}</TableCell>
                        <TableCell className="tabular-nums" sx={{ fontWeight: 600 }}>
                          {formatPrice(o.total)}
                        </TableCell>
                        <TableCell>
                          <StatusChip status={o.status} />
                        </TableCell>
                      </TableRow>
                    ))}
                    {visible.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={5} sx={{ py: 8, textAlign: 'center', color: 'text.secondary' }}>
                          Sipariş bulunamadı
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
              <Box sx={{ p: 3, borderTop: `1px solid ${colors.outlineVariant}` }}>
                <ListPagination page={page} pageSize={PAGE_SIZE} total={result?.total ?? 0} onChange={setPage} unit="sipariş" />
              </Box>
            </Paper>

            {selected && (
              <Paper variant="outlined" component="aside" sx={{ p: 6, display: 'flex', flexDirection: 'column', gap: 4, position: { lg: 'sticky' }, top: { lg: 104 } }}>
                <Box>
                  <Typography variant="overline" color="text.secondary">
                    Seçili Sipariş
                  </Typography>
                  <Typography variant="h3" component="h2">
                    #{selected.orderNo}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {formatDate(selected.date)}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
                    Müşteri Bilgisi
                  </Typography>
                  <Typography variant="subtitle1">{selected.customerName}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {selected.customerEmail}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {selected.address}
                  </Typography>
                </Box>
                <Divider />
                <Box>
                  <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2 }}>
                    Sipariş İçeriği
                  </Typography>
                  <Box component="ul" sx={{ m: 0, pl: 5, display: 'grid', gap: 1 }}>
                    {selected.items.map((i) => (
                      <Typography component="li" variant="body2" key={i.listingId ?? i.productId}>
                        {i.name} ({i.quantity}x {formatPrice(i.unitPrice)})
                      </Typography>
                    ))}
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
                    <Typography variant="subtitle1">Toplam Tutar</Typography>
                    <Typography variant="h5" className="tabular-nums">
                      {formatPrice(selected.total)}
                    </Typography>
                  </Box>
                </Box>
                <Divider />
                <TextField select label="Sipariş Durumunu Güncelle" value={newStatus} onChange={(e) => setNewStatus(e.target.value as OrderStatus)}>
                  {ORDER_STATUSES.map((s) => (
                    <MenuItem key={s} value={s}>
                      {s}
                    </MenuItem>
                  ))}
                </TextField>
                {needsCargo && (
                  <>
                    <TextField select label="Kargo Firması" value={cargoCompany} onChange={(e) => setCargoCompany(e.target.value)}>
                      {CARGO_COMPANIES.map((c) => (
                        <MenuItem key={c} value={c}>
                          {c}
                        </MenuItem>
                      ))}
                    </TextField>
                    <TextField label="Takip Numarası" required value={trackingNo} onChange={(e) => setTrackingNo(e.target.value)} />
                  </>
                )}
                <Button variant="contained" size="large" onClick={saveStatus} loading={saving} disabled={newStatus === selected.status || (needsCargo && !trackingNo.trim())}>
                  Durumu Kaydet
                </Button>
                <Button component={Link} to={`/seller/orders/${selected.orderNo}`} color="primary">
                  Sipariş Detayını Gör
                </Button>
              </Paper>
            )}
          </Box>
        )}
      </Box>
    </>
  );
}
