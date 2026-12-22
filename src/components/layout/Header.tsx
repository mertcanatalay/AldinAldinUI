import { Badge, Box, Button, Container, IconButton, InputBase } from '@mui/material';
import FavoriteBorder from '@mui/icons-material/FavoriteBorder';
import ShoppingCartOutlined from '@mui/icons-material/ShoppingCartOutlined';
import PersonOutline from '@mui/icons-material/PersonOutlineOutlined';
import Search from '@mui/icons-material/Search';
import { useState, type FormEvent } from 'react';
import { Link, NavLink, useNavigate, useSearchParams } from 'react-router';
import BrandLogo from '../common/BrandLogo';
import { useShop } from '../../context/ShopContext';
import { useAuth } from '../../context/AuthContext';
import { HEADER_CATEGORIES } from '../../utils/constants';
import { colors, motion, radius } from '../../theme/tokens';

const navLinkSx = {
  fontFamily: 'Manrope',
  fontWeight: 600,
  fontSize: 13,
  py: 1,
  whiteSpace: 'nowrap',
  color: colors.onSurfaceVariant,
  borderBottom: '2px solid transparent',
  transition: `color ${motion.stateChange}`,
  '&:hover': { color: colors.primary },
  '&.active': { color: colors.primary, borderColor: colors.primary },
} as const;

export default function Header() {
  const { cartCount } = useShop();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const activeCategory = params.get('category');
  const [search, setSearch] = useState(params.get('q') ?? '');

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    navigate(search.trim() ? `/products?q=${encodeURIComponent(search.trim())}` : '/products');
  };

  return (
    <Box
      component="header"
      sx={{
        position: 'sticky',
        top: 0,
        zIndex: 30,
        bgcolor: colors.surfaceContainerLowest,
        borderBottom: `1px solid ${colors.outlineVariant}`,
      }}
    >
      <Container maxWidth="lg" sx={{ height: 80, display: 'flex', alignItems: 'center', gap: 6 }}>
        <BrandLogo />

        <Box component="nav" aria-label="Ana kategoriler" sx={{ display: { xs: 'none', lg: 'flex' }, gap: 5 }}>
          <Box component={NavLink} to="/" end sx={navLinkSx}>
            Keşfet
          </Box>
          {HEADER_CATEGORIES.map((c) => (
            <Box
              key={c}
              component={Link}
              to={`/products?category=${encodeURIComponent(c)}`}
              className={activeCategory === c ? 'active' : undefined}
              sx={navLinkSx}
            >
              {c}
            </Box>
          ))}
        </Box>

        <Box
          component="form"
          role="search"
          onSubmit={onSearch}
          sx={{
            flex: 1,
            maxWidth: 448,
            display: { xs: 'none', md: 'flex' },
            alignItems: 'center',
            gap: 2,
            px: 3.5,
            height: 42,
            borderRadius: `${radius.full}px`,
            bgcolor: colors.surfaceContainerLow,
            border: `1px solid ${colors.outlineVariant}`,
            '&:focus-within': { bgcolor: colors.surfaceContainerLowest, borderColor: colors.primary },
          }}
        >
          <Search sx={{ fontSize: 20, color: colors.onSurfaceVariant }} />
          <InputBase
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Ürün, marka veya kategori ara..."
            inputProps={{ 'aria-label': 'Ürün, marka veya kategori ara', type: 'search' }}
            sx={{ flex: 1, fontSize: 14 }}
          />
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, ml: 'auto' }}>
          <IconButton
            component={Link}
            to="/account/favorites"
            aria-label="Favorilerim"
            sx={{ border: `1px solid ${colors.outlineVariant}`, width: 40, height: 40, color: colors.onSurface }}
          >
            <FavoriteBorder sx={{ fontSize: 20 }} />
          </IconButton>
          <Button
            component={Link}
            to="/cart"
            variant="outlined"
            color="inherit"
            aria-label={`Sepetim (${cartCount} ürün)`}
            startIcon={<ShoppingCartOutlined sx={{ color: colors.primary }} />}
            sx={{ fontSize: 13, px: 4, gap: 1 }}
          >
            Sepet
            <Badge
              badgeContent={cartCount}
              showZero
              color="secondary"
              sx={{ ml: 3, '& .MuiBadge-badge': { position: 'static', transform: 'none', fontWeight: 600 } }}
            />
          </Button>
          <Button
            component={Link}
            to={isAuthenticated ? '/account' : '/login'}
            variant="contained"
            startIcon={<PersonOutline sx={{ fontSize: 18 }} />}
            sx={{ fontSize: 13, px: 4, display: { xs: 'none', sm: 'inline-flex' } }}
          >
            {isAuthenticated ? 'Hesabım' : 'Giriş Yap'}
          </Button>
        </Box>
      </Container>
    </Box>
  );
}
