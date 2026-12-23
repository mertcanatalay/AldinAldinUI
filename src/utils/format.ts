const priceFormatter = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 2 });

/** ₺1.299 / ₺449,9 biçiminde fiyat */
export const formatPrice = (value: number) => `₺${priceFormatter.format(value)}`;

export const initials = (fullName: string) =>
  fullName
    .split(' ')
    .filter(Boolean)
    .map((p) => p[0]!.toLocaleUpperCase('tr-TR'))
    .slice(0, 2)
    .join('');

const ISO_DATE = /^\d{4}-\d{2}-\d{2}(T|$)/;
const dateFormatter = new Intl.DateTimeFormat('tr-TR', { day: '2-digit', month: 'short', year: 'numeric' });
const timeFormatter = new Intl.DateTimeFormat('tr-TR', { hour: '2-digit', minute: '2-digit' });

/**
 * API'den gelen ISO tarihi '12 Ara 2026' biçimine çevirir.
 * Zaten biçimlendirilmiş metinler (örnek veri) olduğu gibi döner.
 */
export const formatDate = (value?: string | null, withTime = false) => {
  if (!value) return '';
  if (!ISO_DATE.test(value)) return value;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return withTime ? `${dateFormatter.format(d)} · ${timeFormatter.format(d)}` : dateFormatter.format(d);
};

/** 24 -> "2 Yıl", 6 -> "6 Ay", 18 -> "18 Ay" */
export const warrantyLabel = (months: number) => (months % 12 === 0 ? `${months / 12} Yıl` : `${months} Ay`);
