import { Box, Button, IconButton, Typography } from '@mui/material';
import ArrowForward from '@mui/icons-material/ArrowForward';
import ChevronLeft from '@mui/icons-material/ChevronLeft';
import ChevronRight from '@mui/icons-material/ChevronRight';
import LocalOffer from '@mui/icons-material/LocalOffer';
import Bolt from '@mui/icons-material/Bolt';
import LocalShipping from '@mui/icons-material/LocalShipping';
import Spa from '@mui/icons-material/Spa';
import FitnessCenter from '@mui/icons-material/FitnessCenter';
import ChildFriendly from '@mui/icons-material/ChildFriendly';
import type { SvgIconComponent } from '@mui/icons-material';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { colors, radius } from '../../theme/tokens';

interface Campaign {
  id: string;
  eyebrow: string;
  title: string;
  text: string;
  cta: string;
  to: string;
  background: string;
  /** sağdaki görsel alan: büyük ifade + ikon */
  highlight: string;
  highlightCaption: string;
  icon: SvgIconComponent;
}

// Şimdilik sabit kampanyalar; ileride admin panelinden yönetilebilir
const CAMPAIGNS: Campaign[] = [
  {
    id: 'kis-indirimi',
    eyebrow: 'Yılsonu İndirimleri',
    title: 'Seçili ürünlerde %40\'a varan indirim',
    text: 'Yılın son fırsatları stoklarla sınırlı. Kaçırmadan sepetine ekle.',
    cta: 'Fırsatları Gör',
    to: '/products',
    background: `linear-gradient(120deg, ${colors.primary} 0%, #4A2C7A 100%)`,
    highlight: '%40',
    highlightCaption: "'a varan indirim",
    icon: LocalOffer,
  },
  {
    id: 'elektronik',
    eyebrow: 'Teknoloji Haftası',
    title: 'Elektronikte aynı gün kargo',
    text: 'Telefon, kulaklık ve aksesuarlar bugün sipariş ver, bugün kargoda.',
    cta: 'Elektroniğe Göz At',
    to: '/products?category=Elektronik',
    background: 'linear-gradient(120deg, #0F3D5E 0%, #1E6F8C 100%)',
    highlight: 'Bugün',
    highlightCaption: 'sipariş ver, bugün kargoda',
    icon: Bolt,
  },
  {
    id: 'ev-yasam',
    eyebrow: 'Evini Yenile',
    title: 'Ev & Yaşam\'da ücretsiz kargo',
    text: '₺500 ve üzeri alışverişlerde kargo bizden.',
    cta: 'Keşfet',
    to: '/products?category=' + encodeURIComponent('Ev & Yaşam'),
    background: 'linear-gradient(120deg, #7A3B12 0%, #C2621E 100%)',
    highlight: '₺0',
    highlightCaption: 'kargo, ₺500 ve üzeri',
    icon: LocalShipping,
  },
  {
    id: 'kozmetik',
    eyebrow: 'Bakım Zamanı',
    title: 'Kozmetikte 2 al 1 öde',
    text: 'Cilt bakımından parfüme seçili ürünlerde ikinci ürün bizden.',
    cta: 'Kozmetiği Keşfet',
    to: '/products?category=' + encodeURIComponent('Kozmetik & Kişisel Bakım'),
    background: 'linear-gradient(120deg, #7A1F4B 0%, #B8437A 100%)',
    highlight: '2=1',
    highlightCaption: 'seçili bakım ürünlerinde',
    icon: Spa,
  },
  {
    id: 'spor',
    eyebrow: 'Harekete Geç',
    title: 'Spor & Outdoor\'da yeni sezon',
    text: 'Koşu, kamp ve fitness ekipmanlarında yeni gelen ürünler.',
    cta: 'Spora Göz At',
    to: '/products?category=' + encodeURIComponent('Spor & Outdoor'),
    background: 'linear-gradient(120deg, #14532D 0%, #2E8B57 100%)',
    highlight: 'Yeni',
    highlightCaption: 'sezon ürünleri raflarda',
    icon: FitnessCenter,
  },
  {
    id: 'anne-bebek',
    eyebrow: 'Minikler İçin',
    title: 'Anne & Bebek ürünlerinde %25 indirim',
    text: 'Bez, mama ve bebek bakım ürünlerinde sepette ek indirim.',
    cta: 'Ürünleri Gör',
    to: '/products?category=' + encodeURIComponent('Anne & Bebek'),
    background: 'linear-gradient(120deg, #1E3A8A 0%, #5B7FD6 100%)',
    highlight: '%25',
    highlightCaption: 'sepette ek indirim',
    icon: ChildFriendly,
  },
];

const INTERVAL = 6000;

