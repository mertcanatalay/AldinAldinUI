import { Alert, Avatar, Box, Button, Chip, CircularProgress, MenuItem, Paper, TextField, Typography } from '@mui/material';
import PhotoCameraOutlined from '@mui/icons-material/PhotoCameraOutlined';
import Verified from '@mui/icons-material/Verified';
import StorefrontOutlined from '@mui/icons-material/StorefrontOutlined';
import SaveOutlined from '@mui/icons-material/SaveOutlined';
import { useEffect, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router';
import { toast } from 'react-toastify';
import AdminTopbar from '../../components/layout/AdminTopbar';
import SectionCard from '../../components/common/SectionCard';
import PageLoader from '../../components/common/PageLoader';
import CityDistrictFields from '../../components/form/CityDistrictFields';
import { authService } from '../../api/services/authService';
import { storeService, type UpdateStorePayload } from '../../api/services/storeService';
import { useAuth } from '../../context/AuthContext';
import { useImageUpload } from '../../hooks/useImageUpload';
import { IMAGE_ACCEPT } from '../../api/services/fileService';
import { colors } from '../../theme/tokens';
import { formatDate, initials } from '../../utils/format';

const grid2 = { display: 'grid', gap: 4, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } } as const;
const span2 = { gridColumn: { sm: 'span 2' } } as const;

const STORE_TYPES = ['Elektronik', 'Ev & Yaşam', 'Moda & Giyim', 'Aksesuar', 'Çoklu Kategori'];
const COMPANY_TYPES = ['Şahıs', 'Limited', 'Anonim'] as const;

function Section({ title, tag, children }: { title: string; tag: string; children: ReactNode }) {
  return (
    <SectionCard title={title} action={<Chip label={tag} size="small" sx={{ bgcolor: colors.surfaceContainerLow, color: colors.onSurfaceVariant }} />}>
      {children}
    </SectionCard>
  );
}

interface Account {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}

/** Formda tüm alanlar string (boş = gönderilmez) */
type StoreForm = { [K in keyof UpdateStorePayload]-?: string };

const emptyStore: StoreForm = {
  name: '', description: '', storeType: '', website: '', city: '', responseTime: '',
  companyType: '', companyTitle: '', taxOffice: '', taxNumber: '', mersisNo: '',
  companyAddress: '', companyDistrict: '', companyPostalCode: '', iban: '', accountHolder: '',
};

