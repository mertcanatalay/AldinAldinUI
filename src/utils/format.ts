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
