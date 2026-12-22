import { Alert, Box, Button, Checkbox, CircularProgress, FormControlLabel, MenuItem, TextField, Typography } from '@mui/material';
import ArrowBack from '@mui/icons-material/ArrowBack';
import CloudUploadOutlined from '@mui/icons-material/CloudUploadOutlined';
import AddPhotoAlternateOutlined from '@mui/icons-material/AddPhotoAlternateOutlined';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { productService } from '../../api/services/productService';
import { useAsync } from '../../hooks/useAsync';
import { useImageUpload } from '../../hooks/useImageUpload';
import { IMAGE_ACCEPT } from '../../api/services/fileService';
import AdminTopbar from '../../components/layout/AdminTopbar';
import SectionCard from '../../components/common/SectionCard';
import PageLoader from '../../components/common/PageLoader';
import type { Category, Product, ProductStatus } from '../../types';
import { CATEGORIES } from '../../utils/constants';
import { colors, radius } from '../../theme/tokens';

const SUB_CATEGORIES: Record<Category, string[]> = {
  Elektronik: ['Kablosuz Kulaklıklar', 'Akıllı Saatler', 'Ses Sistemleri'],
  'Ev & Yaşam': ['Mutfak', 'Aydınlatma', 'Dekorasyon'],
  Giyim: ['Ayakkabı', 'Dış Giyim', 'Spor'],
  Aksesuar: ['Çanta', 'Cüzdan', 'Takı'],
};

const COLOR_OPTIONS = [
  { name: 'Orman Yeşili', hex: '#2F4A3A' },
  { name: 'Koyu Lacivert', hex: '#142850' },
  { name: 'Krem', hex: '#EDE4D3' },
];

type FormState = {
  name: string;
  sku: string;
  brand: string;
  description: string;
  price: string;
  oldPrice: string;
  vat: string;
  stock: string;
  criticalStock: string;
  category: Category;
  subCategory: string;
  colors: string[];
  image: string;
  status: ProductStatus;
  freeShipping: boolean;
  featured: boolean;
};

const empty: FormState = {
  name: '',
  sku: '',
  brand: '',
  description: '',
  price: '',
  oldPrice: '',
  vat: '20',
  stock: '',
  criticalStock: '5',
  category: 'Elektronik',
  subCategory: SUB_CATEGORIES.Elektronik[0]!,
  colors: [],
  image: '',
  status: 'Yayında',
  freeShipping: true,
  featured: false,
};

const fromProduct = (p: Product): FormState => ({
  ...empty,
  name: p.name,
  sku: p.sku,
  brand: p.brand,
  description: p.description,
  price: String(p.price),
  oldPrice: p.oldPrice ? String(p.oldPrice) : '',
  stock: String(p.stock),
  category: p.category,
  subCategory: SUB_CATEGORIES[p.category][0]!,
  colors: p.colors?.map((c) => c.name) ?? [],
  image: p.image,
  status: p.status,
  freeShipping: p.freeShipping,
});

export default function ProductFormPage() {
  const { id } = useParams();
  const { data: product, loading } = useAsync(() => (id ? productService.getById(id) : Promise.resolve(undefined)), [id]);
  const ready = !id || !loading;
  // key: ürün değişince veya yüklenince form state'i baştan kurulur
  return <ProductForm key={`${id ?? 'new'}-${ready}`} id={id} loading={!ready} initial={id && product ? fromProduct(product) : empty} />;
}

