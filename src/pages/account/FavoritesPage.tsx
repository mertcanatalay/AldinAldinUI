import { Box } from '@mui/material';
import FavoriteBorder from '@mui/icons-material/FavoriteBorder';
import { useEffect, useState } from 'react';
import { useShop } from '../../context/ShopContext';
import { favoriteService } from '../../api/services/favoriteService';
import { useAsync } from '../../hooks/useAsync';
import PageTitle from '../../components/common/PageTitle';
import PageLoader from '../../components/common/PageLoader';
import ProductGrid from '../../components/product/ProductGrid';
import EmptyState from '../../components/common/EmptyState';
import ListPagination from '../../components/common/ListPagination';
import type { Paged, Product } from '../../types';

const PAGE_SIZE = 24;

export default function FavoritesPage() {
  const { favorites, serverFavorites, favoriteCount } = useShop();
  const [page, setPage] = useState(1);
  // hesaptaki favoriler sunucudan sayfalı; bir favori kaldırılınca (sayı değişince) sayfa yenilenir
  const { data: remote, loading } = useAsync<Paged<Product> | null>(
    () => (serverFavorites ? favoriteService.getPage(page, PAGE_SIZE) : Promise.resolve(null)),
    [serverFavorites, page, favoriteCount],
  );
  const local: Paged<Product> = { items: favorites.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), total: favorites.length, page, pageSize: PAGE_SIZE };
  const result = serverFavorites ? remote : local;
  // son sayfadaki son ürün kaldırılınca boş sayfada kalmasın: geçerli son sayfaya dön
  const lastPage = Math.max(1, Math.ceil((result?.total ?? 0) / PAGE_SIZE));
  useEffect(() => {
    if (result && page > lastPage) setPage(lastPage);
  }, [result, page, lastPage]);
  const goToPage = (p: number) => {
    setPage(p);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <PageTitle title="Favorilerim" meta={`${favoriteCount} ürün`} />
      {!result && loading ? (
        <PageLoader />
      ) : !result || result.items.length === 0 ? (
        <EmptyState
          icon={<FavoriteBorder />}
          title="Favori listeniz boş"
          description="Beğendiğiniz ürünleri kalp simgesiyle favorilerinize ekleyebilirsiniz."
          actionLabel="Ürünleri Keşfet"
          actionTo="/products"
        />
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <ProductGrid products={result.items} />
          <ListPagination page={page} pageSize={PAGE_SIZE} total={result.total} onChange={goToPage} unit="ürün" />
        </Box>
      )}
    </>
  );
}
