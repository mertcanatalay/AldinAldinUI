import type { Offer, Product } from '../types';

/** Sepet satırının kimliği: satıcı teklifi (eski / mock verilerde teklif yoksa ürün) */
export const listingIdOf = (p: Product) => p.listingId ?? p.id;

/** Ürünü seçilen satıcı teklifinin fiyat, stok ve satıcı bilgileriyle döner (sepete eklerken / detayda göstermek için) */
export const withOffer = (p: Product, o: Offer): Product => ({
  ...p,
  listingId: o.listingId,
  sellerId: o.sellerId,
  sellerName: o.sellerName,
  price: o.price,
  oldPrice: o.oldPrice ?? undefined,
  stock: o.stock,
  freeShipping: o.freeShipping,
  shipsToday: o.shipsToday,
});
