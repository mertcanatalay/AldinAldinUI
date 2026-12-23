import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Tooltip, Typography } from '@mui/material';
import EditOutlined from '@mui/icons-material/EditOutlined';
import DeleteOutline from '@mui/icons-material/DeleteOutlineOutlined';
import { MaterialReactTable, useMaterialReactTable, type MRT_ColumnDef, type MRT_PaginationState } from 'material-react-table';
import { MRT_Localization_TR } from 'material-react-table/locales/tr';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { toast } from 'react-toastify';
import { productService } from '../../api/services/productService';
import { useAsync } from '../../hooks/useAsync';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import SellerTopbar from '../../components/layout/SellerTopbar';
import StatusChip from '../../components/common/StatusChip';
import type { Category, Product } from '../../types';
import { formatPrice } from '../../utils/format';
import { colors, radius } from '../../theme/tokens';


export default function SellerProductsPage() {
  const navigate = useNavigate();
  const [category, setCategory] = useState<Category | null>(null);
  const [search, setSearch] = useState('');
  const [pagination, setPagination] = useState<MRT_PaginationState>({ pageIndex: 0, pageSize: 10 });
  const term = useDebouncedValue(search.trim());
  // kategori, arama ve sayfalama sunucuda
  const { data: result, loading, reload } = useAsync(
    () => productService.getSellerProducts({ category, search: term || undefined, page: pagination.pageIndex + 1, pageSize: pagination.pageSize }),
    [category, term, pagination.pageIndex, pagination.pageSize],
  );
  const products = result?.items ?? [];
  const categories = Object.keys(result?.counts ?? {}).filter((c) => c !== 'Tümü').sort((a, b) => a.localeCompare(b, 'tr'));
  const resetPage = () => setPagination((p) => ({ ...p, pageIndex: 0 }));
  const changeCategory = (c: Category | null) => {
    setCategory(c);
    resetPage();
  };
  const changeSearch = (s: string) => {
    setSearch(s);
    resetPage();
  };
  const [toDelete, setToDelete] = useState<Product | null>(null);


  const columns = useMemo<MRT_ColumnDef<Product>[]>(
    () => [
      {
        accessorKey: 'name',
        header: 'Ürün',
        size: 300,
        Cell: ({ row }) => (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
            <Box component="img" src={row.original.image} alt={row.original.name} sx={{ width: 44, height: 44, borderRadius: `${radius.sm}px`, objectFit: 'cover' }} />
            <Typography variant="subtitle1">{row.original.name}</Typography>
          </Box>
        ),
      },
      { accessorKey: 'sku', header: 'SKU', size: 120 },
      { id: 'category', accessorFn: (p) => (p.subCategory ? `${p.category} › ${p.subCategory}` : p.category), header: 'Kategori', size: 180 },
      {
        accessorKey: 'price',
        header: 'Fiyat',
        size: 100,
        Cell: ({ cell }) => <span className="tabular-nums" style={{ fontWeight: 600 }}>{formatPrice(cell.getValue<number>())}</span>,
      },
      {
        accessorKey: 'stock',
        header: 'Stok',
        size: 90,
        Cell: ({ cell }) => <span className="tabular-nums">{cell.getValue<number>()} adet</span>,
      },
      {
        accessorKey: 'status',
        header: 'Durum',
        size: 120,
        Cell: ({ row }) => <StatusChip status={row.original.status} />,
      },
    ],
    [],
  );

  const table = useMaterialReactTable({
    columns,
    data: products,
    localization: MRT_Localization_TR,
    // sayfalama sunucuda: tablo yalnızca o sayfanın satırlarını alır
    manualPagination: true,
    rowCount: result?.total ?? 0,
    onPaginationChange: setPagination,
    state: { isLoading: loading && !result, showProgressBars: loading && !!result, pagination },
    muiPaginationProps: { rowsPerPageOptions: [10, 20, 50] },
    enableRowActions: true,
    positionActionsColumn: 'last',
    displayColumnDefOptions: { 'mrt-row-actions': { header: 'İşlemler', size: 100 } },
    enableTopToolbar: false,
    enableColumnActions: false,
    enableDensityToggle: false,
    muiTablePaperProps: { elevation: 0, sx: { border: `1px solid ${colors.outlineVariant}`, borderRadius: `${radius.lg}px`, overflow: 'hidden' } },
    muiTableHeadCellProps: { sx: { bgcolor: colors.surfaceContainerLow } },
    renderRowActions: ({ row }) => (
      <Box sx={{ display: 'flex', gap: 1 }}>
        <Tooltip title="Düzenle">
          <IconButton size="small" onClick={() => navigate(`/seller/products/${row.original.id}/edit`)}>
            <EditOutlined fontSize="small" />
          </IconButton>
        </Tooltip>
        <Tooltip title="Satıştan kaldır">
          <IconButton size="small" color="error" onClick={() => setToDelete(row.original)}>
            <DeleteOutline fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>
    ),
  });

  const confirmDelete = async () => {
    if (!toDelete) return;
    await productService.remove(toDelete.id);
    reload();
    toast.info(`${toDelete.name} satıştan kaldırıldı`);
    setToDelete(null);
  };

  return (
    <>
      <SellerTopbar title="Ürün Yönetimi" searchPlaceholder="Ürün adı veya SKU ara..." onSearch={changeSearch} />
      <Box component="main" sx={{ p: { xs: 5, md: 8 }, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
          {[null, ...categories].map((c) => (
            <Button key={c ?? 'all'} size="small" variant={category === c ? 'contained' : 'outlined'} color={category === c ? 'primary' : 'inherit'} onClick={() => changeCategory(c)}>
              {c ?? 'Tümü'} ({result?.counts?.[c ?? 'Tümü'] ?? 0})
            </Button>
          ))}
        </Box>

        <Box component="section">
          <MaterialReactTable table={table} />
        </Box>
      </Box>

      <Dialog open={!!toDelete} onClose={() => setToDelete(null)}>
        <DialogTitle>Ürünü satıştan kaldır</DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            <strong>{toDelete?.name}</strong> ürününü mağazanızda satmayı bırakmak istediğinize emin misiniz?
          </Typography>
          {(toDelete?.offerCount ?? 0) > 1 && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
              Ürünü başka satıcılar da sattığı için katalogda kalmaya devam edecek; yalnızca sizin teklifiniz kaldırılır.
            </Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 6, pb: 5 }}>
          <Button color="inherit" onClick={() => setToDelete(null)}>
            Vazgeç
          </Button>
          <Button variant="contained" color="error" onClick={confirmDelete}>
            Satıştan Kaldır
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
