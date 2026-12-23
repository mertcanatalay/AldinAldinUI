import { toast } from 'react-toastify';
import { Alert, Box, Button, Checkbox, FormControlLabel, MenuItem, TextField, Typography } from '@mui/material';
import ArrowBack from '@mui/icons-material/ArrowBack';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { productService } from '../../api/services/productService';
import { useAsync } from '../../hooks/useAsync';
import SellerTopbar from '../../components/layout/SellerTopbar';
import SectionCard from '../../components/common/SectionCard';
import PageLoader from '../../components/common/PageLoader';
import type { CategoryNode, Product, ProductStatus } from '../../types';
import { categoryService } from '../../api/services/categoryService';
import CategoryPicker from '../../components/form/CategoryPicker';
import ProductImagesField from '../../components/form/ProductImagesField';
import { slotsFromProduct, type ImageSlot } from '../../utils/productImages';
import { resolveCategory } from '../../utils/category';
import CatalogSearchDialog from '../../components/seller/CatalogSearchDialog';
import { colors, radius } from '../../theme/tokens';

const COLOR_OPTIONS = [
  { name: 'Orman Yeşili', hex: '#2F4A3A' },
  { name: 'Koyu Lacivert', hex: '#142850' },
  { name: 'Krem', hex: '#EDE4D3' },
];

type FormState = {
  name: string;
  sku: string;
  barcode: string;
  brand: string;
  description: string;
  price: string;
  oldPrice: string;
  vat: string;
  stock: string;
  criticalStock: string;
  category: string;
  subCategory: string;
  colors: string[];
  images: ImageSlot[];
  status: ProductStatus;
  freeShipping: boolean;
  shipsToday: boolean;
  featured: boolean;
};

const empty: FormState = {
  name: '',
  sku: '',
  barcode: '',
  brand: '',
  description: '',
  price: '',
  oldPrice: '',
  vat: '20',
  stock: '',
  criticalStock: '5',
  category: '',
  subCategory: '',
  colors: [],
  images: [],
  status: 'Yayında',
  freeShipping: true,
  shipsToday: false,
  featured: false,
};

const fromProduct = (p: Product): FormState => ({
  ...empty,
  name: p.name,
  sku: p.sku,
  barcode: p.barcode ?? '',
  brand: p.brand,
  description: p.description,
  price: String(p.price),
  oldPrice: p.oldPrice ? String(p.oldPrice) : '',
  stock: String(p.stock),
  category: p.category,
  subCategory: p.subCategory ?? '',
  colors: p.colors?.map((c) => c.name) ?? [],
  images: slotsFromProduct(p.images, p.image),
  status: p.status,
  freeShipping: p.freeShipping,
  shipsToday: p.shipsToday,
});

export default function ProductFormPage() {
  const { id } = useParams();
  // satıcının kendi teklifiyle (başka satıcının öne çıkan fiyatı değil)
  const { data: product, loading } = useAsync(() => (id ? productService.getSellerProduct(id) : Promise.resolve(undefined)), [id]);
  const { data: tree, error: treeError } = useAsync(() => categoryService.getSellerTree(), []);
  const ready = (!id || !loading) && !!tree;
  if (treeError) return <Alert severity="error" sx={{ m: 6 }}>Kategoriler yüklenemedi. Sayfayı yenileyin.</Alert>;
  const base = id && product ? fromProduct(product) : empty;
  // kategori, mağaza türünün izin verdiği ağaçtan seçilir (eski ürünlerde ilk uygun seçenek gelir)
  const initial = tree ? { ...base, ...resolveCategory(tree, base) } : base;
  // key: ürün değişince veya yüklenince form state'i baştan kurulur
  // katalog sahibi başka mağazaysa yalnızca teklif (fiyat/stok/SKU/durum/kargo) düzenlenir
  const catalogLocked = !!id && product?.canEditCatalog === false;
  return (
    <ProductForm
      key={`${id ?? 'new'}-${ready}`}
      id={id}
      loading={!ready}
      tree={tree ?? []}
      initial={catalogLocked ? base : initial}
      catalogLocked={catalogLocked}
      offerCount={product?.offerCount ?? 0}
    />
  );
}

