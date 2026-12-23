import {
  Alert, Box, Button, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, IconButton,
  InputAdornment, TextField, Typography,
} from '@mui/material';
import Close from '@mui/icons-material/Close';
import Search from '@mui/icons-material/Search';
import ArrowBack from '@mui/icons-material/ArrowBack';
import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { toast } from 'react-toastify';
import { productService } from '../../api/services/productService';
import type { CatalogMatch, Product } from '../../types';
import { formatPrice } from '../../utils/format';
import { colors, radius } from '../../theme/tokens';

interface Props {
  open: boolean;
  onClose: () => void;
  /** Katalogda bulunamadı: yeni katalog ürünü oluşturma akışına geç */
  onCreateNew: () => void;
  /** Mevcut ürüne teklif verildi */
  onListed?: (product: Product) => void;
}

/**
 * Satıcı "Ürün Ekle" ilk adımı: ürün katalogda varsa yeni ürün açmak yerine kendi fiyat ve stoğuyla teklif verir.
 * Böylece aynı ürün katalogda tek kart olarak kalır, yorumlar ve puan bölünmez.
 */import BarcodeScanButton from '../form/BarcodeScanButton';

export default function CatalogSearchDialog({ open, onClose, onCreateNew, onListed }: Props) {
  const [q, setQ] = useState('');
  const [results, setResults] = useState<CatalogMatch[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [selected, setSelected] = useState<CatalogMatch | null>(null);

  // her açılışta sıfırla
  useEffect(() => {
    if (open) {
      setQ('');
      setResults(null);
      setSelected(null);
    }
  }, [open]);

  // yazarken kısa gecikmeyle ara
  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) {
      setResults(null);
      return;
    }
    let active = true;
    setSearching(true);
    const t = setTimeout(() => {
      productService
        .searchCatalog(term)
        .then((r) => active && setResults(r))
        .catch(() => active && setResults([]))
        .finally(() => active && setSearching(false));
    }, 300);
    return () => {
      active = false;
      clearTimeout(t);
    };
  }, [q]);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth slotProps={{ paper: { sx: { borderRadius: `${radius.xl}px` } } }}>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        {selected && (
          <IconButton aria-label="Geri" onClick={() => setSelected(null)}>
            <ArrowBack />
          </IconButton>
        )}
        <Typography variant="h4" component="span" sx={{ flex: 1 }}>
          {selected ? 'Bu Ürünü Sat' : 'Ürün Ekle'}
        </Typography>
        <IconButton aria-label="Kapat" onClick={onClose}>
          <Close />
        </IconButton>
      </DialogTitle>

      {selected ? (
        <OfferForm
          product={selected}
          onCancel={() => setSelected(null)}
          onDone={(p) => {
            onListed?.(p);
            onClose();
          }}
        />
      ) : (
        <>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <Typography variant="body2" color="text.secondary">
              Satmak istediğiniz ürün katalogda olabilir. Barkod, ürün adı veya marka ile arayın; varsa yalnızca kendi fiyat ve stok
              bilginizi girerek satışa başlayın.
            </Typography>
            <TextField
              autoFocus
              fullWidth
              placeholder="Barkod, ürün adı veya marka"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              slotProps={{ input: { startAdornment: <InputAdornment position="start"><Search /></InputAdornment>, endAdornment: <BarcodeScanButton onDetected={setQ} /> } }}
            />

            {searching && <Typography variant="body2" color="text.secondary">Aranıyor…</Typography>}
            {!searching && results?.length === 0 && (
              <Alert severity="info">Katalogda eşleşen ürün bulunamadı. Yeni ürün olarak ekleyebilirsiniz.</Alert>
            )}

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, maxHeight: 360, overflowY: 'auto' }}>
              {(results ?? []).map((m) => (
                <Box
                  key={m.id}
                  sx={{ display: 'flex', alignItems: 'center', gap: 3, p: 3, borderRadius: `${radius.md}px`, border: `1px solid ${colors.outlineVariant}` }}
                >
                  <Box component="img" src={m.image} alt={m.name} sx={{ width: 56, height: 56, borderRadius: `${radius.md}px`, objectFit: 'cover', bgcolor: colors.surfaceContainerLow }} />
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="subtitle2" noWrap>{m.name}</Typography>
                    <Typography variant="caption" color="text.secondary" component="div">
                      {[m.brand, m.subCategory ?? m.category, m.barcode && `Barkod: ${m.barcode}`].filter(Boolean).join(' · ')}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {m.offerCount > 0 ? `${m.offerCount} satıcı · en düşük ${formatPrice(m.lowestPrice ?? 0)}` : 'Şu an satan yok'}
                    </Typography>
                  </Box>
                  {m.alreadySelling ? (
                    <Button size="small" component={Link} to={`/seller/products/${m.id}/edit`} onClick={onClose}>
                      Zaten satıyorsunuz
                    </Button>
                  ) : (
                    <Button size="small" variant="contained" onClick={() => setSelected(m)}>
                      Bu ürünü sat
                    </Button>
                  )}
                </Box>
              ))}
            </Box>
          </DialogContent>
          <DialogActions sx={{ px: 6, pb: 6, justifyContent: 'space-between' }}>
            <Typography variant="body2" color="text.secondary">Aradığınız ürün yok mu?</Typography>
            <Button variant="outlined" onClick={onCreateNew}>
              Yeni ürün oluştur
            </Button>
          </DialogActions>
        </>
      )}
    </Dialog>
  );
}

