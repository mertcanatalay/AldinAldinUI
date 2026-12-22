import { Alert, Avatar, Box, Button, Chip, MenuItem, Paper, TextField, Typography } from '@mui/material';
import Verified from '@mui/icons-material/Verified';
import StorefrontOutlined from '@mui/icons-material/StorefrontOutlined';
import SaveOutlined from '@mui/icons-material/SaveOutlined';
import { useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router';
import AdminTopbar from '../../components/layout/AdminTopbar';
import SectionCard from '../../components/common/SectionCard';
import { colors } from '../../theme/tokens';

const grid2 = { display: 'grid', gap: 4, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } } as const;

function Section({ title, tag, children }: { title: string; tag: string; children: ReactNode }) {
  return (
    <SectionCard title={title} action={<Chip label={tag} size="small" sx={{ bgcolor: colors.surfaceContainerLow, color: colors.onSurfaceVariant }} />}>
      {children}
    </SectionCard>
  );
}

export default function SellerAccountPage() {
  const [saved, setSaved] = useState(false);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    // TODO: sellerService.update(...) backend hazır olduğunda
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <>
      <AdminTopbar title="Satıcı Hesabım" />
      <Box component="main" sx={{ p: { xs: 5, md: 8 }, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <Paper variant="outlined" component="section" sx={{ p: 6, display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
          <Avatar sx={{ width: 72, height: 72, bgcolor: colors.primary, fontFamily: 'Manrope', fontWeight: 800, fontSize: 24 }}>NC</Avatar>
          <Box sx={{ flex: 1, minWidth: 220 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
              <Typography variant="h3" component="h2">
                Nordic & Co. Mağazası
              </Typography>
              <Chip icon={<Verified sx={{ fontSize: 16 }} />} label="Onaylı Satıcı" size="small" color="success" />
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Ahmet Yılmaz · Limited Şirket · İstanbul
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 3 }}>
            <Button component={Link} to="/" variant="outlined" color="inherit" startIcon={<StorefrontOutlined />}>
              Mağaza Sayfası
            </Button>
            <Button type="submit" form="seller-form" variant="contained" startIcon={<SaveOutlined />}>
              Bilgileri Güncelle
            </Button>
          </Box>
        </Paper>

        {saved && <Alert severity="success">Satıcı hesap, mağaza ve ödeme bilgileriniz güncellendi.</Alert>}

        <Box id="seller-form" component="form" onSubmit={onSubmit} sx={{ display: 'grid', gap: 6, gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' }, alignItems: 'start' }}>
          <Section title="Hesap Bilgileri" tag="Yetkili Kişi">
            <Box sx={grid2}>
              <TextField label="Ad" defaultValue="Ahmet" />
              <TextField label="Soyad" defaultValue="Yılmaz" />
              <TextField label="E-posta" type="email" defaultValue="ahmet.yilmaz@nordicco.com.tr" />
              <TextField label="Telefon" type="tel" defaultValue="0533 214 88 40" />
            </Box>
            <Box sx={{ mt: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="caption" color="text.secondary">
                Son şifre güncelleme: 2 ay önce
              </Typography>
              <Button size="small">Şifreyi Değiştir</Button>
            </Box>
          </Section>

          <Section title="Mağaza Bilgileri" tag="Vitrin Profili">
            <Box sx={grid2}>
              <TextField label="Mağaza Adı" defaultValue="Nordic & Co." />
              <TextField label="Mağaza Türü" select defaultValue="Elektronik & Yaşam">
                {['Elektronik & Yaşam', 'Ev & Dekorasyon', 'Giyim & Aksesuar', 'Çoklu Kategori'].map((o) => (
                  <MenuItem key={o} value={o}>{o}</MenuItem>
                ))}
              </TextField>
              <TextField label="Mağaza Web Sitesi" type="url" defaultValue="https://nordicco.com.tr" sx={{ gridColumn: { sm: 'span 2' } }} />
              <TextField
                label="Mağaza Açıklaması"
                multiline
                minRows={3}
                defaultValue="Minimalist ses sistemleri, kahve ekipmanları ve günlük yaşam aksesuarları."
                sx={{ gridColumn: { sm: 'span 2' } }}
              />
            </Box>
          </Section>

          <Section title="Şirket Bilgileri" tag="Fatura & Vergi">
            <Box sx={grid2}>
              <TextField label="Şirket Türü" select defaultValue="Limited">
                {['Şahıs', 'Limited', 'Anonim'].map((o) => (
                  <MenuItem key={o} value={o}>{o}</MenuItem>
                ))}
              </TextField>
              <TextField label="Şirket Unvanı" defaultValue="Nordic Yaşam Teknolojileri Tic. Ltd. Şti." />
              <TextField label="Vergi Dairesi" defaultValue="Beşiktaş V.D." />
              <TextField label="Vergi No / T.C." defaultValue="6310849210" />
              <TextField label="MERSİS No" defaultValue="0631084921000001" sx={{ gridColumn: { sm: 'span 2' } }} />
              <TextField label="Şirket Adresi" defaultValue="Nisbetiye Cad. Aytar Sok. No:18 K:3" sx={{ gridColumn: { sm: 'span 2' } }} />
              <TextField label="İl / İlçe / Posta" defaultValue="İstanbul / Beşiktaş / 34340" sx={{ gridColumn: { sm: 'span 2' } }} />
            </Box>
          </Section>

          <Section title="Ödeme Bilgileri" tag="Hakediş Hesabı">
            <Box sx={{ display: 'grid', gap: 4 }}>
              <TextField label="IBAN" defaultValue="TR48 0006 2000 4120 0006 2984 15" />
              <TextField label="Hesap Sahibi Adı" defaultValue="Nordic Yaşam Teknolojileri Tic. Ltd. Şti." />
              <TextField label="Banka Bilgisi" defaultValue="Garanti BBVA (IBAN üzerinden doğrulandı)" disabled />
              <Button type="submit" variant="contained" sx={{ justifySelf: 'flex-end' }}>
                Kaydet
              </Button>
            </Box>
          </Section>
        </Box>
      </Box>
    </>
  );
}
