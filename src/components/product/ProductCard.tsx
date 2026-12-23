import { Box, Button, Card, Chip, IconButton, Typography } from '@mui/material';
import Favorite from '@mui/icons-material/Favorite';
import FavoriteBorder from '@mui/icons-material/FavoriteBorder';
import Star from '@mui/icons-material/Star';
import AddShoppingCart from '@mui/icons-material/AddShoppingCartOutlined';
import { Link } from 'react-router';
import type { Product } from '../../types';
import { useShop } from '../../context/ShopContext';
import { formatPrice } from '../../utils/format';
import { colors, motion, radius } from '../../theme/tokens';

interface Props {
  product: Product;
  actionLabel?: string;
  showRating?: boolean;
}

export default function ProductCard({ product, actionLabel = 'Sepete Ekle', showRating = true }: Props) {
  const { addToCart, isFavorite, toggleFavorite } = useShop();
  const fav = isFavorite(product.id);
  const url = `/product/${product.id}`;

  return (
    <Card
      sx={{
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        transition: `border-color ${motion.stateChange}`,
        '&:hover': { borderColor: colors.outline },
        '&:hover img': { transform: 'scale(1.03)' },
      }}
    >
      <Box sx={{ position: 'relative', aspectRatio: '1 / 1', bgcolor: colors.surfaceContainerLow, overflow: 'hidden' }}>
        <Link to={url}>
          <Box
            component="img"
            src={product.image}
            alt={product.name}
            loading="lazy"
            sx={{ width: '100%', height: '100%', objectFit: 'cover', transition: `transform ${motion.surfaceEnter}` }}
          />
        </Link>
        <IconButton
          aria-label={fav ? 'Favorilerden çıkar' : 'Favorilere ekle'}
          onClick={() => toggleFavorite(product)}
          sx={{
            position: 'absolute',
            top: 12,
            right: 12,
            bgcolor: colors.surfaceContainerLowest,
            border: `1px solid ${colors.outlineVariant}`,
            color: fav ? colors.error : colors.onSurface,
            '&:hover': { bgcolor: colors.surfaceContainerLow },
          }}
          size="small"
        >
          {fav ? <Favorite fontSize="small" /> : <FavoriteBorder fontSize="small" />}
        </IconButton>
      </Box>

      <Box sx={{ p: 4, display: 'flex', flexDirection: 'column', gap: 2, flex: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Chip
            label={product.category}
            size="small"
            sx={{ bgcolor: colors.surfaceContainerLow, color: colors.onSurfaceVariant, fontSize: 11, height: 22 }}
          />
          {showRating && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Star sx={{ fontSize: 16, color: colors.secondaryContainer }} />
              <Typography variant="subtitle2" className="tabular-nums">
                {product.rating}
              </Typography>
            </Box>
          )}
        </Box>
        <Typography
          component={Link}
          to={url}
          variant="h6"
          sx={{
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            minHeight: 44,
            '&:hover': { color: colors.primary, textDecoration: 'underline' },
          }}
        >
          {product.name}
        </Typography>
        <Box sx={{ mt: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
          <Box>
            <Typography variant="h4" className="tabular-nums">
              {formatPrice(product.price)}
            </Typography>
            {(product.offerCount ?? 0) > 1 && (
              <Typography variant="caption" color="text.secondary">
                {product.offerCount} satıcı
              </Typography>
            )}
          </Box>
          <Button
            variant="contained"
            size="small"
            startIcon={<AddShoppingCart sx={{ fontSize: 18 }} />}
            onClick={() => addToCart(product)}
            sx={{ minHeight: 36, borderRadius: `${radius.full}px`, px: 4 }}
          >
            {actionLabel}
          </Button>
        </Box>
      </Box>
    </Card>
  );
}
