import { Box, Button, Checkbox, FormControlLabel, IconButton, InputAdornment, TextField, Typography } from '@mui/material';
import MailOutline from '@mui/icons-material/MailOutlineOutlined';
import LockOutlined from '@mui/icons-material/LockOutlined';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import VerifiedUserOutlined from '@mui/icons-material/VerifiedUserOutlined';
import LocalShippingOutlined from '@mui/icons-material/LocalShippingOutlined';
import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import AuthSplitCard from '../../components/common/AuthSplitCard';
import { colors } from '../../theme/tokens';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const from = (useLocation().state as { from?: string } | null)?.from;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login({ email, password });
      toast.success(`Hoş geldiniz, ${user.firstName}!`);
      navigate(from ?? (user.role === 'seller' ? '/seller' : '/'), { replace: true });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthSplitCard
      eyebrow="Alıcı & Satıcı Girişi"
      title="AldinAldin hesabınıza hoş geldiniz"
      description="Siparişlerinizi takip etmek, favorilerinize ulaşmak veya satıcı panelinizi yönetmek için giriş yapın."
      features={[
        { icon: <VerifiedUserOutlined />, text: 'Güvenli e-posta ve şifre doğrulaması' },
        { icon: <LocalShippingOutlined />, text: 'Anlık kargo ve sipariş yönetimi' },
      ]}
    >
      <Typography variant="h3" component="h2">
        Giriş Yap
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 8 }}>
        E-posta adresiniz ve şifreniz ile oturum açın
      </Typography>

      <Box component="form" onSubmit={onSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
        <TextField
          label="E-posta"
          type="email"
          required
          placeholder="ornek@eposta.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          slotProps={{ input: { startAdornment: <InputAdornment position="start"><MailOutline fontSize="small" /></InputAdornment> } }}
        />
        <Box>
          <TextField
            label="Şifre"
            type={showPassword ? 'text' : 'password'}
            required
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            slotProps={{
              input: {
                startAdornment: <InputAdornment position="start"><LockOutlined fontSize="small" /></InputAdornment>,
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton aria-label="Şifreyi göster" onClick={() => setShowPassword((s) => !s)} edge="end">
                      {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          />
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
            <FormControlLabel
              control={<Checkbox size="small" checked={remember} onChange={(e) => setRemember(e.target.checked)} />}
              label={<Typography variant="body2">Oturumu açık tut</Typography>}
            />
            <Typography component={Link} to="/forgot-password" variant="subtitle2" sx={{ color: colors.primary, '&:hover': { textDecoration: 'underline' } }}>
              Şifremi Unuttum
            </Typography>
          </Box>
        </Box>
        <Button type="submit" variant="contained" size="large" fullWidth loading={loading}>
          Giriş Yap
        </Button>
        <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
          Alıcı veya satıcı hesabı açmak için{' '}
          <Typography component={Link} to="/register" variant="subtitle1" sx={{ color: colors.primary }}>
            Kayıt Olun
          </Typography>
        </Typography>
      </Box>
    </AuthSplitCard>
  );
}
