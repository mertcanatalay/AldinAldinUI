# AldinAldin UI

React 19 + Vite + TypeScript · MUI · React Router · Axios · material-react-table · react-toastify

```bash
npm install
npm run dev
```

## Backend bağlantısı

`.env.example` dosyasını `.env` olarak kopyalayıp `VITE_API_URL` değerini girin.
Değer boşsa servisler `src/data/mockData.ts` içindeki örnek verilerle çalışır.

Örnek giriş: herhangi bir e-posta/şifre → alıcı hesabı; e-postada `satici` geçiyorsa → satıcı paneli (`/admin`).

## Klasör yapısı

```
src/
├── api/              axiosClient (token, hata yönetimi) + services/ (product, order, address, auth)
├── components/
│   ├── common/       Genel UI parçaları (SectionCard, StatusChip, PageTitle, OptionCard…)
│   ├── layout/       Header, Footer, AccountSidebar, AdminSidebar, AdminTopbar
│   └── product/      ProductCard, ProductGrid, FilterSidebar, SortSelect
├── context/          AuthContext (oturum), ShopContext (sepet + favoriler, localStorage)
├── data/             Backend gelene kadar örnek veriler
├── hooks/            useAsync
├── layouts/          MainLayout, AuthLayout, AccountLayout, AdminLayout
├── pages/
│   ├── web/          Ana sayfa, katalog, ürün detay, sepet, ödeme, sipariş onay
│   ├── auth/         Giriş, kayıt (alıcı/satıcı), şifremi unuttum
│   ├── account/      Hesap bilgileri, siparişler, kargo takip, adresler, favoriler
│   └── admin/        Dashboard, siparişler, ürünler, ürün formu, satıcı hesabı
├── routes/           router (lazy sayfalar), guards (RequireAuth / GuestOnly)
├── theme/            Tasarım sistemi token'ları + MUI teması
├── types/            Ortak TypeScript tipleri
└── utils/            Biçimlendirme, sabitler, ürün filtreleme
```

## Rotalar

| Yol | Sayfa |
| --- | --- |
| `/`, `/products`, `/product/:id`, `/cart`, `/store/:id` | Mağaza |
| `/checkout`, `/order-confirmation/:orderNo` | Ödeme (giriş gerekli) |
| `/login`, `/register`, `/forgot-password`, `/reset-password?token=` | Kimlik doğrulama |
| `/account/*` (orders, orders/:orderNo, returns, addresses, cards, favorites, notifications) | Hesabım (giriş gerekli) |
| `/about`, `/delivery`, `/returns-policy`, `/faq`, `/contact` | Bilgi sayfaları |
| `/distance-sales-agreement`, `/terms`, `/privacy`, `/cookies` | Yasal metinler (`src/data/infoPages.ts`, taslak) |
| `/forbidden` | Rol yetersizse yönlendirilen sayfa |
| `/admin/*` (orders, orders/:orderNo, products, returns, reviews, notifications, account) | Satıcı paneli (satıcı rolü gerekli) |
