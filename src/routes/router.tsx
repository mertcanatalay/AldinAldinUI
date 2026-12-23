import type { ComponentType } from 'react';
import { createBrowserRouter } from 'react-router';
import PageLoader from '../components/common/PageLoader';
import MainLayout from '../layouts/MainLayout';
import AuthLayout from '../layouts/AuthLayout';
import AccountLayout from '../layouts/AccountLayout';
import SellerLayout from '../layouts/SellerLayout';
import { GuestOnly, NoSeller, RequireAuth } from './guards';
import * as P from './pages';
import { INFO_ROUTES } from '../data/infoPages';

/**
 * Sayfalar ayrı chunk'lara bölünür ve route `lazy` ile yüklenir: router yeni sayfanın kodunu
 * geçişten ÖNCE indirir, bu sırada eski sayfa ekranda kalır (spinner flaşı / footer zıplaması yok).
 */
const page = (load: () => Promise<{ default: ComponentType }>) => ({
  lazy: async () => ({ Component: (await load()).default }),
});

export const router = createBrowserRouter([
  {
    element: <MainLayout />,
    HydrateFallback: PageLoader,
    children: [
      { path: 'faq', ...page(P.FaqPage) },
      { path: 'contact', ...page(P.ContactPage) },
      { path: 'forbidden', ...page(P.ForbiddenPage) },
      ...INFO_ROUTES.map(({ slug, path }) => ({
        path: path.slice(1),
        lazy: async () => {
          const { default: InfoPage } = await P.InfoPage();
          return { Component: () => <InfoPage slug={slug} /> };
        },
      })),
      {
        // satıcı alışveriş tarafına giremez -> /seller
        element: <NoSeller />,
        children: [
          { index: true, ...page(P.HomePage) },
          { path: 'products', ...page(P.CatalogPage) },
          { path: 'product/:id', ...page(P.ProductDetailPage) },
          { path: 'cart', ...page(P.CartPage) },
          { path: 'store/:id', ...page(P.StorePage) },
          {
            element: <RequireAuth />,
            children: [
              { path: 'checkout', ...page(P.CheckoutPage) },
              { path: 'order-confirmation/:orderNo', ...page(P.OrderConfirmationPage) },
              {
                path: 'account',
                element: <AccountLayout />,
                children: [
                  { index: true, ...page(P.AccountInfoPage) },
                  { path: 'orders', ...page(P.OrderHistoryPage) },
                  { path: 'orders/:orderNo', ...page(P.OrderDetailPage) },
                  { path: 'orders/:orderNo/tracking', ...page(P.CargoTrackingPage) },
                  { path: 'returns', ...page(P.ReturnsPage) },
                  { path: 'cards', ...page(P.PaymentMethodsPage) },
                  { path: 'notifications', ...page(P.NotificationSettingsPage) },
                  { path: 'addresses', ...page(P.AddressesPage) },
                  { path: 'addresses/new', ...page(P.NewAddressPage) },
                  { path: 'favorites', ...page(P.FavoritesPage) },
                ],
              },
            ],
          },
        ],
      },
      { path: '*', ...page(P.NotFoundPage) },
    ],
  },
  {
    element: <GuestOnly />,
    HydrateFallback: PageLoader,
    children: [
      {
        element: <AuthLayout />,
        children: [
          { path: 'login', ...page(P.LoginPage) },
          { path: 'register', ...page(P.RegisterPage) },
          { path: 'forgot-password', ...page(P.ForgotPasswordPage) },
          { path: 'reset-password', ...page(P.ResetPasswordPage) },
        ],
      },
    ],
  },
  {
    path: 'seller',
    element: <RequireAuth role="seller" />,
    HydrateFallback: PageLoader,
    children: [
      {
        element: <SellerLayout />,
        children: [
          { index: true, ...page(P.DashboardPage) },
          { path: 'orders', ...page(P.SellerOrdersPage) },
          { path: 'orders/:orderNo', ...page(P.SellerOrderDetailPage) },
          { path: 'returns', ...page(P.SellerReturnsPage) },
          { path: 'reviews', ...page(P.SellerReviewsPage) },
          { path: 'notifications', ...page(P.SellerNotificationsPage) },
          { path: 'products', ...page(P.SellerProductsPage) },
          { path: 'products/new', ...page(P.ProductFormPage) },
          { path: 'products/:id/edit', ...page(P.ProductFormPage) },
          { path: 'account', ...page(P.SellerAccountPage) },
        ],
      },
    ],
  },
]);