function ProductForm({ id, initial, loading, tree, catalogLocked, offerCount }: {
  id?: string; initial: FormState; loading: boolean; tree: CategoryNode[]; catalogLocked: boolean; offerCount: number;
}) {
  const isEdit = !!id;
  const navigate = useNavigate();
  const [form, setForm] = useState<FormState>(initial);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [catalogOpen, setCatalogOpen] = useState(false);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((f) => ({ ...f, [key]: value }));

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      name: form.name,
      sku: form.sku,
      barcode: form.barcode.trim() || null,
      brand: form.brand,
      description: form.description,
      price: Number(form.price),
      oldPrice: form.oldPrice ? Number(form.oldPrice) : undefined,
      stock: Number(form.stock),
      category: form.category,
      subCategory: form.subCategory,
      colors: COLOR_OPTIONS.filter((c) => form.colors.includes(c.name)),
      status: form.status,
      freeShipping: form.freeShipping,
      shipsToday: form.shipsToday,
      rating: 0,
      reviewCount: 0,
    };
    try {
      const saved = await productService.save(id, payload, form.images);
      form.images.forEach((s) => s.kind === 'new' && URL.revokeObjectURL(s.preview));
      if (!id) {
        toast.success(`${saved.name} ürünü eklendi`);
        navigate('/seller/products');
        return;
      }
      // kaydedilen görseller artık üründe: önizlemeler yerine kalıcı adresleri tut
      setForm((f) => ({ ...f, images: slotsFromProduct(saved.images, saved.image) }));
      toast.success('Değişiklikler kaydedildi');
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <SellerTopbar title="Ürün Yükleme ve Güncelleme" searchPlaceholder="Ürün veya SKU ara..." />
      <Box component="main" sx={{ p: { xs: 5, md: 8 }, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
          <Button component={Link} to="/seller/products" startIcon={<ArrowBack />} color="inherit">
            Ürünlere Dön
          </Button>
          <Box sx={{ ml: 'auto', display: 'flex', p: 1, borderRadius: `${radius.full}px`, bgcolor: colors.surfaceContainerHigh }}>
            <Button size="small" variant={isEdit ? 'contained' : 'text'} color="primary" disabled={!isEdit} sx={{ minHeight: 32 }}>
              Ürün Güncelle
            </Button>
            <Button size="small" variant={!isEdit ? 'contained' : 'text'} color="primary" onClick={() => navigate('/seller/products/new')} sx={{ minHeight: 32 }}>
              Yeni Ürün Yükle
            </Button>
          </Box>
        </Box>

        {saved && <Alert severity="success">Değişiklikler kaydedildi</Alert>}
        {!isEdit && (
          <Alert
            severity="info"
            action={<Button color="inherit" size="small" onClick={() => setCatalogOpen(true)}>Katalogda Ara</Button>}
          >
            Ürün katalogda zaten olabilir. Varsa yeni ürün açmak yerine kendi fiyat ve stoğunuzla teklif verin.
          </Alert>
        )}
        <CatalogSearchDialog
          open={catalogOpen}
          onClose={() => setCatalogOpen(false)}
          onCreateNew={() => setCatalogOpen(false)}
          onListed={() => navigate('/seller/products')}
        />
        {catalogLocked && (
          <Alert severity="info">
            Bu ürünün katalog bilgilerini (ad, marka, açıklama, kategori, görseller) ürünü kataloğa ekleyen mağaza yönetir.
            Siz kendi teklifinizi güncelleyebilirsiniz: fiyat, stok, stok kodu, yayın durumu ve kargo.
          </Alert>
        )}
        {isEdit && offerCount > 1 && (
          <Alert severity="warning" variant="outlined">
            Bu ürünü sizinle birlikte {offerCount} satıcı satıyor. Müşteriler en uygun teklifi öne çıkmış olarak görür.
          </Alert>
        )}

        {loading ? (
          <PageLoader />
        ) : (
          <Box component="form" onSubmit={onSubmit} sx={{ display: 'grid', gap: 6, gridTemplateColumns: { xs: '1fr', lg: '2fr 1fr' }, alignItems: 'start' }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <SectionCard title="Temel Bilgiler">
                <Box sx={{ display: 'grid', gap: 4, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
                  <TextField label="Ürün Adı" required disabled={catalogLocked} value={form.name} onChange={(e) => set('name', e.target.value)} sx={{ gridColumn: { sm: 'span 2' } }} />
                  <TextField label="SKU Kodu" required value={form.sku} onChange={(e) => set('sku', e.target.value)} helperText="Mağazanıza özel stok kodu" />
                  <TextField
                    label="Barkod / GTIN"
                    disabled={catalogLocked}
                    value={form.barcode}
                    onChange={(e) => set('barcode', e.target.value)}
                    helperText="Diğer satıcıların aynı ürünü bulmasını sağlar"
                    slotProps={{ htmlInput: { maxLength: 50 } }}
                  />
                  <TextField label="Marka" required disabled={catalogLocked} value={form.brand} onChange={(e) => set('brand', e.target.value)} />
                  <TextField label="Ürün Açıklaması" required disabled={catalogLocked} multiline minRows={4} value={form.description} onChange={(e) => set('description', e.target.value)} sx={{ gridColumn: { sm: 'span 2' } }} />
                </Box>
              </SectionCard>

              <SectionCard title="Fiyatlandırma ve Stok">
                <Box sx={{ display: 'grid', gap: 4, gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' } }}>
                  <TextField label="Satış Fiyatı (₺)" type="number" required value={form.price} onChange={(e) => set('price', e.target.value)} />
                  <TextField label="İndirim Öncesi (₺)" type="number" value={form.oldPrice} onChange={(e) => set('oldPrice', e.target.value)} />
                  <TextField label="KDV Oranı" select value={form.vat} onChange={(e) => set('vat', e.target.value)}>
                    {['20', '10', '1'].map((v) => (
                      <MenuItem key={v} value={v}>%{v}</MenuItem>
                    ))}
                  </TextField>
                  <TextField label="Stok Adedi" type="number" required value={form.stock} onChange={(e) => set('stock', e.target.value)} />
                  <TextField label="Kritik Stok Sınırı" type="number" value={form.criticalStock} onChange={(e) => set('criticalStock', e.target.value)} />
                </Box>
              </SectionCard>

              <SectionCard title="Kategori ve Varyantlar">
                <Box sx={{ display: 'grid', gap: 4, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
                  {catalogLocked ? (
                    <>
                      <TextField label="Ana Kategori" disabled value={form.category} />
                      <TextField label="Alt Kategori" disabled value={form.subCategory} />
                    </>
                  ) : (
                    <CategoryPicker
                      tree={tree}
                      value={{ category: form.category, subCategory: form.subCategory }}
                      onChange={(v) => setForm((f) => ({ ...f, ...v }))}
                    />
                  )}
                </Box>
                <Typography variant="subtitle2" color="text.secondary" sx={{ mt: 5, mb: 2 }}>
                  Renk Seçenekleri
                </Typography>
                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                  {COLOR_OPTIONS.map((c) => {
                    const active = form.colors.includes(c.name);
                    return (
                      <Button
                        key={c.name}
                        size="small"
                        variant={active ? 'contained' : 'outlined'}
                        color={active ? 'primary' : 'inherit'}
                        disabled={catalogLocked}
                        startIcon={<Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: c.hex, border: `1px solid ${colors.outlineVariant}` }} />}
                        onClick={() => set('colors', active ? form.colors.filter((x) => x !== c.name) : [...form.colors, c.name])}
                      >
                        {c.name}
                      </Button>
                    );
                  })}
                </Box>
              </SectionCard>
            </Box>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 6, position: { lg: 'sticky' }, top: { lg: 104 } }}>
              <SectionCard title="Ürün Görselleri">
                <ProductImagesField value={form.images} onChange={(images) => set('images', images)} disabled={saving || catalogLocked} />
              </SectionCard>

              <SectionCard title="Yayın Durumu">
                <TextField label="Görünürlük" select value={form.status} onChange={(e) => set('status', e.target.value as ProductStatus)}>
                  {(['Yayında', 'Taslak', 'Arşivlendi'] as ProductStatus[]).map((s) => (
                    <MenuItem key={s} value={s}>{s}</MenuItem>
                  ))}
                </TextField>
                <FormControlLabel sx={{ display: 'flex', mt: 3 }} control={<Checkbox checked={form.freeShipping} onChange={(e) => set('freeShipping', e.target.checked)} />} label="Ücretsiz Kargo" />
                <FormControlLabel sx={{ display: 'flex' }} control={<Checkbox checked={form.shipsToday} onChange={(e) => set('shipsToday', e.target.checked)} />} label="Bugün Kargoda" />
                <FormControlLabel sx={{ display: 'flex' }} control={<Checkbox checked={form.featured} onChange={(e) => set('featured', e.target.checked)} />} label="Öne Çıkanlarda Göster" />
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 5 }}>
                  <Button type="submit" variant="contained" size="large" loading={saving}>
                    {isEdit ? 'Ürünü Güncelle' : 'Ürünü Yükle'}
                  </Button>
                  <Button component={Link} to="/seller/products" color="inherit">
                    İptal Et
                  </Button>
                </Box>
              </SectionCard>
            </Box>
          </Box>
        )}
      </Box>
    </>
  );
}
