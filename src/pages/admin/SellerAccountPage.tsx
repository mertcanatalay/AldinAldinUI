import { Alert, Avatar, Box, Button, Chip, Paper, TextField, Typography } from '@mui/material';
import Verified from '@mui/icons-material/Verified';
import StorefrontOutlined from '@mui/icons-material/StorefrontOutlined';
import SaveOutlined from '@mui/icons-material/SaveOutlined';
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router';
import { toast } from 'react-toastify';
import AdminTopbar from '../../components/layout/AdminTopbar';
import SectionCard from '../../components/common/SectionCard';
import PageLoader from '../../components/common/PageLoader';
import { authService } from '../../api/services/authService';
import { storeService } from '../../api/services/storeService';
import { useAuth } from '../../context/AuthContext';
import { colors } from '../../theme/tokens';
import { formatDate, initials } from '../../utils/format';

const grid2 = { display: 'grid', gap: 4, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } } as const;

function Section({ title, tag, children }: { title: string; tag: string; children: ReactNode }) {
  return (
    <SectionCard title={title} action={<Chip label={tag} size="small" sx={{ bgcolor: colors.surfaceContainerLow, color: colors.onSurfaceVariant }} />}>
      {children}
    </SectionCard>
  );
}

interface FormState {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  storeId: string;
  storeName: string;
  description: string;
  city: string;
  responseTime: string;
  iban: string;
  joinedAt: string;
}

const empty: FormState = {
  firstName: '', lastName: '', email: '', phone: '',
  storeId: '', storeName: '', description: '', city: '', responseTime: '', iban: '', joinedAt: '',
};

export default function SellerAccountPage() {
  const { setUser } = useAuth();
  const [form, setForm] = useState<FormState>(empty);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    Promise.all([authService.getMe(), storeService.getMyStore()])
      .then(([u, s]) =>
        setForm({
          firstName: u.firstName, lastName: u.lastName, email: u.email, phone: u.phone ?? '',
          storeId: s.id, storeName: s.name, description: s.description ?? '', city: s.city,
          responseTime: s.responseTime ?? '', iban: s.iban ?? '', joinedAt: s.joinedAt,
        }),
      )
      .finally(() => setLoading(false));
  }, []);

  const set = (key: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const [user] = await Promise.all([
        authService.updateProfile({ firstName: form.firstName, lastName: form.lastName, phone: form.phone }),
        storeService.updateMyStore({
          name: form.storeName,
          description: form.description || undefined,
          city: form.city,
          responseTime: form.responseTime || undefined,
          iban: form.iban || undefined,
        }),
      ]);
      setUser(user);
      setSaved(true);
      toast.success('Bilgileriniz güncellendi');
      setTimeout(() => setSaved(false), 3000);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <><AdminTopbar title="Satıcı Hesabım" /><PageLoader /></>;

  const fullName = `${form.firstName} ${form.lastName}`.trim();

  return (
    <>
      <AdminTopbar title="Satıcı Hesabım" />
      <Box component="main" sx={{ p: { xs: 5, md: 8 }, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <Paper variant="outlined" component="section" sx={{ p: 6, display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
          <Avatar sx={{ width: 72, height: 72, bgcolor: colors.primary, fontFamily: 'Manrope', fontWeight: 800, fontSize: 24 }}>
            {initials(form.storeName || fullName)}
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 220 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
              <Typography variant="h3" component="h2">
                {form.storeName}
              </Typography>
              <Chip icon={<Verified sx={{ fontSize: 16 }} />} label="Onaylı Satıcı" size="small" color="success" />
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              {fullName} · {form.city}
              {form.joinedAt && ` · ${formatDate(form.joinedAt)}'dan beri satıcı`}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 3 }}>
            <Button component={Link} to={`/store/${form.storeId}`} variant="outlined" color="inherit" startIcon={<StorefrontOutlined />}>
              Mağaza Sayfası
            </Button>
            <Button type="submit" form="seller-form" variant="contained" startIcon={<SaveOutlined />} disabled={saving}>
              Bilgileri Güncelle
            </Button>
          </Box>
        </Paper>

        {saved && <Alert severity="success">Satıcı hesap, mağaza ve ödeme bilgileriniz güncellendi.</Alert>}

        <Box id="seller-form" component="form" onSubmit={onSubmit} sx={{ display: 'grid', gap: 6, gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' }, alignItems: 'start' }}>
          <Section title="Hesap Bilgileri" tag="Yetkili Kişi">
            <Box sx={grid2}>
              <TextField label="Ad" required value={form.firstName} onChange={set('firstName')} />
              <TextField label="Soyad" required value={form.lastName} onChange={set('lastName')} />
              <TextField label="E-posta" type="email" value={form.email} disabled helperText="E-posta adresi değiştirilemez" />
              <TextField label="Telefon" type="tel" value={form.phone} onChange={set('phone')} placeholder="05XX XXX XX XX" />
            </Box>
            <Box sx={{ mt: 4, display: 'flex', justifyContent: 'flex-end' }}>
              <Button size="small" component={Link} to="/forgot-password">
                Şifreyi Değiştir
              </Button>
            </Box>
          </Section>

          <Section title="Mağaza Bilgileri" tag="Vitrin Profili">
            <Box sx={grid2}>
              <TextField label="Mağaza Adı" required value={form.storeName} onChange={set('storeName')} />
              <TextField label="İl" required value={form.city} onChange={set('city')} />
              <TextField
                label="Ortalama Yanıt Süresi"
                value={form.responseTime}
                onChange={set('responseTime')}
                placeholder="Örn: 2 saat içinde"
                sx={{ gridColumn: { sm: 'span 2' } }}
              />
              <TextField
                label="Mağaza Açıklaması"
                multiline
                minRows={3}
                value={form.description}
                onChange={set('description')}
                sx={{ gridColumn: { sm: 'span 2' } }}
              />
            </Box>
          </Section>

          <Section title="Ödeme Bilgileri" tag="Hakediş Hesabı">
            <Box sx={{ display: 'grid', gap: 4 }}>
              <TextField label="IBAN" value={form.iban} onChange={set('iban')} placeholder="TR00 0000 0000 0000 0000 0000 00" />
              <Button type="submit" variant="contained" sx={{ justifySelf: 'flex-end' }} disabled={saving}>
                Kaydet
              </Button>
            </Box>
          </Section>
        </Box>
      </Box>
    </>
  );
}
