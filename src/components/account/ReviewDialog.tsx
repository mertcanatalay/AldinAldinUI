import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Rating, TextField, Typography } from '@mui/material';
import { useEffect, useState, type FormEvent } from 'react';
import { toast } from 'react-toastify';
import { reviewService } from '../../api/services/reviewService';
import type { OrderItem } from '../../types';
import { colors, radius } from '../../theme/tokens';

interface Props {
  /** Değerlendirilecek sipariş kalemi; null ise pencere kapalı */
  item: OrderItem | null;
  onClose: () => void;
  onReviewed: (productId: string) => void;
}

/** Siparişlerim > sipariş detayında, teslim alınmış ürün için puan + yorum penceresi */
export default function ReviewDialog({ item, onClose, onReviewed }: Props) {
  const [rating, setRating] = useState<number | null>(5);
  const [comment, setComment] = useState('');
  const [saving, setSaving] = useState(false);

  // her açılışta formu sıfırla
  useEffect(() => {
    if (item) {
      setRating(5);
      setComment('');
    }
  }, [item]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!item) return;
    if (!rating) return toast.warn('Lütfen puan verin');
    setSaving(true);
    try {
      await reviewService.create(item.productId, rating, comment.trim());
      toast.success('Değerlendirmeniz için teşekkürler');
      onReviewed(item.productId);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={!!item} onClose={saving ? undefined : onClose} fullWidth maxWidth="sm" slotProps={{ paper: { component: 'form', onSubmit: submit } as object }}>
      <DialogTitle>Ürünü Değerlendir</DialogTitle>
      <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
        {item && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <Box component="img" src={item.image} alt={item.name} sx={{ width: 56, height: 56, borderRadius: `${radius.md}px`, objectFit: 'cover', bgcolor: colors.surfaceContainerLow }} />
            <Typography variant="subtitle1">{item.name}</Typography>
          </Box>
        )}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          <Typography variant="body2" color="text.secondary">Puanınız</Typography>
          <Rating size="large" value={rating} onChange={(_, v) => setRating(v)} />
        </Box>
        <TextField
          multiline
          minRows={4}
          required
          autoFocus
          label="Yorumunuz"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Ürün hakkındaki düşüncelerinizi paylaşın (en az 10 karakter)"
          slotProps={{ htmlInput: { minLength: 10, maxLength: 1000 } }}
          helperText={`${comment.length}/1000`}
        />
      </DialogContent>
      <DialogActions sx={{ px: 6, pb: 5 }}>
        <Button color="inherit" onClick={onClose} disabled={saving}>Vazgeç</Button>
        <Button type="submit" variant="contained" loading={saving}>Gönder</Button>
      </DialogActions>
    </Dialog>
  );
}
