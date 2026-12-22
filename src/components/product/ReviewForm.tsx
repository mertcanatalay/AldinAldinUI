import { Box, Button, Rating, TextField, Typography } from '@mui/material';
import { useState, type FormEvent } from 'react';
import { toast } from 'react-toastify';
import { reviewService } from '../../api/services/reviewService';
import type { Review } from '../../types';
import { colors, radius } from '../../theme/tokens';

/** Ürünü teslim almış müşterinin yorum formu (API teslim edilmemiş siparişte hata döner) */
export default function ReviewForm({ productId, onCreated }: { productId: string; onCreated: (r: Review) => void }) {
  const [rating, setRating] = useState<number | null>(5);
  const [comment, setComment] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!rating) return toast.warn('Lütfen puan verin');
    setSaving(true);
    try {
      onCreated(await reviewService.create(productId, rating, comment.trim()));
      setComment('');
      toast.success('Yorumunuz için teşekkürler');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box component="form" onSubmit={submit} sx={{ p: 4, borderRadius: `${radius.md}px`, border: `1px solid ${colors.outlineVariant}`, display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
        <Typography variant="subtitle1">Ürünü değerlendirin</Typography>
        <Rating value={rating} onChange={(_, v) => setRating(v)} />
      </Box>
      <TextField
        multiline
        minRows={2}
        required
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Ürün hakkındaki düşüncelerinizi paylaşın (en az 10 karakter)"
        slotProps={{ htmlInput: { minLength: 10, maxLength: 1000 } }}
      />
      <Button type="submit" variant="contained" disabled={saving} sx={{ alignSelf: 'flex-end' }}>
        Yorumu Gönder
      </Button>
    </Box>
  );
}
