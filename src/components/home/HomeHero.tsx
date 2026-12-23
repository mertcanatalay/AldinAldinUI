import { Box, Button, IconButton, Typography } from '@mui/material';
import ArrowForward from '@mui/icons-material/ArrowForward';
import ChevronLeft from '@mui/icons-material/ChevronLeft';
import ChevronRight from '@mui/icons-material/ChevronRight';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { colors, radius } from '../../theme/tokens';
import type { Product } from '../../types';

interface Campaign {
  id: string;
  eyebrow: string;
  title: string;
  text: string;
  cta: string;
  to: string;
  background: string;
  /** banner'da gösterilecek ürün görselleri bu kategoriden seçilir (yoksa herhangi bir ürün) */
  category?: string;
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
  },
  {
    id: 'elektronik',
    eyebrow: 'Teknoloji Haftası',
    title: 'Elektronikte aynı gün kargo',
    text: 'Telefon, kulaklık ve aksesuarlar bugün sipariş ver, bugün kargoda.',
    cta: 'Elektroniğe Göz At',
    to: '/products?category=Elektronik',
    background: 'linear-gradient(120deg, #0F3D5E 0%, #1E6F8C 100%)',
    category: 'Elektronik',
  },
  {
    id: 'ev-yasam',
    eyebrow: 'Evini Yenile',
    title: 'Ev & Yaşam\'da ücretsiz kargo',
    text: '₺500 ve üzeri alışverişlerde kargo bizden.',
    cta: 'Keşfet',
    to: '/products?category=' + encodeURIComponent('Ev & Yaşam'),
    background: 'linear-gradient(120deg, #7A3B12 0%, #C2621E 100%)',
    category: 'Ev & Yaşam',
  },
];

const INTERVAL = 6000;

/** Ana sayfa kampanya slaytı: otomatik döner, üzerine gelince durur */
export default function HomeHero({ products }: { products: Product[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = CAMPAIGNS.length;
  const go = (i: number) => setIndex((i + count) % count);

  useEffect(() => {
    if (paused || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const t = window.setTimeout(() => setIndex((i) => (i + 1) % count), INTERVAL);
    return () => window.clearTimeout(t);
  }, [index, paused, count]);

  const imagesFor = (c: Campaign) => {
    const pool = c.category ? products.filter((p) => p.category === c.category) : [];
    return (pool.length ? pool : products).slice(0, 2);
  };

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
            <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 2, justifyContent: 'flex-end' }}>
              {imagesFor(c).map((p, k) => (
                <Box
                  key={p.id}
                  component="img"
                  src={p.image}
                  alt=""
                  sx={{ width: 170, aspectRatio: '4 / 5', objectFit: 'cover', borderRadius: `${radius.lg}px`, boxShadow: 6, mt: k === 1 ? 6 : 0 }}
                />
              ))}
            </Box>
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
