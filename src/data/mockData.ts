import type {
  Address,
  AppNotification,
  NotificationPreferences,
  Order,
  Product,
  ProductReview,
  ReturnRequest,
  Review,
  SavedCard,
  Store,
  User,
} from '../types';

/**
 * Backend hazır olana kadar servislerin döndürdüğü örnek veriler.
 * VITE_API_URL tanımlandığında servisler gerçek API'ye gider.
 */
const img = (name: string) => `/images/products/${name}.png`;

export const products: Product[] = [
  {
    id: 'p1',
    name: 'Nordic Studio Kablosuz Kulaklık',
    brand: 'Nordic Audio',
    sku: 'ALD-ELK-001',
    category: 'Elektronik',
    price: 2499,
    oldPrice: 2899,
    rating: 4.9,
    reviewCount: 128,
    image: img('kulaklik'),
    stock: 24,
    status: 'Yayında',
    freeShipping: true,
    shipsToday: true,
    description:
      'Aktif gürültü engelleme (ANC), 40 saat kesintisiz pil ömrü ve yumuşak hafızalı kulak yastıkları ile çalışma ve seyahatlerde net ses deneyimi.',
    colors: [
      { name: 'Orman Yeşili', hex: '#2F4A3A' },
      { name: 'Koyu Lacivert', hex: '#142850' },
      { name: 'Krem', hex: '#EDE4D3' },
    ],
    specs: [
      { label: 'Bağlantı', value: 'Bluetooth 5.3 + USB-C' },
      { label: 'Pil Ömrü', value: '40 Saat (ANC Açık)' },
      { label: 'Ağırlık', value: '245 g' },
    ],
  },
  {
    id: 'p2',
    name: 'Barista Mini Espresso Makinesi',
    brand: 'Barista Pro',
    sku: 'ALD-EVY-014',
    category: 'Ev & Yaşam',
    price: 4850,
    rating: 4.8,
    reviewCount: 86,
    image: img('espresso'),
    stock: 6,
    status: 'Kritik Stok',
    freeShipping: true,
    shipsToday: false,
    description: '15 bar basınç, hızlı ısınma ve kompakt gövdesiyle evde kafe kalitesinde espresso.',
  },
  {
    id: 'p3',
    name: 'Terra Günlük Yürüyüş Ayakkabısı',
    brand: 'Terra',
    sku: 'ALD-GYM-032',
    category: 'Giyim',
    price: 1890,
    rating: 4.7,
    reviewCount: 64,
    image: img('ayakkabi'),
    stock: 18,
    status: 'Yayında',
    freeShipping: true,
    shipsToday: true,
    description: 'Nefes alan örgü yüzey ve hafif taban ile gün boyu konfor.',
  },
  {
    id: 'p4',
    name: 'Kanvas Laptop Sırt Çantası',
    brand: 'Aldin Home',
    sku: 'ALD-AKS-008',
    category: 'Aksesuar',
    price: 1349,
    rating: 4.8,
    reviewCount: 42,
    image: img('canta'),
    stock: 5,
    status: 'Kritik Stok',
    freeShipping: false,
    shipsToday: true,
    description: '15.6" laptop bölmesi, su itici kanvas kumaş ve ergonomik askılar.',
  },
  {
    id: 'p5',
    name: 'Seramik Keten Masa Lambası',
    brand: 'Aldin Home',
    sku: 'ALD-EVY-021',
    category: 'Ev & Yaşam',
    price: 980,
    rating: 4.6,
    reviewCount: 31,
    image: img('lamba'),
    stock: 3,
    status: 'Tükeniyor',
    freeShipping: false,
    shipsToday: true,
    description: 'El yapımı seramik gövde ve keten abajur ile sıcak, yumuşak ışık.',
  },
  {
    id: 'p6',
    name: 'Titanyum Akıllı Saat S2',
    brand: 'Nordic Audio',
    sku: 'ALD-ELK-009',
    category: 'Elektronik',
    price: 3690,
    rating: 4.9,
    reviewCount: 97,
    image: img('saat'),
    stock: 14,
    status: 'Yayında',
    freeShipping: true,
    shipsToday: false,
    description: 'Titanyum kasa, AMOLED ekran ve 7 gün pil ömrü.',
  },
];