function ProductForm({ id, initial, loading }: { id?: string; initial: FormState; loading: boolean }) {
  const isEdit = !!id;
  const navigate = useNavigate();
  const [form, setForm] = useState<FormState>(initial);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((f) => ({ ...f, [key]: value }));

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload: Omit<Product, 'id'> = {
      name: form.name,
      sku: form.sku,
      brand: form.brand,
      description: form.description,
      price: Number(form.price),
      oldPrice: form.oldPrice ? Number(form.oldPrice) : undefined,
      stock: Number(form.stock),
      category: form.category,
      colors: COLOR_OPTIONS.filter((c) => form.colors.includes(c.name)),
      image: form.image || '/images/products/kulaklik.png',
      status: form.status,
      freeShipping: form.freeShipping,
      shipsToday: false,
      rating: 0,
      reviewCount: 0,
    };
    try {
      if (id) await productService.update(id, payload);
      else await productService.create(payload);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } finally {
      setSaving(false);
    }
  };

  // Seçilen fotoğraf hemen SFTP'ye yüklenir; formda yüklenen dosyanın url'i tutulur
  const { upload: onImage, uploading } = useImageUpload('products', (url) => set('image', url));

  return (
    <>
      <AdminTopbar title="Ürün Yükleme ve Güncelleme" searchPlaceholder="Ürün veya SKU ara..." />
      <Box component="main" sx={{ p: { xs: 5, md: 8 }, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
          <Button component={Link} to="/admin/products" startIcon={<ArrowBack />} color="inherit">
            Ürünlere Dön
          </Button>
          <Box sx={{ ml: 'auto', display: 'flex', p: 1, borderRadius: `${radius.full}px`, bgcolor: colors.surfaceContainerHigh }}>
            <Button size="small" variant={isEdit ? 'contained' : 'text'} color="primary" disabled={!isEdit} sx={{ minHeight: 32 }}>
              Ürün Güncelle
            </Button>
            <Button size="small" variant={!isEdit ? 'contained' : 'text'} color="primary" onClick={() => navigate('/admin/products/new')} sx={{ minHeight: 32 }}>
              Yeni Ürün Yükle
            </Button>
          </Box>
        </Box>

        {saved && <Alert severity="success">Değişiklikler kaydedildi</Alert>}

        {loading ? (
          <PageLoader />
        ) : (
          <Box component="form" onSubmit={onSubmit} sx={{ display: 'grid', gap: 6, gridTemplateColumns: { xs: '1fr', lg: '2fr 1fr' }, alignItems: 'start' }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <SectionCard title="Temel Bilgiler">
                <Box sx={{ display: 'grid', gap: 4, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
                  <TextField label="Ürün Adı" required value={form.name} onChange={(e) => set('name', e.target.value)} sx={{ gridColumn: { sm: 'span 2' } }} />
                  <TextField label="SKU Kodu" required value={form.sku} onChange={(e) => set('sku', e.target.value)} />
                  <TextField label="Marka" value={form.brand} onChange={(e) => set('brand', e.target.value)} />
                  <TextField label="Ürün Açıklaması" multiline minRows={4} value={form.description} onChange={(e) => set('description', e.target.value)} sx={{ gridColumn: { sm: 'span 2' } }} />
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
                  <TextField
                    label="Ana Kategori"
                    select
                    value={form.category}
                    onChange={(e) => {
                      const c = e.target.value as Category;
                      setForm((f) => ({ ...f, category: c, subCategory: SUB_CATEGORIES[c][0]! }));
                    }}
                  >
                    {CATEGORIES.map((c) => (
                      <MenuItem key={c} value={c}>{c}</MenuItem>
                    ))}
                  </TextField>
                  <TextField label="Alt Kategori" select value={form.subCategory} onChange={(e) => set('subCategory', e.target.value)}>
                    {SUB_CATEGORIES[form.category].map((c) => (
                      <MenuItem key={c} value={c}>{c}</MenuItem>
                    ))}
                  </TextField>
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
                <Box
                  component="label"
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 1,
                    p: 6,
                    cursor: 'pointer',
                    textAlign: 'center',
                    borderRadius: `${radius.md}px`,
                    border: `2px dashed ${colors.outlineVariant}`,
                    bgcolor: colors.surfaceContainerLow,
                    '&:hover': { borderColor: colors.primary },
                  }}
                >
                  {uploading ? <CircularProgress size={32} /> : <CloudUploadOutlined sx={{ fontSize: 32, color: colors.primary }} />}
                  <Typography variant="subtitle1">{uploading ? 'Yükleniyor...' : 'Görsel yüklemek için tıklayın'}</Typography>
                  <Typography variant="caption" color="text.secondary">PNG, JPG veya WEBP, en fazla 5 MB</Typography>
                  <input
                    hidden
                    type="file"
                    accept={IMAGE_ACCEPT}
                    disabled={uploading}
                    onChange={(e) => {
                      void onImage(e.target.files?.[0]);
                      e.target.value = '';   // aynı dosya tekrar seçilebilsin
                    }}
                  />
                </Box>
                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 3, mt: 4 }}>
                  {form.image ? (
                    <Box sx={{ position: 'relative', borderRadius: `${radius.md}px`, overflow: 'hidden', border: `2px solid ${colors.primary}` }}>
                      <Box component="img" src={form.image} alt="Kapak görseli" sx={{ width: '100%', aspectRatio: '1 / 1', objectFit: 'cover' }} />
                      <Typography variant="overline" sx={{ position: 'absolute', left: 6, bottom: 6, px: 1.5, borderRadius: 1, bgcolor: colors.primary, color: colors.onPrimary }}>
                        Kapak
                      </Typography>
                    </Box>
                  ) : null}
                  {[0, 1].map((i) => (
                    <Box key={i} sx={{ aspectRatio: '1 / 1', borderRadius: `${radius.md}px`, border: `1px dashed ${colors.outlineVariant}`, display: 'grid', placeItems: 'center', color: colors.outline }}>
                      <AddPhotoAlternateOutlined />
                    </Box>
                  ))}
                </Box>
              </SectionCard>

              <SectionCard title="Yayın Durumu">
                <TextField label="Görünürlük" select value={form.status} onChange={(e) => set('status', e.target.value as ProductStatus)}>
                  {(['Yayında', 'Taslak', 'Arşivlendi'] as ProductStatus[]).map((s) => (
                    <MenuItem key={s} value={s}>{s}</MenuItem>
                  ))}
                </TextField>
                <FormControlLabel sx={{ display: 'flex', mt: 3 }} control={<Checkbox checked={form.freeShipping} onChange={(e) => set('freeShipping', e.target.checked)} />} label="Ücretsiz Kargo" />
                <FormControlLabel sx={{ display: 'flex' }} control={<Checkbox checked={form.featured} onChange={(e) => set('featured', e.target.checked)} />} label="Öne Çıkanlarda Göster" />
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 5 }}>
                  <Button type="submit" variant="contained" size="large" loading={saving} disabled={uploading}>
                    {isEdit ? 'Ürünü Güncelle' : 'Ürünü Yükle'}
                  </Button>
                  <Button component={Link} to="/admin/products" color="inherit">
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
