import { Alert, Box, Button, Checkbox, Divider, FormControlLabel, MenuItem, Paper, TextField, Typography } from '@mui/material';
import HomeOutlined from '@mui/icons-material/HomeOutlined';
import WorkOutline from '@mui/icons-material/WorkOutlineOutlined';
import LocationOnOutlined from '@mui/icons-material/LocationOnOutlined';
import { useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router';
import { addressService } from '../../api/services/addressService';
import PageTitle from '../../components/common/PageTitle';
import type { AddressType } from '../../types';
import { CITIES } from '../../utils/constants';
import { colors } from '../../theme/tokens';

const TYPES: { type: AddressType; icon: ReactNode }[] = [
  { type: 'Ev', icon: <HomeOutlined /> },
  { type: 'İş', icon: <WorkOutline /> },
  { type: 'Diğer', icon: <LocationOnOutlined /> },
];

const grid = { display: 'grid', gap: 4, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } } as const;

export default function NewAddressPage() {
  const [type, setType] = useState<AddressType>('Ev');
  const [isDefault, setIsDefault] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setSaving(true);
    try {
      await addressService.create({
        type,
        title: f.title!,
        fullName: `${f.firstName} ${f.lastName}`,
        phone: f.phone!,
        city: f.city!,
        district: f.district!,
        postalCode: f.postalCode,
        line: `${f.street} ${f.detail}`.trim(),
        isDefault,
      });
      setSaved(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageTitle
        breadcrumbs={[{ label: 'Hesabım', to: '/account' }, { label: 'Kayıtlı Adreslerim', to: '/account/addresses' }, { label: 'Yeni Adres Ekle' }]}
        title="Yeni Adres Ekle"
        back={{ label: 'Adreslerime Dön', to: '/account/addresses' }}
      />

      <Paper variant="outlined" component="form" onSubmit={onSubmit} sx={{ p: { xs: 5, md: 8 }, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <Typography variant="h4" component="h2">Adres Türü ve Başlığı</Typography>
        <Box>
          <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2 }}>Adres Türü</Typography>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            {TYPES.map((t) => (
              <Button
                key={t.type}
                startIcon={t.icon}
                variant={type === t.type ? 'contained' : 'outlined'}
                color={type === t.type ? 'primary' : 'inherit'}
                onClick={() => setType(t.type)}
              >
                {t.type}
              </Button>
            ))}
          </Box>
        </Box>
        <TextField name="title" label="Adres Başlığı" required defaultValue="Ev Adresi" placeholder="Örn: Ev Adresi, Yazlık" />

        <Divider />
        <Typography variant="h4" component="h2">Teslim Alacak Kişi</Typography>
        <Box sx={grid}>
          <TextField name="firstName" label="Ad" required placeholder="Zeynep" />
          <TextField name="lastName" label="Soyad" required placeholder="Kaya" />
          <TextField name="phone" label="Telefon Numarası" type="tel" required placeholder="0532 480 12 90" sx={{ gridColumn: { sm: 'span 2' } }} />
        </Box>

        <Divider />
        <Typography variant="h4" component="h2">Adres Bilgileri</Typography>
        <Box sx={{ display: 'grid', gap: 4, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' } }}>
          <TextField name="city" label="İl" select required defaultValue="İstanbul">
            {CITIES.map((c) => (
              <MenuItem key={c} value={c}>{c}</MenuItem>
            ))}
          </TextField>
          <TextField name="district" label="İlçe" required placeholder="Kadıköy" />
          <TextField name="postalCode" label="Posta Kodu" placeholder="34710" />
          <TextField name="street" label="Mahalle / Cadde" required placeholder="Caferağa Mah. Moda Cad." sx={{ gridColumn: { sm: 'span 3' } }} />
          <TextField name="detail" label="Açık Adres (Bina No, Daire, Tarif)" required multiline minRows={3} sx={{ gridColumn: { sm: 'span 3' } }} />
        </Box>
        <Box>
          <FormControlLabel
            sx={{ display: 'flex' }}
            control={<Checkbox checked={isDefault} onChange={(e) => setIsDefault(e.target.checked)} />}
            label={<Typography variant="body2">Varsayılan teslimat adresi olarak kaydet</Typography>}
          />
          <FormControlLabel
            sx={{ display: 'flex' }}
            control={<Checkbox defaultChecked />}
            label={<Typography variant="body2">Fatura adresi olarak da kullan</Typography>}
          />
        </Box>

        {saved && (
          <Alert
            severity="success"
            sx={{ borderRadius: 3, bgcolor: colors.successContainer }}
            action={
              <Button component={Link} to="/account/addresses" size="small" color="success">
                Adreslerime Git
              </Button>
            }
          >
            Yeni adresiniz başarıyla kaydedildi.
          </Alert>
        )}

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 3 }}>
          <Button component={Link} to="/account/addresses" variant="outlined" color="inherit">
            Vazgeç
          </Button>
          <Button type="submit" variant="contained" loading={saving}>
            Adresi Kaydet
          </Button>
        </Box>
      </Paper>
    </>
  );
}