export const reviews: Record<string, Review[]> = {
  p1: [
    {
      author: 'Zeynep K.',
      rating: 5,
      comment: 'Ofiste gürültü engellemesi gerçekten çok başarılı, kulak pedleri uzun kullanımda rahatsız etmiyor.',
    },
  ],
};

export const currentUser: User = {
  id: 'u1',
  firstName: 'Zeynep',
  lastName: 'Kaya',
  email: 'zeynep.kaya@mail.com',
  phone: '0532 480 12 90',
  role: 'buyer',
};

export const sellerUser: User = {
  id: 's1',
  firstName: 'Ahmet',
  lastName: 'Yılmaz',
  email: 'ahmet.yilmaz@nordicco.com.tr',
  phone: '0533 214 88 40',
  role: 'seller',
};

export const addresses: Address[] = [
  {
    id: 'a1',
    type: 'Ev',
    title: 'Ev Adresi',
    fullName: 'Zeynep Kaya',
    phone: '0532 480 12 90',
    city: 'İstanbul',
    district: 'Kadıköy',
    postalCode: '34710',
    line: 'Caferağa Mah. Moda Cad. No:42 D:4',
    isDefault: true,
  },
  {
    id: 'a2',
    type: 'İş',
    title: 'İş Adresi',
    fullName: 'Zeynep Kaya',
    phone: '0532 480 12 90',
    city: 'İstanbul',
    district: 'Beşiktaş',
    line: 'Barbaros Bulv. No:118 D:6',
    isDefault: false,
  },
];

const item = (p: Product, quantity = 1) => ({
  productId: p.id,
  name: p.name,
  image: p.image,
  quantity,
  unitPrice: p.price,
});

const [kulaklik, espresso, ayakkabi, canta, lamba] = products as [Product, Product, Product, Product, Product, Product];

/** Müşteri tarafı sipariş geçmişi */
export const myOrders: Order[] = [
  {
    orderNo: 'ALD-4821',
    date: '12 Ara 2026',
    customerName: 'Zeynep Kaya',
    customerEmail: 'zeynep.kaya@mail.com',
    address: 'Caferağa Mah. Moda Cad. No:42, Kadıköy / İstanbul',
    items: [item(kulaklik), item(lamba)],
    total: 3479,
    status: 'Hazırlanıyor',
    estimatedDelivery: '14 Aralık 2026',
  },
  {
    orderNo: 'ALD-4795',
    date: '04 Ara 2026',
    customerName: 'Zeynep Kaya',
    customerEmail: 'zeynep.kaya@mail.com',
    address: 'Caferağa Mah. Moda Cad. No:42 D:4, Kadıköy / İstanbul',
    items: [item(espresso)],
    total: 4850,
    status: 'Kargoda',
    estimatedDelivery: '13 Aralık 2026',
    cargoCompany: 'Yurtiçi Kargo',
    trackingNo: 'YK-948271034',
    trackingEvents: [
      { title: 'Dağıtım Şubesine Ulaştı — Kadıköy Şubesi', date: '12 Ara 2026 · 08:15', location: 'İstanbul' },
      { title: 'Transfer Merkezinden Çıkış Yapıldı', date: '11 Ara 2026 · 22:40', location: 'Tuzla Aktarma' },
      { title: 'Kargo Firmasına Teslim Edildi', date: '06 Ara 2026 · 17:10', location: 'AldinAldin Lojistik' },
      { title: 'Sipariş Hazırlandı ve Paketlendi', date: '05 Ara 2026 · 09:45', location: 'Merkez Depo' },
    ],
  },
  {
    orderNo: 'ALD-4712',
    date: '19 Kas 2026',
    customerName: 'Zeynep Kaya',
    customerEmail: 'zeynep.kaya@mail.com',
    address: 'Caferağa Mah. Moda Cad. No:42, Kadıköy / İstanbul',
    items: [item(ayakkabi)],
    total: 1890,
    status: 'Teslim Edildi',
    deliveredAt: '21 Kas 2026',
  },
];