export default function SellerAccountPage() {
  const { setUser } = useAuth();
  const [account, setAccount] = useState<Account>({ firstName: '', lastName: '', email: '', phone: '' });
  const [store, setStore] = useState<StoreForm>(emptyStore);
  const [meta, setMeta] = useState({ id: '', joinedAt: '', logoUrl: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    Promise.all([authService.getMe(), storeService.getMyStore()])
      .then(([u, s]) => {
        setAccount({ firstName: u.firstName, lastName: u.lastName, email: u.email, phone: u.phone ?? '' });
        const next = { ...emptyStore };
        for (const key of Object.keys(emptyStore) as (keyof StoreForm)[]) next[key] = (s[key] as string | undefined) ?? '';
        setStore(next);
        setMeta({ id: s.id, joinedAt: s.joinedAt, logoUrl: s.logoUrl ?? '' });
      })
      .finally(() => setLoading(false));
  }, []);

  // Logo seçilince SFTP'ye yüklenir ve hemen mağazaya kaydedilir (eski logo API'de silinir)
  const { upload: uploadLogo, uploading: uploadingLogo } = useImageUpload('stores', async (url) => {
    const s = await storeService.updateMyStoreLogo(url);
    setMeta((m) => ({ ...m, logoUrl: s.logoUrl ?? '' }));
    toast.success('Mağaza logosu güncellendi');
  });

  const setAcc = (key: keyof Account) => (e: ChangeEvent<HTMLInputElement>) => setAccount((a) => ({ ...a, [key]: e.target.value }));
  const setSt = (key: keyof StoreForm) => (e: ChangeEvent<HTMLInputElement>) => setStore((s) => ({ ...s, [key]: e.target.value }));

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      // boş metinler null olarak saklansın
      const payload = Object.fromEntries(Object.entries(store).map(([k, v]) => [k, v.trim() || undefined])) as unknown as UpdateStorePayload;
      const [user] = await Promise.all([
        authService.updateProfile({ firstName: account.firstName, lastName: account.lastName, phone: account.phone }),
        storeService.updateMyStore(payload),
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

  const fullName = `${account.firstName} ${account.lastName}`.trim();

  return (
    <>
      <AdminTopbar title="Satıcı Hesabım" />
      <Box component="main" sx={{ p: { xs: 5, md: 8 }, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <Paper variant="outlined" component="section" sx={{ p: 6, display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
          <Box component="label" title="Logoyu değiştir" sx={{ position: 'relative', cursor: 'pointer', '&:hover .logo-overlay': { opacity: 1 } }}>
            <Avatar src={meta.logoUrl || undefined} alt={store.name} sx={{ width: 72, height: 72, bgcolor: colors.primary, fontFamily: 'Manrope', fontWeight: 800, fontSize: 24 }}>
              {initials(store.name || fullName)}
            </Avatar>
            <Box
              className="logo-overlay"
              sx={{ position: 'absolute', inset: 0, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: 'rgba(0,0,0,.45)', color: '#fff', opacity: uploadingLogo ? 1 : 0, transition: 'opacity .2s' }}
            >
              {uploadingLogo ? <CircularProgress size={24} color="inherit" /> : <PhotoCameraOutlined />}
            </Box>
            <input
              hidden
              type="file"
              accept={IMAGE_ACCEPT}
              disabled={uploadingLogo}
              onChange={(e) => {
                void uploadLogo(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
          </Box>
          <Box sx={{ flex: 1, minWidth: 220 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
              <Typography variant="h3" component="h2">
                {store.name}
              </Typography>
              <Chip icon={<Verified sx={{ fontSize: 16 }} />} label="Onaylı Satıcı" size="small" color="success" />
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              {[fullName, store.companyType && `${store.companyType} Şirket`, store.city].filter(Boolean).join(' · ')}
              {meta.joinedAt && ` · ${formatDate(meta.joinedAt)}'dan beri satıcı`}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 3 }}>
            <Button component={Link} to={`/store/${meta.id}`} variant="outlined" color="inherit" startIcon={<StorefrontOutlined />}>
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
              <TextField label="Ad" required value={account.firstName} onChange={setAcc('firstName')} />
              <TextField label="Soyad" required value={account.lastName} onChange={setAcc('lastName')} />
              <TextField label="E-posta" type="email" value={account.email} disabled helperText="E-posta adresi değiştirilemez" />
              <TextField label="Telefon" type="tel" value={account.phone} onChange={setAcc('phone')} placeholder="05XX XXX XX XX" />
            </Box>
            <Box sx={{ mt: 4, display: 'flex', justifyContent: 'flex-end' }}>
              <Button size="small" component={Link} to="/forgot-password">
                Şifreyi Değiştir
              </Button>
            </Box>
          </Section>

          <Section title="Mağaza Bilgileri" tag="Vitrin Profili">
            <Box sx={grid2}>
              <TextField label="Mağaza Adı" required value={store.name} onChange={setSt('name')} />
              <TextField label="Mağaza Türü" select value={store.storeType} onChange={setSt('storeType')}>
                {STORE_TYPES.map((o) => (
                  <MenuItem key={o} value={o}>{o}</MenuItem>
                ))}
              </TextField>
              <TextField label="Mağaza Web Sitesi" type="url" value={store.website} onChange={setSt('website')} placeholder="https://www.magazaniz.com" />
              <TextField label="Ortalama Yanıt Süresi" value={store.responseTime} onChange={setSt('responseTime')} placeholder="Örn: 2 saat içinde" />
              <TextField label="Mağaza Açıklaması" multiline minRows={3} value={store.description} onChange={setSt('description')} sx={span2} />
            </Box>
          </Section>

          <Section title="Şirket Bilgileri" tag="Fatura & Vergi">
            <Box sx={grid2}>
              <TextField label="Şirket Türü" select value={store.companyType} onChange={setSt('companyType')}>
                {COMPANY_TYPES.map((o) => (
                  <MenuItem key={o} value={o}>{o}</MenuItem>
                ))}
              </TextField>
              <TextField label="Şirket Unvanı" value={store.companyTitle} onChange={setSt('companyTitle')} />
              <TextField label="Vergi Dairesi" value={store.taxOffice} onChange={setSt('taxOffice')} />
              <TextField label="Vergi No / T.C." value={store.taxNumber} onChange={setSt('taxNumber')} slotProps={{ htmlInput: { inputMode: 'numeric', maxLength: 11 } }} />
              <TextField label="MERSİS No" value={store.mersisNo} onChange={setSt('mersisNo')} slotProps={{ htmlInput: { inputMode: 'numeric', maxLength: 16 } }} sx={span2} />
              <TextField label="Şirket Adresi" value={store.companyAddress} onChange={setSt('companyAddress')} sx={span2} />
              <Box sx={{ ...span2, display: 'grid', gap: 4, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' } }}>
                <CityDistrictFields
                  required
                  city={store.city}
                  district={store.companyDistrict}
                  onChange={({ city, district }) => setStore((s) => ({ ...s, city, companyDistrict: district }))}
                />
                <TextField label="Posta Kodu" value={store.companyPostalCode} onChange={setSt('companyPostalCode')} slotProps={{ htmlInput: { inputMode: 'numeric', maxLength: 5 } }} />
              </Box>
            </Box>
          </Section>

          <Section title="Ödeme Bilgileri" tag="Hakediş Hesabı">
            <Box sx={{ display: 'grid', gap: 4 }}>
              <TextField label="IBAN" value={store.iban} onChange={setSt('iban')} placeholder="TR00 0000 0000 0000 0000 0000 00" />
              <TextField label="Hesap Sahibi Adı" value={store.accountHolder} onChange={setSt('accountHolder')} placeholder="Şirket unvanı veya şahıs adı" />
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
