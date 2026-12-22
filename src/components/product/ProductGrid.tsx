import { Box } from '@mui/material';
import type { Product } from '../../types';
import ProductCard from './ProductCard';

interface Props {
  products: Product[];
  actionLabel?: string;
}

export default function ProductGrid({ products, actionLabel }: Props) {
  return (
    <Box
      sx={{
        display: 'grid',
        gap: 4,
        gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
      }}
    >
      {products.map((p) => (
        <ProductCard key={p.id} product={p} actionLabel={actionLabel} />
      ))}
    </Box>
  );
}