/** Mevcut katalog ürününe teklif: yalnızca satıcıya özel alanlar */
function OfferForm({ product, onCancel, onDone }: { product: CatalogMatch; onCancel: () => void; onDone: (p: Product) => void }) {
  const [freeShipping, setFreeShipping] = useState(true);
  const [shipsToday, setShipsToday] = useState(false);
  const [saving, setSaving] = useState(false);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setSaving(true);
    try {
      const created = await productService.createListing({
        productId: product.id,
        sku: f.sku!.trim(),
        price: Number(f.price),
        oldPrice: f.oldPrice ? Number(f.oldPrice) : undefined,
        stock: Number(f.stock),
        status: 'Yayında',
        freeShipping,
        shipsToday,
      });
      toast.success(`${product.name} satışa açıldı`);
      onDone(created);
    } catch {
      // hata mesajını axios interceptor gösterir
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box component="form" onSubmit={submit}>
      <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          <Box component="img" src={product.image} alt={product.name} sx={{ width: 64, height: 64, borderRadius: `${radius.md}px`, objectFit: 'cover', bgcolor: colors.surfaceContainerLow }} />
          <Box>
            <Typography variant="subtitle1">{product.name}</Typography>
            <Typography variant="caption" color="text.secondary">
              {product.offerCount > 0 ? `${product.offerCount} satıcı · en düşük ${formatPrice(product.lowestPrice ?? 0)}` : 'Şu an satan yok'}
            </Typography>
          </Box>
        </Box>
        <Alert severity="info" variant="outlined">
          Ürün adı, görseller ve açıklama katalogdan gelir. Siz yalnızca kendi teklifinizi belirlersiniz.
        </Alert>
        <Box sx={{ display: 'grid', gap: 4, gridTemplateColumns: '1fr 1fr' }}>
          <TextField name="sku" label="Stok Kodu (SKU)" required autoFocus helperText="Mağazanıza özel" />
          <TextField name="stock" label="Stok Adedi" type="number" required slotProps={{ htmlInput: { min: 0 } }} />
          <TextField name="price" label="Satış Fiyatı (₺)" type="number" required slotProps={{ htmlInput: { min: 0.01, step: 0.01 } }} />
          <TextField name="oldPrice" label="İndirim Öncesi (₺)" type="number" slotProps={{ htmlInput: { min: 0.01, step: 0.01 } }} />
        </Box>
        <Box>
          <FormControlLabel control={<Checkbox checked={freeShipping} onChange={(e) => setFreeShipping(e.target.checked)} />} label="Ücretsiz Kargo" />
          <FormControlLabel control={<Checkbox checked={shipsToday} onChange={(e) => setShipsToday(e.target.checked)} />} label="Bugün Kargoda" />
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 6, pb: 6 }}>
        <Button color="inherit" onClick={onCancel} disabled={saving}>Geri</Button>
        <Button type="submit" variant="contained" loading={saving}>Satışa Aç</Button>
      </DialogActions>
    </Box>
  );
}