/** Satıcı paneli sipariş listesi */
export const storeOrders: Order[] = [
  myOrders[0]!,
  {
    orderNo: 'ALD-4820',
    date: '12 Ara 2026',
    customerName: 'Emre Demir',
    customerEmail: 'emre.demir@mail.com',
    address: 'Kızılay Mah. Atatürk Bulv. No:21, Çankaya / Ankara',
    items: [item(espresso)],
    total: 4850,
    status: 'Kargoda',
  },
  {
    orderNo: 'ALD-4819',
    date: '11 Ara 2026',
    customerName: 'Selin Arslan',
    customerEmail: 'selin.arslan@mail.com',
    address: 'Alsancak Mah. Kıbrıs Şehitleri Cad. No:7, Konak / İzmir',
    items: [item(ayakkabi), item(canta), item(kulaklik)],
    total: 5580,
    status: 'Teslim Edildi',
  },
  {
    orderNo: 'ALD-4818',
    date: '11 Ara 2026',
    customerName: 'Burak Çelik',
    customerEmail: 'burak.celik@mail.com',
    address: 'Nilüfer Mah. FSM Bulv. No:3, Nilüfer / Bursa',
    items: [item(canta)],
    total: 1349,
    status: 'İptal',
  },
  {
    orderNo: 'ALD-4817',
    date: '10 Ara 2026',
    customerName: 'Elif Yıldız',
    customerEmail: 'elif.yildiz@mail.com',
    address: 'Lara Cad. No:55, Muratpaşa / Antalya',
    items: [item(kulaklik)],
    total: 2499,
    status: 'Teslim Edildi',
  },
];

export const dashboardStats = {
  monthlyRevenue: 148920,
  revenueChange: 14.2,
  activeOrders: 38,
  preparingOrders: 14,
  catalogCount: 124,
  criticalStockCount: 3,
  averageBasket: 2180,
  basketChange: 5.8,
  weeklyRevenue: [
    { day: 'Pzt', value: 4200 },
    { day: 'Sal', value: 5800 },
    { day: 'Çar', value: 5100 },
    { day: 'Per', value: 7400 },
    { day: 'Cum', value: 8900 },
    { day: 'Cmt', value: 6300 },
    { day: 'Paz', value: 4900 },
  ],
};

/* ---------- Mağaza ---------- */

export const stores: Store[] = [
  {
    id: 's1',
    name: 'Nordic Co.',
    description: 'İskandinav tasarım anlayışıyla seçilmiş elektronik, ev ve aksesuar ürünleri. 2019\'dan beri AldinAldin\'de.',
    city: 'İstanbul',
    rating: 4.8,
    reviewCount: 1284,
    productCount: 124,
    joinedAt: 'Mart 2019',
    responseTime: '2 saat içinde',
  },
];

// Tüm örnek ürünler tek mağazaya ait
products.forEach((p) => {
  p.sellerId = 's1';
  p.sellerName = 'Nordic Co.';
});

/* ---------- İadeler ---------- */

