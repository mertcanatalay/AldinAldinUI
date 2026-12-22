import { Box, Button, Container, MenuItem, TextField, Typography } from '@mui/material';
import MailOutline from '@mui/icons-material/MailOutlineOutlined';
import PhoneOutlined from '@mui/icons-material/PhoneOutlined';
import ScheduleOutlined from '@mui/icons-material/ScheduleOutlined';
import LocationOnOutlined from '@mui/icons-material/LocationOnOutlined';
import { useState, type FormEvent, type ReactNode } from 'react';
import { toast } from 'react-toastify';
import { supportService } from '../../api/services/supportService';
import PageTitle from '../../components/common/PageTitle';
import SectionCard from '../../components/common/SectionCard';
import { useAuth } from '../../context/AuthContext';
import { colors, radius } from '../../theme/tokens';

const TOPICS = ['Sipariş', 'İade ve Değişim', 'Ödeme', 'Hesap', 'Satıcı Olmak', 'Diğer'];

const CONTACTS: { icon: ReactNode; label: string; value: string }[] = [
  { icon: <PhoneOutlined />, label: 'Müşteri Hizmetleri', value: '0850 000 00 00' },
  { icon: <MailOutline />, label: 'E-posta', value: 'destek@aldinaldin.com' },
  { icon: <ScheduleOutlined />, label: 'Çalışma Saatleri', value: 'Her gün 09:00 – 22:00' },
  { icon: <LocationOnOutlined />, label: 'Adres', value: 'Maslak Mah. Büyükdere Cad. No:1, Sarıyer / İstanbul' },
];

export default function ContactPage() {
  const { user } = useAuth();
  const [sending, setSending] = useState(false);
  const [formKey, setFormKey] = useState(0);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setSending(true);
    try {
      await supportService.sendMessage(data);
      toast.success('Mesajınız alındı. En kısa sürede dönüş yapacağız.');
      setFormKey((k) => k + 1);
    } finally {
      setSending(false);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 10 }}>
      <PageTitle breadcrumbs={[{ label: 'Ana Sayfa', to: '/' }, { label: 'İletişim' }]} title="İletişim" />
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 360px' }, gap: 6, alignItems: 'start' }}>
        <SectionCard title="Bize yazın" subtitle="Ortalama yanıt süremiz 2 saattir.">
          <Box key={formKey} component="form" onSubmit={submit} sx={{ display: 'grid', gap: 5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
            <TextField name="name" label="Ad Soyad" required defaultValue={user ? `${user.firstName} ${user.lastName}` : ''} />
            <TextField name="email" label="E-posta" type="email" required defaultValue={user?.email ?? ''} />
            <TextField name="topic" label="Konu" select required defaultValue="Sipariş">
              {TOPICS.map((t) => (
                <MenuItem key={t} value={t}>{t}</MenuItem>
              ))}
            </TextField>
            <TextField name="orderNo" label="Sipariş No (varsa)" placeholder="ALD-4821" />
            <TextField name="message" label="Mesajınız" required multiline minRows={5} sx={{ gridColumn: { sm: 'span 2' } }} slotProps={{ htmlInput: { minLength: 10 } }} />
            <Box sx={{ gridColumn: { sm: 'span 2' }, display: 'flex', justifyContent: 'flex-end' }}>
              <Button type="submit" variant="contained" size="large" loading={sending}>Gönder</Button>
            </Box>
          </Box>
        </SectionCard>

        <SectionCard title="İletişim bilgileri">
          <Box sx={{ display: 'grid', gap: 5 }}>
            {CONTACTS.map((c) => (
              <Box key={c.label} sx={{ display: 'flex', gap: 3 }}>
                <Box sx={{ width: 40, height: 40, flexShrink: 0, borderRadius: `${radius.md}px`, display: 'grid', placeItems: 'center', bgcolor: colors.surfaceContainerLow, color: colors.primary }}>
                  {c.icon}
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">{c.label}</Typography>
                  <Typography variant="subtitle1">{c.value}</Typography>
                </Box>
              </Box>
            ))}
          </Box>
        </SectionCard>
      </Box>
    </Container>
  );
}
