import { Box, Button, Chip, Collapse, Paper, TextField, Typography } from '@mui/material';
import Add from '@mui/icons-material/Add';
import HomeOutlined from '@mui/icons-material/HomeOutlined';
import WorkOutline from '@mui/icons-material/WorkOutlineOutlined';
import LocationOnOutlined from '@mui/icons-material/LocationOnOutlined';
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { toast } from 'react-toastify';
import { addressService } from '../../api/services/addressService';
import { useAsync } from '../../hooks/useAsync';
import PageTitle from '../../components/common/PageTitle';
import PageLoader from '../../components/common/PageLoader';
import SectionCard from '../../components/common/SectionCard';
import type { Address } from '../../types';
import { colors, radius } from '../../theme/tokens';

const typeIcon = { Ev: <HomeOutlined />, İş: <WorkOutline />, Diğer: <LocationOnOutlined /> };

export default function AddressesPage() {
  const navigate = useNavigate();
  const { data: addresses = [], setData, loading } = useAsync(() => addressService.getAll());
  const [showForm, setShowForm] = useState(false);

  const quickSave = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const created = await addressService.create({
      type: 'Diğer',
      title: f.title!,
      fullName: f.fullName!,
      phone: f.phone!,
      city: f.city!,
      district: f.district!,
      line: f.line!,
      isDefault: false,
    });
    setData([...addresses, created]);
    setShowForm(false);
    toast.success('Adres kaydedildi');
  };

  const remove = async (a: Address) => {
    await addressService.remove(a.id);
    setData(addresses.filter((x) => x.id !== a.id));
    toast.info('Adres silindi');
  };

  return (
    <>
      <PageTitle
        title="Kayıtlı Adreslerim"
        action={
          <Button variant="contained" startIcon={<Add />} onClick={() => setShowForm((s) => !s)}>
            Yeni Adres Ekle
          </Button>
        }
      />

      <Collapse in={showForm} unmountOnExit>
        <SectionCard
          title="Yeni Adres Ekle"
          action={
            <Button size="small" onClick={() => navigate('/account/addresses/new')}>
              Detaylı form
            </Button>
          }
          sx={{ mb: 6 }}
        >
          <Box component="form" onSubmit={quickSave} sx={{ display: 'grid', gap: 4, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
            <TextField name="title" label="Adres Başlığı" required placeholder="Örn: Yazlık" />
            <TextField name="fullName" label="Ad Soyad" required placeholder="Zeynep Kaya" />
            <TextField name="phone" label="Telefon" type="tel" required placeholder="0532 480 12 90" sx={{ gridColumn: { sm: 'span 2' } }} />
            <TextField name="city" label="İl" required placeholder="İstanbul" />
            <TextField name="district" label="İlçe" required placeholder="Kadıköy" />
            <TextField name="line" label="Açık Adres" required multiline minRows={3} sx={{ gridColumn: { sm: 'span 2' } }} />
            <Box sx={{ gridColumn: { sm: 'span 2' }, display: 'flex', justifyContent: 'flex-end', gap: 3 }}>
              <Button variant="outlined" color="inherit" onClick={() => setShowForm(false)}>
                Vazgeç
              </Button>
              <Button type="submit" variant="contained">
                Adresi Kaydet
              </Button>
            </Box>
          </Box>
        </SectionCard>
      </Collapse>

      {loading ? (
        <PageLoader />
      ) : (
        <Box component="section" sx={{ display: 'grid', gap: 4, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
          {addresses.map((a) => (
            <Paper
              key={a.id}
              variant="outlined"
              sx={{ p: 5, display: 'flex', flexDirection: 'column', gap: 2, borderColor: a.isDefault ? colors.primary : undefined }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                <Box sx={{ width: 40, height: 40, borderRadius: `${radius.md}px`, bgcolor: colors.surfaceContainerLow, color: colors.primary, display: 'grid', placeItems: 'center' }}>
                  {typeIcon[a.type]}
                </Box>
                <Typography variant="h6" component="h2" sx={{ flex: 1 }}>
                  {a.title}
                </Typography>
                {a.isDefault && <Chip label="Varsayılan" size="small" color="primary" />}
              </Box>
              <Typography variant="subtitle1" sx={{ mt: 2 }}>
                {a.fullName}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {a.line}, {a.district} / {a.city}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {a.phone}
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, mt: 'auto', pt: 3 }}>
                <Button size="small" variant="outlined" color="inherit">
                  Düzenle
                </Button>
                {!a.isDefault && (
                  <Button size="small" color="error" onClick={() => remove(a)}>
                    Sil
                  </Button>
                )}
              </Box>
            </Paper>
          ))}
        </Box>
      )}
    </>
  );
}