export const returnRequests: ReturnRequest[] = [
  {
    id: 'r1',
    orderNo: 'ALD-4712',
    productId: ayakkabi.id,
    productName: ayakkabi.name,
    image: ayakkabi.image,
    customerName: 'Zeynep Kaya',
    reason: 'Beden / renk uymadı',
    note: 'Bir numara küçük geldi.',
    amount: 1890,
    status: 'Talep Alındı',
    createdAt: '23 Kas 2026',
  },
  {
    id: 'r2',
    orderNo: 'ALD-4819',
    productId: canta.id,
    productName: canta.name,
    image: canta.image,
    customerName: 'Selin Arslan',
    reason: 'Hasarlı ürün',
    note: 'Fermuar kırık geldi.',
    amount: 1349,
    status: 'Onaylandı',
    createdAt: '13 Ara 2026',
  },
  {
    id: 'r3',
    orderNo: 'ALD-4817',
    productId: kulaklik.id,
    productName: kulaklik.name,
    image: kulaklik.image,
    customerName: 'Elif Yıldız',
    reason: 'Beklentimi karşılamadı',
    amount: 2499,
    status: 'Reddedildi',
    createdAt: '15 Ara 2026',
  },
];

/* ---------- Kayıtlı kartlar ---------- */

export const savedCards: SavedCard[] = [
  { id: 'c1', holder: 'ZEYNEP KAYA', last4: '4821', brand: 'Visa', expiry: '08/28', isDefault: true },
  { id: 'c2', holder: 'ZEYNEP KAYA', last4: '1290', brand: 'Troy', expiry: '02/27', isDefault: false },
];

export const notificationPreferences: NotificationPreferences = {
  orderEmail: true,
  orderSms: true,
  campaignEmail: false,
  campaignSms: false,
  priceAlerts: true,
};

/* ---------- Satıcı bildirimleri ---------- */

export const sellerNotifications: AppNotification[] = [
  { id: 'n1', type: 'order', title: 'Yeni sipariş', message: 'ALD-4821 numaralı sipariş hazırlanmayı bekliyor.', date: '12 Ara 2026 · 14:20', read: false, link: '/seller/orders/ALD-4821' },
  { id: 'n2', type: 'stock', title: 'Kritik stok', message: `${espresso.name} stoğu 5 adedin altına düştü.`, date: '12 Ara 2026 · 09:05', read: false, link: `/seller/products/${espresso.id}/edit` },
  { id: 'n3', type: 'return', title: 'İade talebi', message: 'ALD-4712 siparişi için iade talebi oluşturuldu.', date: '11 Ara 2026 · 18:40', read: false, link: '/seller/returns' },
  { id: 'n4', type: 'review', title: 'Yeni değerlendirme', message: `${kulaklik.name} için 5 yıldızlı yorum yapıldı.`, date: '10 Ara 2026 · 11:12', read: true, link: '/seller/reviews' },
  { id: 'n5', type: 'system', title: 'Ödeme aktarıldı', message: 'Kasım ayı hakedişiniz banka hesabınıza aktarıldı.', date: '01 Ara 2026 · 10:00', read: true },
];

/* ---------- Satıcı değerlendirmeleri ---------- */

export const productReviews: ProductReview[] = [
  { id: 'rv1', productId: kulaklik.id, productName: kulaklik.name, image: kulaklik.image, author: 'Zeynep K.', rating: 5, comment: 'Ofiste gürültü engellemesi gerçekten çok başarılı, kulak pedleri uzun kullanımda rahatsız etmiyor.', date: '10 Ara 2026', reply: 'Güzel yorumunuz için teşekkür ederiz!' },
  { id: 'rv2', productId: espresso.id, productName: espresso.name, image: espresso.image, author: 'Emre D.', rating: 4, comment: 'Kahvesi çok iyi ama kurulum kılavuzu biraz yetersiz.', date: '08 Ara 2026' },
  { id: 'rv3', productId: canta.id, productName: canta.name, image: canta.image, author: 'Burak Ç.', rating: 2, comment: 'Kargo geç geldi, ambalaj ezilmişti.', date: '05 Ara 2026' },
  { id: 'rv4', productId: lamba.id, productName: lamba.name, image: lamba.image, author: 'Elif Y.', rating: 5, comment: 'Salonuma çok yakıştı, ışığı göz yormuyor.', date: '02 Ara 2026' },
];
