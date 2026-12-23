import { Box, Button, Paper, Rating, TextField, Typography } from '@mui/material';
import RateReviewOutlined from '@mui/icons-material/RateReviewOutlined';
import { useState } from 'react';
import { toast } from 'react-toastify';
import { reviewService } from '../../api/services/reviewService';
import { useAsync } from '../../hooks/useAsync';
import SellerTopbar from '../../components/layout/SellerTopbar';
import PageLoader from '../../components/common/PageLoader';
import EmptyState from '../../components/common/EmptyState';
import type { ProductReview } from '../../types';
import { colors, radius } from '../../theme/tokens';
import { formatDate } from '../../utils/format';

type Filter = 'Tümü' | 'Yanıt Bekleyen' | 'Düşük Puanlı';
const FILTERS: Filter[] = ['Tümü', 'Yanıt Bekleyen', 'Düşük Puanlı'];

function ReviewCard({ review, onReplied }: { review: ProductReview; onReplied: (reply: string) => void }) {
  const [reply, setReply] = useState('');
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const send = async () => {
    setSaving(true);
    try {
      await reviewService.reply(review.id, reply);
      onReplied(reply);
      toast.success('Yanıtınız yayınlandı');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Paper variant="outlined" sx={{ p: 5, display: 'grid', gap: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
        <Box component="img" src={review.image} alt="" sx={{ width: 48, height: 48, borderRadius: `${radius.md}px`, objectFit: 'cover', bgcolor: colors.surfaceContainerLow }} />
        <Box sx={{ flex: 1, minWidth: 200 }}>
          <Typography variant="subtitle1">{review.productName}</Typography>
          <Typography variant="caption" color="text.secondary">{review.author} · {formatDate(review.date)}</Typography>
        </Box>
        <Rating value={review.rating} readOnly size="small" />
      </Box>
      <Typography variant="body1">{review.comment}</Typography>
      {review.reply ? (
        <Box sx={{ p: 4, borderRadius: `${radius.md}px`, bgcolor: colors.surfaceContainerLow, borderLeft: `3px solid ${colors.primary}` }}>
          <Typography variant="caption" color="text.secondary">Satıcı yanıtı</Typography>
          <Typography variant="body2">{review.reply}</Typography>
        </Box>
      ) : open ? (
        <Box sx={{ display: 'grid', gap: 3 }}>
          <TextField label="Yanıtınız" multiline minRows={2} value={reply} onChange={(e) => setReply(e.target.value)} autoFocus />
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
            <Button color="inherit" onClick={() => setOpen(false)}>Vazgeç</Button>
            <Button variant="contained" onClick={send} loading={saving} disabled={!reply.trim()}>Yanıtla</Button>
          </Box>
        </Box>
      ) : (
        <Button onClick={() => setOpen(true)} sx={{ justifySelf: 'start' }}>Yanıt Yaz</Button>
      )}
    </Paper>
  );
}

export default function SellerReviewsPage() {
  const { data: reviews = [], setData, loading } = useAsync(() => reviewService.getStoreReviews());
  const [filter, setFilter] = useState<Filter>('Tümü');

  const visible = reviews.filter((r) => (filter === 'Yanıt Bekleyen' ? !r.reply : filter === 'Düşük Puanlı' ? r.rating <= 3 : true));
  const average = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;

  return (
    <>
      <SellerTopbar title="Değerlendirmeler" />
      <Box component="main" sx={{ p: { xs: 5, md: 8 }, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
          {FILTERS.map((f) => (
            <Button key={f} size="small" variant={filter === f ? 'contained' : 'outlined'} color={filter === f ? 'primary' : 'inherit'} onClick={() => setFilter(f)}>
              {f}
            </Button>
          ))}
          {reviews.length > 0 && (
            <Box sx={{ ml: 'auto', display: 'flex', alignItems: 'center', gap: 2 }}>
              <Rating value={average} precision={0.1} readOnly size="small" />
              <Typography variant="subtitle1" className="tabular-nums">{average.toFixed(1)}</Typography>
              <Typography variant="body2" color="text.secondary">({reviews.length} değerlendirme)</Typography>
            </Box>
          )}
        </Box>
        {loading ? (
          <PageLoader />
        ) : visible.length === 0 ? (
          <EmptyState icon={<RateReviewOutlined />} title="Değerlendirme bulunamadı" />
        ) : (
          <Box sx={{ display: 'grid', gap: 4 }}>
            {visible.map((r) => (
              <ReviewCard key={r.id} review={r} onReplied={(reply) => setData(reviews.map((x) => (x.id === r.id ? { ...x, reply } : x)))} />
            ))}
          </Box>
        )}
      </Box>
    </>
  );
}
