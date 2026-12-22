import { Box, Button, Checkbox, Container, FormControlLabel, MenuItem, Paper, TextField, Typography } from '@mui/material';
import PersonOutline from '@mui/icons-material/PersonOutlineOutlined';
import StorefrontOutlined from '@mui/icons-material/StorefrontOutlined';
import AddPhotoAlternateOutlined from '@mui/icons-material/AddPhotoAlternateOutlined';
import { useState, type FormEvent, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router';
import { toast } from 'react-toastify';
import { authService } from '../../api/services/authService';
import { checkImage, fileService, IMAGE_ACCEPT } from '../../api/services/fileService';
import { storeService } from '../../api/services/storeService';
import { colors, motion, radius } from '../../theme/tokens';
import CityDistrictFields from '../../components/form/CityDistrictFields';
import { STORE_TYPES } from '../../utils/constants';

type Role = 'buyer' | 'seller';

const grid2 = { display: 'grid', gap: 4, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } } as const;

function FormSection({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <Box component="section" sx={{ display: 'flex', flexDirection: 'column', gap: 5, pb: 8, borderBottom: `1px solid ${colors.outlineVariant}`, '&:last-of-type': { border: 0, pb: 0 } }}>
      <Box>
        <Typography variant="h4" component="h2">{title}</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>{subtitle}</Typography>
      </Box>
      {children}
    </Box>
  );
}

function RoleCard({ active, onClick, icon, title, description }: { active: boolean; onClick: () => void; icon: ReactNode; title: string; description: string }) {
  return (
    <Box
      component="button"
      type="button"
      onClick={onClick}
      aria-pressed={active}
      sx={{
        all: 'unset',
        cursor: 'pointer',
        display: 'flex',
        gap: 4,
        alignItems: 'center',
        p: 5,
        borderRadius: `${radius.lg}px`,
        border: `1px solid ${active ? colors.primary : colors.outlineVariant}`,
        boxShadow: active ? `inset 0 0 0 1px ${colors.primary}` : 'none',
        bgcolor: colors.surfaceContainerLowest,
        transition: `all ${motion.stateChange}`,
      }}
    >
      <Box sx={{ width: 48, height: 48, borderRadius: `${radius.md}px`, display: 'grid', placeItems: 'center', bgcolor: active ? colors.primary : colors.surfaceContainerLow, color: active ? colors.onPrimary : colors.primary }}>
        {icon}
      </Box>
      <Box>
        <Typography variant="h6">{title}</Typography>
        <Typography variant="body2" color="text.secondary">{description}</Typography>
      </Box>
    </Box>
  );
}

