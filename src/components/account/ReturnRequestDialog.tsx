import { Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import { toast } from 'react-toastify';
import { returnService } from '../../api/services/returnService';
import type { OrderItem, ReturnReason } from '../../types';
import { RETURN_REASONS } from '../../utils/constants';

interface Props {
  orderNo: string;
  item: OrderItem | null;
  onClose: () => void;
}

export default function ReturnRequestDialog({ orderNo, item, onClose }: Props) {
  const [reason, setReason] = useState<ReturnReason>(RETURN_REASONS[0]!);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    if (!item) return;
    setSaving(true);
    try {
      await returnService.create({ orderNo, productId: item.productId, listingId: item.listingId, reason, note: note || undefined });
      toast.success('İade talebiniz alındı. Satıcı onayından sonra iade kodunuz e-postanıza gönderilecek.');
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={!!item} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>İade Talebi Oluştur</DialogTitle>
      <DialogContent sx={{ display: 'grid', gap: 5, pt: '8px !important' }}>
        <Typography variant="body2" color="text.secondary">
          <strong>{item?.name}</strong> için iade talebi oluşturuyorsunuz.
        </Typography>
        <TextField select label="İade Nedeni" value={reason} onChange={(e) => setReason(e.target.value as ReturnReason)}>
          {RETURN_REASONS.map((r) => (
            <MenuItem key={r} value={r}>{r}</MenuItem>
          ))}
        </TextField>
        <TextField label="Açıklama (isteğe bağlı)" multiline minRows={3} value={note} onChange={(e) => setNote(e.target.value)} />
      </DialogContent>
      <DialogActions sx={{ px: 6, pb: 5 }}>
        <Button color="inherit" onClick={onClose}>Vazgeç</Button>
        <Button variant="contained" onClick={submit} loading={saving}>Talebi Gönder</Button>
      </DialogActions>
    </Dialog>
  );
}
