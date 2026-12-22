import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Paper, TextField, Tooltip, Typography } from '@mui/material';
import Add from '@mui/icons-material/Add';
import EditOutlined from '@mui/icons-material/EditOutlined';
import DeleteOutline from '@mui/icons-material/DeleteOutlineOutlined';
import Close from '@mui/icons-material/Close';
import { MaterialReactTable, useMaterialReactTable, type MRT_ColumnDef } from 'material-react-table';
import { MRT_Localization_TR } from 'material-react-table/locales/tr';
import AddPhotoAlternateOutlined from '@mui/icons-material/AddPhotoAlternateOutlined';
import { useMemo, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { toast } from 'react-toastify';
import { productService } from '../../api/services/productService';
import { useAsync } from '../../hooks/useAsync';
import AdminTopbar from '../../components/layout/AdminTopbar';
import StatusChip from '../../components/common/StatusChip';
import type { Category, Product } from '../../types';
import { categoryService } from '../../api/services/categoryService';
import CategoryPicker from '../../components/form/CategoryPicker';
import { resolveCategory, type CategoryValue } from '../../utils/category';
import { formatPrice } from '../../utils/format';
import { colors, radius } from '../../theme/tokens';
import { useImageUpload } from '../../hooks/useImageUpload';
import { IMAGE_ACCEPT } from '../../api/services/fileService';


export default function AdminProductsPage() {
  const navigate = useNavigate();
  const { data: products = [], setData, loading } = useAsync(() => productService.getSellerProducts());
  const [category, setCategory] = useState<Category | null>(null);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [toDelete, setToDelete] = useState<Product | null>(null);

  const visible = useMemo(() => {
    const q = search.toLocaleLowerCase('tr-TR');
    return products.filter(
      (p) => (!category || p.category === category) && (!q || p.name.toLocaleLowerCase('tr-TR').includes(q) || p.sku.toLowerCase().includes(q)),
    );
  }, [products, category, search]);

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
    data: visible,
    localization: MRT_Localization_TR,
    state: { isLoading: loading },
    enableRowActions: true,
    positionActionsColumn: 'last',
    displayColumnDefOptions: { 'mrt-row-actions': { header: 'İşlemler', size: 100 } },
    enableTopToolbar: false,
    enableColumnActions: false,
    enableDensityToggle: false,
    initialState: { pagination: { pageSize: 10, pageIndex: 0 } },
    muiTablePaperProps: { elevation: 0, sx: { border: `1px solid ${colors.outlineVariant}`, borderRadius: `${radius.lg}px`, overflow: 'hidden' } },
    muiTableHeadCellProps: { sx: { bgcolor: colors.surfaceContainerLow } },
    renderRowActions: ({ row }) => (
      <Box sx={{ display: 'flex', gap: 1 }}>
        <Tooltip title="Düzenle">
          <IconButton size="small" onClick={() => navigate(`/admin/products/${row.original.id}/edit`)}>
            <EditOutlined fontSize="small" />
          </IconButton>
        </Tooltip>
        <Tooltip title="Sil">
          <IconButton size="small" color="error" onClick={() => setToDelete(row.original)}>
            <DeleteOutline fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>
    ),
  });

  // Hızlı ekleme penceresindeki fotoğraf (seçilince SFTP'ye yüklenir)
  const [quickImage, setQuickImage] = useState('');
  // hızlı ekleme: mağaza türüne uygun kategori ağacı
  const { data: tree = [] } = useAsync(() => categoryService.getSellerTree(), []);
  const [quickCategory, setQuickCategory] = useState<CategoryValue>({ category: '', subCategory: '' });
  const quickValue = resolveCategory(tree, quickCategory);
  const { upload: uploadQuickImage, uploading } = useImageUpload('products', setQuickImage);

  const createProduct = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!quickImage) {
      toast.warn('Lütfen ürün fotoğrafı yükleyin');
      return;
    }
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const stock = Number(f.stock);
    const created = await productService.create({
      name: f.name!,
      brand: f.brand!,
      sku: f.sku!,
      category: quickValue.category,
      subCategory: quickValue.subCategory,
      price: Number(f.price),
      stock,
      image: quickImage,
      description: f.description!,
      rating: 0,
      reviewCount: 0,
      status: stock <= 5 ? 'Kritik Stok' : 'Yayında',
      freeShipping: true,
      shipsToday: false,
    });
    setData([created, ...products]);
    setDialogOpen(false);
    setQuickImage('');
    toast.success('Ürün kaydedildi');
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    await productService.remove(toDelete.id);
    setData(products.filter((p) => p.id !== toDelete.id));
    toast.info(`${toDelete.name} silindi`);
    setToDelete(null);
  };

  return (
    <>
      <AdminTopbar title="Ürün Yönetimi" searchPlaceholder="Ürün adı veya SKU ara..." onSearch={setSearch} />
      <Box component="main" sx={{ p: { xs: 5, md: 8 }, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
          {[null, ...new Set(products.map((p) => p.category))].map((c) => (
            <Button key={c ?? 'all'} size="small" variant={category === c ? 'contained' : 'outlined'} color={category === c ? 'primary' : 'inherit'} onClick={() => setCategory(c)}>
              {c ?? 'Tümü'}
            </Button>
          ))}
          <Typography variant="body2" color="text.secondary" sx={{ ml: 2 }}>
            {visible.length} ürün
          </Typography>
          <Button variant="contained" startIcon={<Add />} sx={{ ml: 'auto' }} onClick={() => setDialogOpen(true)}>
            Yeni Ürün Ekle
          </Button>
        </Box>

        <Box component="section">
          <MaterialReactTable table={table} />
        </Box>
      </Box>

      {/* Hızlı ürün ekleme */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth slotProps={{ paper: { sx: { borderRadius: `${radius.xl}px` } } }}>
        <Box component="form" onSubmit={createProduct}>
          <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Typography variant="h4" component="span">
              Yeni Ürün Ekle
            </Typography>
            <IconButton aria-label="Kapat" onClick={() => setDialogOpen(false)}>
              <Close />
            </IconButton>
          </DialogTitle>
          <DialogContent>
            <Paper elevation={0} sx={{ display: 'grid', gap: 4, gridTemplateColumns: '1fr 1fr', pt: 2 }}>
              <TextField name="name" label="Ürün Adı" required placeholder="Örn: Kablosuz Mekanik Klavye" sx={{ gridColumn: 'span 2' }} />
              <CategoryPicker tree={tree} value={quickValue} onChange={setQuickCategory} />
              <TextField name="brand" label="Marka" required placeholder="Örn: Nordic Audio" />
              <TextField name="sku" label="SKU Kodu" required placeholder="ALD-ELK-045" />
              <TextField name="price" label="Fiyat (₺)" type="number" required placeholder="1999" />
              <TextField name="stock" label="Stok Adedi" type="number" required placeholder="25" />
              <Button
                component="label"
                variant="outlined"
                color="inherit"
                loading={uploading}
                startIcon={quickImage ? <Box component="img" src={quickImage} alt="" sx={{ width: 32, height: 32, borderRadius: 1, objectFit: 'cover' }} /> : <AddPhotoAlternateOutlined />}
                sx={{ gridColumn: 'span 2', borderStyle: 'dashed', minHeight: 56, justifyContent: 'flex-start' }}
              >
                {quickImage ? 'Fotoğraf yüklendi · değiştirmek için tıklayın' : 'Ürün fotoğrafı yükleyin (JPG, PNG, WEBP · en fazla 5 MB)'}
                <input
                  hidden
                  type="file"
                  accept={IMAGE_ACCEPT}
                  onChange={(e) => {
                    void uploadQuickImage(e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />
              </Button>
              <TextField name="description" label="Açıklama" required multiline minRows={3} sx={{ gridColumn: 'span 2' }} />
            </Paper>
          </DialogContent>
          <DialogActions sx={{ px: 6, pb: 6 }}>
            <Button variant="outlined" color="inherit" onClick={() => setDialogOpen(false)}>
              Vazgeç
            </Button>
            <Button type="submit" variant="contained" disabled={uploading}>
              Ürünü Kaydet
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Dialog open={!!toDelete} onClose={() => setToDelete(null)}>
        <DialogTitle>Ürünü sil</DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            <strong>{toDelete?.name}</strong> ürününü silmek istediğinize emin misiniz?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 6, pb: 5 }}>
          <Button color="inherit" onClick={() => setToDelete(null)}>
            Vazgeç
          </Button>
          <Button variant="contained" color="error" onClick={confirmDelete}>
            Sil
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
