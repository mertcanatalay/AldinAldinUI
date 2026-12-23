/** Ürün formundaki görsel: ya üründe zaten kayıtlı (url) ya da yeni seçilmiş ve henüz yüklenmemiş dosya */
export type ImageSlot =
  | { kind: 'existing'; url: string }
  | { kind: 'new'; file: File; preview: string };

/** API ile aynı sınır (SaveProductCommand.MaxImages); ilk görsel kapak */
export const MAX_PRODUCT_IMAGES = 3;

/** Varsayılan (görselsiz ürün) görseli formda gösterilmez */
const DEFAULT_IMAGE = '/images/products/kulaklik.png';

export const slotsFromProduct = (images: string[] | undefined, cover: string): ImageSlot[] =>
  (images?.length ? images : [cover]).filter((u) => u && u !== DEFAULT_IMAGE).map((url) => ({ kind: 'existing', url }));

export const slotSrc = (s: ImageSlot) => (s.kind === 'existing' ? s.url : s.preview);
