import { lazy, useEffect, useRef } from "react";
import { Route, Routes, useLocation } from "react-router-dom";

import { useDataStore } from "@/stores/dataStore";

import { AdminLayout } from "@/components/admin/AdminLayout";
import { ProtectedRoute, SiteLayout } from "@/components/layout/SiteLayout";

import LoginPage from "@/pages/auth/LoginPage";
import RegisterPage from "@/pages/auth/RegisterPage";
import ForgotPasswordPage from "@/pages/auth/ForgotPasswordPage";

import HomePage from "@/pages/public/HomePage";
import NotFoundPage from "@/pages/public/NotFoundPage";

const ServicesPage = lazy(() => import("@/pages/public/ServicesPage"));
const CategoryPage = lazy(() => import("@/pages/public/CategoryPage"));
const ServiceDetailPage = lazy(() => import("@/pages/public/ServiceDetailPage"));
const SearchPage = lazy(() => import("@/pages/public/SearchPage"));
const AboutPage = lazy(() => import("@/pages/public/AboutPage"));
const ContactPage = lazy(() => import("@/pages/public/ContactPage"));
const FaqPage = lazy(() => import("@/pages/public/FaqPage"));
const PrivacyPolicyPage = lazy(() => import("@/pages/public/PrivacyPolicyPage"));
const TermsPage = lazy(() => import("@/pages/public/TermsPage"));
const CancellationPolicyPage = lazy(() => import("@/pages/public/CancellationPolicyPage"));

const CartPage = lazy(() => import("@/pages/customer/CartPage"));
const CheckoutPage = lazy(() => import("@/pages/customer/CheckoutPage"));
const BookingSuccessPage = lazy(() => import("@/pages/customer/BookingSuccessPage"));
const MyBookingsPage = lazy(() => import("@/pages/customer/MyBookingsPage"));
const BookingDetailPage = lazy(() => import("@/pages/customer/BookingDetailPage"));
const FavouritesPage = lazy(() => import("@/pages/customer/FavouritesPage"));
const AddressesPage = lazy(() => import("@/pages/customer/AddressesPage"));
const ProfilePage = lazy(() => import("@/pages/customer/ProfilePage"));

const HireStaffPage = lazy(() => import("@/pages/business/HireStaffPage"));
const WorkerDetailPage = lazy(() => import("@/pages/business/WorkerDetailPage"));
const HiringCheckoutPage = lazy(() => import("@/pages/business/HiringCheckoutPage"));
const MyHiringRequestsPage = lazy(() => import("@/pages/business/MyHiringRequestsPage"));
const BusinessProfilePage = lazy(() => import("@/pages/business/BusinessProfilePage"));

const AdminDashboardPage = lazy(() => import("@/pages/admin/AdminDashboardPage"));
const AdminUsersPage = lazy(() => import("@/pages/admin/AdminUsersPage"));
const AdminCategoriesPage = lazy(() => import("@/pages/admin/AdminCategoriesPage"));
const AdminServicesPage = lazy(() => import("@/pages/admin/AdminServicesPage"));
const AdminProfessionalsPage = lazy(() => import("@/pages/admin/AdminProfessionalsPage"));
const AdminWorkersPage = lazy(() => import("@/pages/admin/AdminWorkersPage"));
const AdminBookingsPage = lazy(() => import("@/pages/admin/AdminBookingsPage"));
const AdminHiringRequestsPage = lazy(() => import("@/pages/admin/AdminHiringRequestsPage"));
const AdminReviewsPage = lazy(() => import("@/pages/admin/AdminReviewsPage"));
const AdminBannersPage = lazy(() => import("@/pages/admin/AdminBannersPage"));
const AdminSettingsPage = lazy(() => import("@/pages/admin/AdminSettingsPage"));
export default function App() {
  const initialize = useDataStore((state) => state.initialize);
  const location = useLocation();
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    initialize();
  }, [initialize]);

  useEffect(() => {
    if (!location.pathname.startsWith("/admin")) {
      document.title = "WorkSaathi — Trusted Local Services in Rampur";
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [location.pathname]);

  return (
    <Routes>
      {/* Authentication */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />

      {/* Administrator console */}
      <Route path="/admin" element={<ProtectedRoute roles={["admin"]} />}>
        <Route element={<AdminLayout />}>
          <Route index element={<AdminDashboardPage />} />
          <Route path="users" element={<AdminUsersPage />} />
          <Route path="categories" element={<AdminCategoriesPage />} />
          <Route path="services" element={<AdminServicesPage />} />
          <Route path="professionals" element={<AdminProfessionalsPage />} />
          <Route path="workers" element={<AdminWorkersPage />} />
          <Route path="bookings" element={<AdminBookingsPage />} />
          <Route path="hiring-requests" element={<AdminHiringRequestsPage />} />
          <Route path="reviews" element={<AdminReviewsPage />} />
          <Route path="banners" element={<AdminBannersPage />} />
          <Route path="settings" element={<AdminSettingsPage />} />
        </Route>
      </Route>

      {/* Storefront, customer and business pages share the public chrome */}
      <Route element={<SiteLayout />}>
        <Route index element={<HomePage />} />
        <Route path="services" element={<ServicesPage />} />
        <Route path="services/category/:slug" element={<CategoryPage />} />
        <Route path="services/:slug" element={<ServiceDetailPage />} />
        <Route path="search" element={<SearchPage />} />

        <Route path="cart" element={<CartPage />} />
        <Route path="checkout" element={<CheckoutPage />} />

        <Route path="hire-staff" element={<HireStaffPage />} />
        <Route path="hire-staff/:category" element={<HireStaffPage />} />
        <Route path="workers/:id" element={<WorkerDetailPage />} />

        <Route path="about" element={<AboutPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="faq" element={<FaqPage />} />
        <Route path="privacy-policy" element={<PrivacyPolicyPage />} />
        <Route path="terms-and-conditions" element={<TermsPage />} />
        <Route path="cancellation-policy" element={<CancellationPolicyPage />} />

        {/* Signed-in account area. Shop owners can also book services and save favourites. */}
        <Route element={<ProtectedRoute roles={["customer", "shop_owner", "admin"]} />}>
          <Route path="profile" element={<ProfilePage />} />
          <Route path="profile/addresses" element={<AddressesPage />} />
          <Route path="my-bookings" element={<MyBookingsPage />} />
          <Route path="my-bookings/:id" element={<BookingDetailPage />} />
          <Route path="favourites" element={<FavouritesPage />} />
          <Route path="booking/success/:id" element={<BookingSuccessPage />} />
        </Route>

        {/* Shop-owner staffing area */}
        <Route element={<ProtectedRoute roles={["shop_owner"]} />}>
          <Route path="hire-staff/checkout" element={<HiringCheckoutPage />} />
          <Route path="my-hiring-requests" element={<MyHiringRequestsPage />} />
          <Route path="business/profile" element={<BusinessProfilePage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