/** Ana sayfa kampanya slaytı: otomatik döner, üzerine gelince durur */
export default function HomeHero() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = CAMPAIGNS.length;
  const go = (i: number) => setIndex((i + count) % count);

  useEffect(() => {
    if (paused || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const t = window.setTimeout(() => setIndex((i) => (i + 1) % count), INTERVAL);
    return () => window.clearTimeout(t);
  }, [index, paused, count]);

  return (
    <Box
      component="section"
      aria-roledescription="carousel"
      aria-label="Kampanyalar"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      sx={{ position: 'relative', borderRadius: `${radius.xl}px`, overflow: 'hidden', color: '#fff' }}
    >
      <Box sx={{ display: 'flex', transform: `translateX(-${index * 100}%)`, transition: 'transform .6s ease', '@media (prefers-reduced-motion: reduce)': { transition: 'none' } }}>
        {CAMPAIGNS.map((c, i) => (
          <Box
            key={c.id}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} / ${count}`}
            aria-hidden={i !== index}
            sx={{
              flex: '0 0 100%',
              background: c.background,
              px: { xs: 4, md: 8 },
              py: { xs: 5, md: 6 },
              minHeight: { xs: 240, md: 300 },
              display: 'grid',
              alignItems: 'center',
              gap: 4,
              gridTemplateColumns: { xs: '1fr', md: '3fr 2fr' },
            }}
          >
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, alignItems: 'flex-start' }}>
              <Typography variant="overline" sx={{ letterSpacing: 2, opacity: 0.85 }}>{c.eyebrow}</Typography>
              <Typography variant="h3" component="h2">{c.title}</Typography>
              <Typography variant="body1" sx={{ opacity: 0.85, maxWidth: '50ch' }}>{c.text}</Typography>
              <Button
                component={Link}
                to={c.to}
                tabIndex={i === index ? 0 : -1}
                endIcon={<ArrowForward />}
                size="large"
                sx={{ mt: 1, bgcolor: colors.secondaryContainer, color: colors.onSecondaryContainer, '&:hover': { bgcolor: '#F28A22' } }}
              >
                {c.cta}
              </Button>
            </Box>
            <CampaignVisual campaign={c} />
          </Box>
        ))}
      </Box>

      {count > 1 && (
        <>
          {[{ dir: -1, Icon: ChevronLeft, side: { left: 12 }, label: 'Önceki kampanya' }, { dir: 1, Icon: ChevronRight, side: { right: 12 }, label: 'Sonraki kampanya' }].map(
            ({ dir, Icon, side, label }) => (
              <IconButton
                key={label}
                aria-label={label}
                onClick={() => go(index + dir)}
                sx={{ position: 'absolute', top: '50%', transform: 'translateY(-50%)', ...side, color: '#fff', bgcolor: 'rgba(0,0,0,.25)', '&:hover': { bgcolor: 'rgba(0,0,0,.45)' }, display: { xs: 'none', sm: 'inline-flex' } }}
              >
                <Icon />
              </IconButton>
            ),
          )}
          <Box sx={{ position: 'absolute', bottom: 16, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 1 }}>
            {CAMPAIGNS.map((c, i) => (
              <Box
                key={c.id}
                component="button"
                type="button"
                aria-label={`${i + 1}. kampanya`}
                aria-current={i === index}
                onClick={() => go(i)}
                sx={{ all: 'unset', cursor: 'pointer', height: 8, width: i === index ? 24 : 8, borderRadius: 4, bgcolor: i === index ? '#fff' : 'rgba(255,255,255,.5)', transition: 'width .3s' }}
              />
            ))}
          </Box>
        </>
      )}
    </Box>
  );
}

/** Ürün görseli yerine: yarı saydam halkalar üzerinde büyük ifade ve kampanya ikonu */
function CampaignVisual({ campaign: c }: { campaign: Campaign }) {
  const Icon = c.icon;
  const ring = (size: number, sx: object) => (
    <Box aria-hidden sx={{ position: 'absolute', width: size, height: size, borderRadius: '50%', border: '1px solid rgba(255,255,255,.18)', ...sx }} />
  );
  return (
    <Box aria-hidden sx={{ display: { xs: 'none', md: 'flex' }, position: 'relative', height: 240, alignItems: 'center', justifyContent: 'center' }}>
      {ring(320, { bgcolor: 'rgba(255,255,255,.04)' })}
      {ring(220, { bgcolor: 'rgba(255,255,255,.06)' })}
      {ring(90, { top: 8, right: 24, bgcolor: 'rgba(255,255,255,.08)' })}
      <Box
        sx={{
          position: 'relative',
          width: 200,
          height: 200,
          borderRadius: '50%',
          bgcolor: 'rgba(255,255,255,.12)',
          backdropFilter: 'blur(6px)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          px: 3,
        }}
      >
        <Typography sx={{ fontSize: c.highlight.length > 3 ? 44 : 64, fontWeight: 800, lineHeight: 1, letterSpacing: -1 }}>{c.highlight}</Typography>
        <Typography variant="body2" sx={{ mt: 1, opacity: 0.85 }}>{c.highlightCaption}</Typography>
      </Box>
      <Box
        sx={{
          position: 'absolute',
          bottom: 16,
          left: '18%',
          width: 64,
          height: 64,
          borderRadius: '50%',
          bgcolor: colors.secondaryContainer,
          color: colors.onSecondaryContainer,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: 6,
          transform: 'rotate(-12deg)',
        }}
      >
        <Icon sx={{ fontSize: 32 }} />
      </Box>
    </Box>
  );
}