export default function RegisterPage() {
  const navigate = useNavigate();
  const [role, setRole] = useState<Role>('buyer');
  const [accepted, setAccepted] = useState(false);
  const [logoName, setLogoName] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const { logo, ...data } = Object.fromEntries(new FormData(e.currentTarget).entries());
    if (data.password !== data.password2) return toast.error('Şifreler eşleşmiyor');
    if (!accepted) return toast.warn('Lütfen sözleşmeyi onaylayın');
    const logoFile = role === 'seller' && logo instanceof File && logo.size > 0 ? logo : null;
    const logoError = logoFile && checkImage(logoFile);
    if (logoError) return toast.error(`Logo: ${logoError}`);
    setLoading(true);
    try {
      const { token } = await authService.register({ ...data, role });
      // Logo, kayıttan dönen token ile SFTP'ye yüklenip mağazaya bağlanır (oturum açılmaz)
      if (logoFile) {
        try {
          const url = await fileService.uploadImage(logoFile, 'stores', token);
          await storeService.updateMyStoreLogo(url, token);
        } catch {
          toast.warn('Mağaza logosu yüklenemedi; giriş yaptıktan sonra Satıcı Hesabım sayfasından ekleyebilirsiniz.');
        }
      }
      toast.success(role === 'buyer' ? 'Hesabınız oluşturuldu, giriş yapabilirsiniz.' : 'Satıcı başvurunuz alındı.');
      navigate('/login');
    } finally {
      setLoading(false);
    }
  };

  const accountFields = (seller: boolean) => (
    <Box sx={grid2}>
      <TextField name="firstName" label="Ad" required placeholder={seller ? 'Örn: Ahmet' : 'Örn: Zeynep'} />
      <TextField name="lastName" label="Soyad" required placeholder={seller ? 'Örn: Yılmaz' : 'Örn: Kaya'} />
      <TextField name="email" label="E-posta" type="email" required placeholder={seller ? 'magaza@sirket.com' : 'ornek@eposta.com'} />
      <TextField name="phone" label={seller ? 'Telefon' : 'Telefon numarası'} type="tel" required placeholder="05XX XXX XX XX" />
      <TextField name="password" label="Şifre" type="password" required placeholder="En az 8 karakter" slotProps={{ htmlInput: { minLength: 8 } }} />
      <TextField name="password2" label="Şifre tekrar" type="password" required placeholder="Şifrenizi tekrar girin" />
    </Box>
  );

  return (
    <Container maxWidth="md">
      <Box sx={{ textAlign: 'center', mb: 8 }}>
        <Typography variant="h2" component="h1">Hesap Oluştur</Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mt: 2 }}>
          Alışveriş yapmak için Alıcı Üyeliği, mağaza açmak için Satıcı Üyeliği seçin
        </Typography>
      </Box>

      <Box component="section" sx={{ ...grid2, mb: 6 }}>
        <RoleCard active={role === 'buyer'} onClick={() => setRole('buyer')} icon={<PersonOutline />} title="Alıcı Üyeliği" description="Ürün keşfetmek ve sipariş vermek için" />
        <RoleCard active={role === 'seller'} onClick={() => setRole('seller')} icon={<StorefrontOutlined />} title="Satıcı / Mağaza Üyeliği" description="Mağaza açmak ve ürün satmak için" />
      </Box>

      <Paper variant="outlined" component="form" key={role} onSubmit={onSubmit} sx={{ p: { xs: 6, md: 10 }, display: 'flex', flexDirection: 'column', gap: 8 }}>
        {role === 'buyer' ? (
          <FormSection title="Kişisel Bilgiler" subtitle="Sipariş ve teslimat süreçleriniz için temel hesap bilgileriniz">
            {accountFields(false)}
          </FormSection>
        ) : (
          <>
            <FormSection title="A. Hesap Bilgileri" subtitle="Mağaza yöneticisi giriş bilgileri">
              {accountFields(true)}
            </FormSection>
            <FormSection title="B. Mağaza Bilgileri" subtitle="Müşterilerin göreceği mağaza vitrini detayları">
              <Box sx={grid2}>
                <TextField name="storeName" label="Mağaza adı" required placeholder="Örn: Nordic Studio TR" />
                <TextField name="storeType" label="Mağaza türü" select required defaultValue="Elektronik" helperText="Ürünlerinizi yalnızca bu kategorinin alt kategorilerine ekleyebilirsiniz">
                  {STORE_TYPES.map((o) => <MenuItem key={o} value={o}>{o}</MenuItem>)}
                </TextField>
                <TextField name="storeDescription" label="Mağaza açıklaması" multiline minRows={3} sx={{ gridColumn: { sm: 'span 2' } }} />
                <Button
                  component="label"
                  variant="outlined"
                  color="inherit"
                  startIcon={<AddPhotoAlternateOutlined />}
                  sx={{ borderStyle: 'dashed', borderRadius: `${radius.md}px`, minHeight: 56, justifyContent: 'flex-start' }}
                >
                  {logoName || 'Logo seçin (PNG, JPG, WEBP · en fazla 5 MB)'}
                  <input hidden type="file" name="logo" accept={IMAGE_ACCEPT} onChange={(e) => setLogoName(e.target.files?.[0]?.name ?? '')} />
                </Button>
                <TextField name="website" label="Mağaza web sitesi (isteğe bağlı)" type="url" placeholder="https://www.magazaniz.com" />
              </Box>
            </FormSection>
            <FormSection title="C. Şirket Bilgileri" subtitle="Fatura ve resmi satıcı doğrulaması için şirket kayıt bilgileri">
              <Box sx={grid2}>
                <TextField name="companyType" label="Şirket türü" select defaultValue="Limited">
                  {['Şahıs', 'Limited', 'Anonim'].map((o) => <MenuItem key={o} value={o}>{o}</MenuItem>)}
                </TextField>
                <TextField name="companyTitle" label="Şirket unvanı" required placeholder="Örn: Nordic Teknoloji Tic. Ltd. Şti." />
                <TextField name="taxOffice" label="Vergi dairesi" required placeholder="Kadıköy V.D." />
                <TextField name="taxNo" label="Vergi numarası / T.C. Kimlik No" required placeholder="10 veya 11 haneli numara" />
                <TextField name="mersis" label="MERSİS numarası (varsa)" placeholder="16 haneli MERSİS no" sx={{ gridColumn: { sm: 'span 2' } }} />
                <TextField name="companyAddress" label="Şirket adresi" required placeholder="Mahalle, cadde, sokak, bina ve kapı no" sx={{ gridColumn: { sm: 'span 2' } }} />
                <Box sx={{ gridColumn: { sm: 'span 2' }, display: 'grid', gap: 4, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' } }}>
                  <CityDistrictFields required />
                  <TextField name="postalCode" label="Posta kodu" placeholder="34710" />
                </Box>
              </Box>
            </FormSection>
            <FormSection title="D. Ödeme Bilgileri" subtitle="Satış hak edişlerinin aktarılacağı banka hesabı bilgileri">
              <Box sx={grid2}>
                <TextField name="iban" label="IBAN" required placeholder="TR00 0000 0000 0000 0000 0000 00" sx={{ gridColumn: { sm: 'span 2' } }} />
                <TextField name="accountHolder" label="Hesap sahibi adı" required placeholder="Şirket unvanı veya şahıs adı" />
                <TextField name="bank" label="Banka bilgisi" placeholder="IBAN üzerinden otomatik belirlenir" disabled />
              </Box>
            </FormSection>
          </>
        )}

        <FormControlLabel
          control={<Checkbox checked={accepted} onChange={(e) => setAccepted(e.target.checked)} />}
          label={
            <Typography variant="body2">
              <Link to="/terms" target="_blank" style={{ color: colors.primary }}>
                {role === 'buyer' ? 'Üyelik Sözleşmesi' : 'Satıcı İş Ortaklığı Sözleşmesi'}
              </Link>
              {"'ni ve "}
              <Link to="/privacy" target="_blank" style={{ color: colors.primary }}>Aydınlatma Metni</Link>
              {"'ni okudum, onaylıyorum."}
            </Typography>
          }
        />
        <Button type="submit" variant="contained" size="large" fullWidth loading={loading}>
          {role === 'buyer' ? 'Alıcı Hesabı Oluştur' : 'Satıcı Başvurusunu Tamamla'}
        </Button>
      </Paper>
    </Container>
  );
}
