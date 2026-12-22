import { Box, Button, TextField } from '@mui/material';
import { useState, type FormEvent } from 'react';
import { toast } from 'react-toastify';
import { authService } from '../../api/services/authService';
import { useAuth } from '../../context/AuthContext';
import PageTitle from '../../components/common/PageTitle';
import SectionCard from '../../components/common/SectionCard';

const grid2 = { display: 'grid', gap: 4, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } } as const;

export default function AccountInfoPage() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({
    firstName: user?.firstName ?? '',
    lastName: user?.lastName ?? '',
    email: user?.email ?? '',
    phone: user?.phone ?? '',
  });
  const [pw, setPw] = useState({ current: '', next: '', repeat: '' });
  const [saving, setSaving] = useState(false);

  const saveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await authService.updateProfile(form);
      setUser({ ...updated, role: user?.role ?? 'buyer' });
      toast.success('Bilgileriniz güncellendi');
    } finally {
      setSaving(false);
    }
  };

  const savePassword = (e: FormEvent) => {
    e.preventDefault();
    if (pw.next !== pw.repeat) return toast.error('Yeni şifreler eşleşmiyor');
    toast.success('Şifreniz güncellendi');
    setPw({ current: '', next: '', repeat: '' });
  };

  return (
    <>
      <PageTitle title="Hesabım" />
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <SectionCard title="Kişisel Bilgiler">
          <Box component="form" onSubmit={saveProfile} sx={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            <Box sx={grid2}>
              <TextField label="Ad" required value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
              <TextField label="Soyad" required value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
              <TextField label="E-posta" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              <TextField label="Telefon numarası" type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </Box>
            <Button type="submit" variant="contained" loading={saving} sx={{ alignSelf: 'flex-end' }}>
              Bilgileri Güncelle
            </Button>
          </Box>
        </SectionCard>

        <SectionCard title="Şifre Değiştir">
          <Box component="form" onSubmit={savePassword} sx={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            <TextField label="Mevcut Şifre" type="password" required placeholder="••••••••" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} />
            <Box sx={grid2}>
              <TextField label="Yeni Şifre" type="password" required placeholder="En az 8 karakter" slotProps={{ htmlInput: { minLength: 8 } }} value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} />
              <TextField label="Yeni Şifre Tekrar" type="password" required placeholder="Şifreyi tekrar girin" value={pw.repeat} onChange={(e) => setPw({ ...pw, repeat: e.target.value })} />
            </Box>
            <Button type="submit" variant="outlined" color="primary" sx={{ alignSelf: 'flex-end' }}>
              Şifreyi Güncelle
            </Button>
          </Box>
        </SectionCard>
      </Box>
    </>
  );
}
