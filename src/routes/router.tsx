import { Suspense, type ComponentType } from 'react';
import { createBrowserRouter } from 'react-router';
import PageLoader from '../components/common/PageLoader';
import MainLayout from '../layouts/MainLayout';
import AuthLayout from '../layouts/AuthLayout';
import AccountLayout from '../layouts/AccountLayout';
import SellerLayout from '../layouts/SellerLayout';
import { GuestOnly, NoSeller, RequireAuth } from './guards';
import * as P from './pages';
import { INFO_ROUTES } from '../data/infoPages';

/** Sayfalar ayrı chunk'lara bölünür; yüklenirken PageLoader gösterilir */
const page = (Component: ComponentType) => (
  <Suspense fallback={<PageLoader />}>
    <Component />
  </Suspense>
);

export const router = createBrowserRouter([
  {
    element: <MainLayout />,
    children: [
      { path: 'faq', element: page(P.FaqPage) },
      { path: 'contact', element: page(P.ContactPage) },
      { path: 'forbidden', element: page(P.ForbiddenPage) },
      ...INFO_ROUTES.map(({ slug, path }) => ({
        path: path.slice(1),
        element: (
          <Suspense fallback={<PageLoader />}>
            <P.InfoPage slug={slug} />
          </Suspense>
        ),
      })),
      {
        // satıcı alışveriş tarafına giremez -> /seller
        element: <NoSeller />,
        children: [
          { index: true, element: page(P.HomePage) },
          { path: 'products', element: page(P.CatalogPage) },
          { path: 'product/:id', element: page(P.ProductDetailPage) },
          { path: 'cart', element: page(P.CartPage) },
          { path: 'store/:id', element: page(P.StorePage) },
          {
            element: <RequireAuth />,
            children: [
              { path: 'checkout', element: page(P.CheckoutPage) },
              { path: 'order-confirmation/:orderNo', element: page(P.OrderConfirmationPage) },
              {
                path: 'account',
                element: <AccountLayout />,
                children: [
                  { index: true, element: page(P.AccountInfoPage) },
                  { path: 'orders', element: page(P.OrderHistoryPage) },
                  { path: 'orders/:orderNo', element: page(P.OrderDetailPage) },
                  { path: 'orders/:orderNo/tracking', element: page(P.CargoTrackingPage) },
                  { path: 'returns', element: page(P.ReturnsPage) },
                  { path: 'cards', element: page(P.PaymentMethodsPage) },
                  { path: 'notifications', element: page(P.NotificationSettingsPage) },
                  { path: 'addresses', element: page(P.AddressesPage) },
                  { path: 'addresses/new', element: page(P.NewAddressPage) },
                  { path: 'favorites', element: page(P.FavoritesPage) },
                ],
              },
            ],
          },
        ],
      },
      { path: '*', element: page(P.NotFoundPage) },
    ],
  },
  {
    element: <GuestOnly />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          { path: 'login', element: page(P.LoginPage) },
          { path: 'register', element: page(P.RegisterPage) },
          { path: 'forgot-password', element: page(P.ForgotPasswordPage) },
          { path: 'reset-password', element: page(P.ResetPasswordPage) },
        ],
      },
    ],
  },
  {
    path: 'seller',
    element: <RequireAuth role="seller" />,
    children: [
      {
        element: <SellerLayout />,
        children: [
          { index: true, element: page(P.DashboardPage) },
          { path: 'orders', element: page(P.SellerOrdersPage) },
          { path: 'orders/:orderNo', element: page(P.SellerOrderDetailPage) },
          { path: 'returns', element: page(P.SellerReturnsPage) },
          { path: 'reviews', element: page(P.SellerReviewsPage) },
          { path: 'notifications', element: page(P.SellerNotificationsPage) },
          { path: 'products', element: page(P.SellerProductsPage) },
          { path: 'products/new', element: page(P.ProductFormPage) },
          { path: 'products/:id/edit', element: page(P.ProductFormPage) },
          { path: 'account', element: page(P.SellerAccountPage) },
        ],
      },
    ],
  },
]);
