import { Box, Button, InputAdornment, TextField, Typography } from '@mui/material';
import LockOutlined from '@mui/icons-material/LockOutlined';
import LockReset from '@mui/icons-material/LockReset';
import CheckCircle from '@mui/icons-material/CheckCircle';
import ErrorOutline from '@mui/icons-material/ErrorOutlineOutlined';
import VerifiedUserOutlined from '@mui/icons-material/VerifiedUserOutlined';
import ScheduleOutlined from '@mui/icons-material/ScheduleOutlined';
import { useState, type FormEvent, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router';
import { toast } from 'react-toastify';
import { authService } from '../../api/services/authService';
import AuthSplitCard from '../../components/common/AuthSplitCard';
import { colors } from '../../theme/tokens';

const adornment = (icon: ReactNode) => ({ input: { startAdornment: <InputAdornment position="start">{icon}</InputAdornment> } });

function Result({ icon, bg, fg, title, text, action }: { icon: ReactNode; bg: string; fg: string; title: string; text: string; action: ReactNode }) {
  return (
    <Box sx={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
      <Box sx={{ width: 72, height: 72, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: bg, color: fg, '& svg': { fontSize: 40 } }}>{icon}</Box>
      <Typography variant="h3" component="h2">{title}</Typography>
      <Typography variant="body2" color="text.secondary">{text}</Typography>
      {action}
    </Box>
  );
}

/** E-postadaki bağlantıdan açılır: /reset-password?email=...&code=... */
export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const email = params.get('email');
  const code = params.get('code');
  const token = email && code;   // bağlantı geçerli mi
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (password !== password2) {
      toast.error('Şifreler eşleşmiyor');
      return;
    }
    setLoading(true);
    try {
      await authService.resetPassword(email!, code!, password);
      setDone(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthSplitCard
      eyebrow="Hesap Kurtarma"
      title="Yeni şifrenizi belirleyin"
      description="E-postanıza gönderdiğimiz bağlantı ile hesabınız için yeni bir şifre oluşturabilirsiniz."
      features={[
        { icon: <VerifiedUserOutlined />, text: 'Bağlantı yalnızca bir kez kullanılabilir' },
        { icon: <ScheduleOutlined />, text: 'Bağlantı 30 dakika boyunca geçerlidir' },
      ]}
    >
      {!token ? (
        <Result
          icon={<ErrorOutline />}
          bg={colors.errorContainer}
          fg={colors.onErrorContainer}
          title="Bağlantı geçersiz"
          text="Şifre yenileme bağlantısı geçersiz veya süresi dolmuş. Lütfen yeni bir bağlantı isteyin."
          action={<Button component={Link} to="/forgot-password" variant="contained" size="large">Yeni Bağlantı İste</Button>}
        />
      ) : done ? (
        <Result
          icon={<CheckCircle />}
          bg={colors.successContainer}
          fg={colors.success}
          title="Şifreniz Güncellendi"
          text="Yeni şifrenizle AldinAldin hesabınıza güvenle giriş yapabilirsiniz."
          action={<Button component={Link} to="/login" variant="contained" size="large">Giriş Sayfasına Git</Button>}
        />
      ) : (
        <Box component="form" onSubmit={submit} sx={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
          <Box>
            <Typography variant="h3" component="h2">Yeni Şifre Belirleyin</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>En az 8 karakterli güçlü bir şifre oluşturun</Typography>
          </Box>
          <TextField label="Yeni Şifre" type="password" required placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} slotProps={{ ...adornment(<LockOutlined fontSize="small" />), htmlInput: { minLength: 8 } }} />
          <TextField label="Yeni Şifre Tekrar" type="password" required placeholder="••••••••" value={password2} onChange={(e) => setPassword2(e.target.value)} slotProps={adornment(<LockReset fontSize="small" />)} />
          <Button type="submit" variant="contained" size="large" loading={loading}>Şifreyi Güncelle</Button>
        </Box>
      )}
    </AuthSplitCard>
  );
}
