import { Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Paper, TextField, Tooltip, Typography } from '@mui/material';
import Add from '@mui/icons-material/Add';
import CreditCardOutlined from '@mui/icons-material/CreditCardOutlined';
import DeleteOutline from '@mui/icons-material/DeleteOutlineOutlined';
import LockOutlined from '@mui/icons-material/LockOutlined';
import { useState, type FormEvent } from 'react';
import { toast } from 'react-toastify';
import { paymentService } from '../../api/services/paymentService';
import { useAsync } from '../../hooks/useAsync';
import PageTitle from '../../components/common/PageTitle';
import PageLoader from '../../components/common/PageLoader';
import EmptyState from '../../components/common/EmptyState';
import { colors, radius } from '../../theme/tokens';

const formatCardNumber = (v: string) => v.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
const formatExpiry = (v: string) => v.replace(/\D/g, '').slice(0, 4).replace(/(\d{2})(?=\d)/, '$1/');

export default function PaymentMethodsPage() {
  const { data: cards = [], setData, loading } = useAsync(() => paymentService.getCards());
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ holder: '', number: '', expiry: '', cvc: '' });
  const [saving, setSaving] = useState(false);

  const add = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const card = await paymentService.addCard(form);
      setData([...cards, card]);
      toast.success('Kartınız kaydedildi');
      setOpen(false);
      setForm({ holder: '', number: '', expiry: '', cvc: '' });
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    await paymentService.removeCard(id);
    setData(cards.filter((c) => c.id !== id));
    toast.info('Kart silindi');
  };

  const makeDefault = async (id: string) => {
    await paymentService.setDefault(id);
    setData(cards.map((c) => ({ ...c, isDefault: c.id === id })));
  };

  return (
    <>
      <PageTitle title="Kayıtlı Kartlarım" action={<Button variant="contained" startIcon={<Add />} onClick={() => setOpen(true)}>Yeni Kart Ekle</Button>} />
      {loading ? (
        <PageLoader />
      ) : cards.length === 0 ? (
        <EmptyState icon={<CreditCardOutlined />} title="Kayıtlı kartınız yok" description="Kartınızı kaydederek sonraki alışverişlerinizi daha hızlı tamamlayabilirsiniz." />
      ) : (
        <Box sx={{ display: 'grid', gap: 4, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
          {cards.map((c) => (
            <Paper key={c.id} variant="outlined" sx={{ p: 5, display: 'flex', flexDirection: 'column', gap: 4, borderColor: c.isDefault ? colors.primary : undefined }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                <Box sx={{ width: 48, height: 32, borderRadius: `${radius.sm}px`, bgcolor: colors.primary, color: colors.onPrimary, display: 'grid', placeItems: 'center', fontSize: 11, fontWeight: 800, fontFamily: 'Manrope' }}>
                  {c.brand.toUpperCase()}
                </Box>
                <Typography variant="h6" className="tabular-nums" sx={{ letterSpacing: 2 }}>•••• {c.last4}</Typography>
                {c.isDefault && <Chip size="small" label="Varsayılan" sx={{ ml: 'auto', bgcolor: colors.successContainer, color: colors.success }} />}
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="caption" color="text.secondary">Kart Sahibi · Son Kullanma</Typography>
                  <Typography variant="subtitle1">{c.holder} · {c.expiry}</Typography>
                </Box>
                {!c.isDefault && <Button size="small" onClick={() => makeDefault(c.id)}>Varsayılan Yap</Button>}
                <Tooltip title="Kartı sil">
                  <IconButton size="small" aria-label="Kartı sil" onClick={() => remove(c.id)}>
                    <DeleteOutline fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Box>
            </Paper>
          ))}
        </Box>
      )}

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="xs">
        <Box component="form" onSubmit={add}>
          <DialogTitle>Yeni Kart Ekle</DialogTitle>
          <DialogContent sx={{ display: 'grid', gap: 4, pt: '8px !important' }}>
            <TextField label="Kart Üzerindeki İsim" required value={form.holder} onChange={(e) => setForm({ ...form, holder: e.target.value })} autoComplete="cc-name" />
            <TextField label="Kart Numarası" required value={form.number} onChange={(e) => setForm({ ...form, number: formatCardNumber(e.target.value) })} autoComplete="cc-number" slotProps={{ htmlInput: { inputMode: 'numeric', minLength: 19 } }} />
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }}>
              <TextField label="AA/YY" required value={form.expiry} onChange={(e) => setForm({ ...form, expiry: formatExpiry(e.target.value) })} autoComplete="cc-exp" slotProps={{ htmlInput: { inputMode: 'numeric', minLength: 5 } }} />
              <TextField label="CVC" required type="password" value={form.cvc} onChange={(e) => setForm({ ...form, cvc: e.target.value.replace(/\D/g, '').slice(0, 4) })} autoComplete="cc-csc" slotProps={{ htmlInput: { inputMode: 'numeric', minLength: 3 } }} />
            </Box>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <LockOutlined sx={{ fontSize: 14 }} /> Kart bilgileriniz ödeme kuruluşu tarafından saklanır, AldinAldin'de tutulmaz.
            </Typography>
          </DialogContent>
          <DialogActions sx={{ px: 6, pb: 5 }}>
            <Button color="inherit" onClick={() => setOpen(false)}>Vazgeç</Button>
            <Button type="submit" variant="contained" loading={saving}>Kartı Kaydet</Button>
          </DialogActions>
        </Box>
      </Dialog>
    </>
  );
}
