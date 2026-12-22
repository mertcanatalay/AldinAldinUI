import FavoriteBorder from '@mui/icons-material/FavoriteBorder';
import { useShop } from '../../context/ShopContext';
import PageTitle from '../../components/common/PageTitle';
import ProductGrid from '../../components/product/ProductGrid';
import EmptyState from '../../components/common/EmptyState';

export default function FavoritesPage() {
  const { favorites } = useShop();

  return (
    <>
      <PageTitle title="Favorilerim" meta={`${favorites.length} ürün`} />
      {favorites.length === 0 ? (
        <EmptyState
          icon={<FavoriteBorder />}
          title="Favori listeniz boş"
          description="Beğendiğiniz ürünleri kalp simgesiyle favorilerinize ekleyebilirsiniz."
          actionLabel="Ürünleri Keşfet"
          actionTo="/products"
        />
      ) : (
        <ProductGrid products={favorites} />
      )}
    </>
  );
}
