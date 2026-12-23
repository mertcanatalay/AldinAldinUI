import type { ComponentType } from 'react';

type PageModule = Promise<{ default: ComponentType<any> }>;

// Her sayfa ayrı bir chunk; router geçişten önce yükler (bkz. router.tsx)
export const HomePage = (): PageModule => import('../pages/web/HomePage');
export const CatalogPage = (): PageModule => import('../pages/web/CatalogPage');
export const ProductDetailPage = (): PageModule => import('../pages/web/ProductDetailPage');
export const CartPage = (): PageModule => import('../pages/web/CartPage');
export const CheckoutPage = (): PageModule => import('../pages/web/CheckoutPage');
export const OrderConfirmationPage = (): PageModule => import('../pages/web/OrderConfirmationPage');
export const NotFoundPage = (): PageModule => import('../pages/web/NotFoundPage');
export const LoginPage = (): PageModule => import('../pages/auth/LoginPage');
export const RegisterPage = (): PageModule => import('../pages/auth/RegisterPage');
export const ForgotPasswordPage = (): PageModule => import('../pages/auth/ForgotPasswordPage');
export const AccountInfoPage = (): PageModule => import('../pages/account/AccountInfoPage');
export const OrderHistoryPage = (): PageModule => import('../pages/account/OrderHistoryPage');
export const CargoTrackingPage = (): PageModule => import('../pages/account/CargoTrackingPage');
export const AddressesPage = (): PageModule => import('../pages/account/AddressesPage');
export const NewAddressPage = (): PageModule => import('../pages/account/NewAddressPage');
export const FavoritesPage = (): PageModule => import('../pages/account/FavoritesPage');
export const DashboardPage = (): PageModule => import('../pages/seller/DashboardPage');
export const SellerOrdersPage = (): PageModule => import('../pages/seller/SellerOrdersPage');
export const SellerProductsPage = (): PageModule => import('../pages/seller/SellerProductsPage');
export const ProductFormPage = (): PageModule => import('../pages/seller/ProductFormPage');
export const SellerAccountPage = (): PageModule => import('../pages/seller/SellerAccountPage');
export const InfoPage = (): PageModule => import('../pages/web/InfoPage');
export const FaqPage = (): PageModule => import('../pages/web/FaqPage');
export const ContactPage = (): PageModule => import('../pages/web/ContactPage');
export const StorePage = (): PageModule => import('../pages/web/StorePage');
export const ForbiddenPage = (): PageModule => import('../pages/web/ForbiddenPage');
export const ResetPasswordPage = (): PageModule => import('../pages/auth/ResetPasswordPage');
export const OrderDetailPage = (): PageModule => import('../pages/account/OrderDetailPage');
export const ReturnsPage = (): PageModule => import('../pages/account/ReturnsPage');
export const PaymentMethodsPage = (): PageModule => import('../pages/account/PaymentMethodsPage');
export const NotificationSettingsPage = (): PageModule => import('../pages/account/NotificationSettingsPage');
export const SellerOrderDetailPage = (): PageModule => import('../pages/seller/SellerOrderDetailPage');
export const SellerReturnsPage = (): PageModule => import('../pages/seller/SellerReturnsPage');
export const SellerReviewsPage = (): PageModule => import('../pages/seller/SellerReviewsPage');
export const SellerNotificationsPage = (): PageModule => import('../pages/seller/SellerNotificationsPage');

const PAGES = { HomePage, CatalogPage, ProductDetailPage, CartPage, CheckoutPage, OrderConfirmationPage, NotFoundPage, LoginPage, RegisterPage, ForgotPasswordPage, AccountInfoPage, OrderHistoryPage, CargoTrackingPage, AddressesPage, NewAddressPage, FavoritesPage, DashboardPage, SellerOrdersPage, SellerProductsPage, ProductFormPage, SellerAccountPage, InfoPage, FaqPage, ContactPage, StorePage, ForbiddenPage, ResetPasswordPage, OrderDetailPage, ReturnsPage, PaymentMethodsPage, NotificationSettingsPage, SellerOrderDetailPage, SellerReturnsPage, SellerReviewsPage, SellerNotificationsPage };

/** Tarayıcı boştayken tüm sayfa chunk'larını önceden indirir; sonraki geçişler anında olur */
export function prefetchPages() {
  const loaders = Object.values(PAGES);
  const run = () => loaders.forEach((load) => load().catch(() => {}));
  if ('requestIdleCallback' in window) window.requestIdleCallback(run, { timeout: 4000 });
  else setTimeout(run, 2000);
}
