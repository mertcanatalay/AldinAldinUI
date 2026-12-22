import { Box, Button, InputAdornment, Step, StepLabel, Stepper, TextField, Typography } from '@mui/material';
import MailOutline from '@mui/icons-material/MailOutlineOutlined';
import PinOutlined from '@mui/icons-material/PinOutlined';
import LockOutlined from '@mui/icons-material/LockOutlined';
import LockReset from '@mui/icons-material/LockReset';
import CheckCircle from '@mui/icons-material/CheckCircle';
import VerifiedUserOutlined from '@mui/icons-material/VerifiedUserOutlined';
import ScheduleOutlined from '@mui/icons-material/ScheduleOutlined';
import { useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router';
import { toast } from 'react-toastify';
import { authService } from '../../api/services/authService';
import AuthSplitCard from '../../components/common/AuthSplitCard';
import { colors } from '../../theme/tokens';

const adornment = (icon: ReactNode) => ({ input: { startAdornment: <InputAdornment position="start">{icon}</InputAdornment> } });

export default function ForgotPasswordPage() {
  const [step, setStep] = useState(0);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [loading, setLoading] = useState(false);

  const run = async (e: FormEvent, action: () => Promise<void>) => {
    e.preventDefault();
    setLoading(true);
    try {
      await action();
      setStep((s) => s + 1);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthSplitCard
      eyebrow="Hesap Kurtarma"
      title="Şifrenizi birkaç adımda güvenle yenileyin"
      description="Kayıtlı e-posta adresinize gönderilecek tek kullanımlık doğrulama kodu ile yeni şifrenizi hemen belirleyebilirsiniz."
      features={[
        { icon: <VerifiedUserOutlined />, text: 'Tek kullanımlık 6 haneli doğrulama kodu' },
        { icon: <ScheduleOutlined />, text: 'Kod 10 dakika boyunca geçerlidir' },
      ]}
    >
      {step < 3 && (
        <Stepper activeStep={step} alternativeLabel sx={{ mb: 8 }}>
          {['E-posta', 'Doğrulama', 'Yeni Şifre'].map((l) => (
            <Step key={l}>
              <StepLabel>{l}</StepLabel>
            </Step>
          ))}
        </Stepper>
      )}

      {step === 0 && (
        <Box component="form" onSubmit={(e) => run(e, () => authService.sendResetCode(email))} sx={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
          <Box>
            <Typography variant="h3" component="h2">Şifremi Unuttum</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>Hesabınıza kayıtlı e-posta adresini girin</Typography>
          </Box>
          <TextField label="E-posta Adresi" type="email" required placeholder="zeynep.kaya@mail.com" value={email} onChange={(e) => setEmail(e.target.value)} slotProps={adornment(<MailOutline fontSize="small" />)} />
          <Button type="submit" variant="contained" size="large" loading={loading}>Doğrulama Kodu Gönder</Button>
          <Button component={Link} to="/login" color="primary">Giriş ekranına dön</Button>
        </Box>
      )}

      {step === 1 && (
        <Box component="form" onSubmit={(e) => run(e, () => authService.verifyResetCode(email, code))} sx={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
          <Box>
            <Typography variant="h3" component="h2">Kodu Doğrulayın</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              <strong>{email}</strong> adresine gönderilen 6 haneli kodu girin.
            </Typography>
          </Box>
          <TextField
            label="Doğrulama Kodu"
            required
            placeholder="482910"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            slotProps={{ ...adornment(<PinOutlined fontSize="small" />), htmlInput: { inputMode: 'numeric', minLength: 6, style: { letterSpacing: 6 } } }}
          />
          <Button type="submit" variant="contained" size="large" loading={loading}>Kodu Doğrula</Button>
          <Button onClick={() => setStep(0)}>E-posta adresini değiştir</Button>
        </Box>
      )}

      {step === 2 && (
        <Box
          component="form"
          onSubmit={(e) => {
            if (password !== password2) {
              e.preventDefault();
              toast.error('Şifreler eşleşmiyor');
              return;
            }
            run(e, () => authService.resetPassword(email, code, password));
          }}
          sx={{ display: 'flex', flexDirection: 'column', gap: 5 }}
        >
          <Box>
            <Typography variant="h3" component="h2">Yeni Şifre Belirleyin</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>En az 8 karakterli güçlü bir şifre oluşturun</Typography>
          </Box>
          <TextField label="Yeni Şifre" type="password" required placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} slotProps={{ ...adornment(<LockOutlined fontSize="small" />), htmlInput: { minLength: 8 } }} />
          <TextField label="Yeni Şifre Tekrar" type="password" required placeholder="••••••••" value={password2} onChange={(e) => setPassword2(e.target.value)} slotProps={adornment(<LockReset fontSize="small" />)} />
          <Button type="submit" variant="contained" size="large" loading={loading}>Şifreyi Güncelle</Button>
        </Box>
      )}

      {step === 3 && (
        <Box sx={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
          <Box sx={{ width: 72, height: 72, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: colors.successContainer, color: colors.success }}>
            <CheckCircle sx={{ fontSize: 40 }} />
          </Box>
          <Typography variant="h3" component="h2">Şifreniz Güncellendi</Typography>
          <Typography variant="body2" color="text.secondary">Yeni şifrenizle AldinAldin hesabınıza güvenle giriş yapabilirsiniz.</Typography>
          <Button component={Link} to="/login" variant="contained" size="large">Giriş Sayfasına Git</Button>
        </Box>
      )}
    </AuthSplitCard>
  );
}
