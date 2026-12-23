import { Box, IconButton, Tooltip, Typography } from '@mui/material';
import AddPhotoAlternateOutlined from '@mui/icons-material/AddPhotoAlternateOutlined';
import Close from '@mui/icons-material/Close';
import StarBorder from '@mui/icons-material/StarBorder';
import { useEffect, useRef } from 'react';
import { toast } from 'react-toastify';
import { checkImage, IMAGE_ACCEPT } from '../../api/services/fileService';
import { MAX_PRODUCT_IMAGES, slotSrc, type ImageSlot } from '../../utils/productImages';
import { colors, radius } from '../../theme/tokens';

interface Props {
  value: ImageSlot[];
  onChange: (value: ImageSlot[]) => void;
  disabled?: boolean;
}

/**
 * En fazla 3 ürün görseli; ilk sıradaki kapak. Seçilen dosyalar yalnızca önizlenir,
 * ürün kaydedilirken bilgilerle birlikte tek istekte yüklenir.
 */
export default function ProductImagesField({ value, onChange, disabled }: Props) {
  // bileşen kaldırılınca önizleme URL'leri bellekte kalmasın
  const latest = useRef(value);
  useEffect(() => {
    latest.current = value;
  }, [value]);
  useEffect(() => () => latest.current.forEach((s) => s.kind === 'new' && URL.revokeObjectURL(s.preview)), []);

  const remaining = MAX_PRODUCT_IMAGES - value.length;

  const add = (files: FileList | null) => {
    if (!files?.length) return;
    const picked = [...files];
    if (picked.length > remaining) toast.warn(`En fazla ${MAX_PRODUCT_IMAGES} görsel ekleyebilirsiniz.`);
    const accepted: ImageSlot[] = [];
    for (const file of picked.slice(0, Math.max(remaining, 0))) {
      const error = checkImage(file);
      if (error) toast.error(`${file.name}: ${error}`);
      else accepted.push({ kind: 'new', file, preview: URL.createObjectURL(file) });
    }
    if (accepted.length) onChange([...value, ...accepted]);
  };

  const remove = (index: number) => {
    const slot = value[index];
    if (slot?.kind === 'new') URL.revokeObjectURL(slot.preview);
    onChange(value.filter((_, i) => i !== index));
  };

  const makeCover = (index: number) => onChange([value[index]!, ...value.filter((_, i) => i !== index)]);

  return (
    <Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: `repeat(${MAX_PRODUCT_IMAGES}, 1fr)`, gap: 3 }}>
        {value.map((slot, i) => (
          <Box
            key={slotSrc(slot)}
            sx={{
              position: 'relative',
              aspectRatio: '1 / 1',
              borderRadius: `${radius.md}px`,
              overflow: 'hidden',
              border: `2px solid ${i === 0 ? colors.primary : colors.outlineVariant}`,
            }}
          >
            <Box component="img" src={slotSrc(slot)} alt={i === 0 ? 'Kapak görseli' : `Görsel ${i + 1}`} sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            {i === 0 ? (
              <Typography variant="overline" sx={{ position: 'absolute', left: 6, bottom: 6, px: 1.5, borderRadius: 1, bgcolor: colors.primary, color: colors.onPrimary, lineHeight: 1.8 }}>
                Kapak
              </Typography>
            ) : (
              <Tooltip title="Kapak yap">
                <IconButton size="small" aria-label="Kapak yap" disabled={disabled} onClick={() => makeCover(i)} sx={{ position: 'absolute', left: 4, bottom: 4, bgcolor: 'rgba(255,255,255,.9)', '&:hover': { bgcolor: '#fff' } }}>
                  <StarBorder fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
            <Tooltip title="Kaldır">
              <IconButton size="small" aria-label="Görseli kaldır" disabled={disabled} onClick={() => remove(i)} sx={{ position: 'absolute', right: 4, top: 4, bgcolor: 'rgba(255,255,255,.9)', color: colors.error, '&:hover': { bgcolor: '#fff' } }}>
                <Close fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        ))}
        {remaining > 0 && (
          <Box
            component="label"
            sx={{
              aspectRatio: '1 / 1',
              borderRadius: `${radius.md}px`,
              border: `2px dashed ${colors.outlineVariant}`,
              bgcolor: colors.surfaceContainerLow,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 1,
              cursor: disabled ? 'default' : 'pointer',
              color: colors.onSurfaceVariant,
              textAlign: 'center',
              px: 1,
              '&:hover': { borderColor: disabled ? colors.outlineVariant : colors.primary },
            }}
          >
            <AddPhotoAlternateOutlined sx={{ color: colors.primary }} />
            <Typography variant="caption">{value.length === 0 ? 'Kapak görseli ekle' : 'Görsel ekle'}</Typography>
            <input
              hidden
              type="file"
              multiple
              accept={IMAGE_ACCEPT}
              disabled={disabled}
              onChange={(e) => {
                add(e.target.files);
                e.target.value = '';   // aynı dosya tekrar seçilebilsin
              }}
            />
          </Box>
        )}
      </Box>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2 }}>
        En fazla {MAX_PRODUCT_IMAGES} görsel · PNG, JPG veya WEBP, her biri en fazla 5 MB · İlk görsel kapak olur.
        Görseller ürünü kaydettiğinizde yüklenir.
      </Typography>
    </Box>
  );
}
