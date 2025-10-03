import { Route, Routes } from "react-router-dom";

import { AdminLayout } from "@/components/layout/admin-layout";
import { MainLayout } from "@/components/layout/main-layout";
import { ProtectedRoute } from "@/components/layout/protected-route";
import { LandingPage } from "@/pages/landing";
import { AccountPage } from "@/pages/account/account-page";
import { AuthPage } from "@/pages/auth/auth-page";
import { AdminManagementPage } from "@/pages/admin/management-page";
import { AdminOverviewPage } from "@/pages/admin/overview-page";
import { AdminToursPage } from "@/pages/admin/tours-page";
import { NotFoundPage } from "@/pages/not-found";
import { TourDetailsPage } from "@/pages/tours/tour-details-page";
import { ToursPage } from "@/pages/tours/tours-page";

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      <Route path="/*" element={<MainLayout />}>
        <Route path="tours" element={<ToursPage />} />
        <Route path="tours/:tourId" element={<TourDetailsPage />} />
        <Route path="auth" element={<AuthPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="account" element={<AccountPage />} />
        </Route>

        <Route element={<ProtectedRoute requireAdmin />}>
          <Route path="admin" element={<AdminLayout />}>
            <Route index element={<AdminOverviewPage />} />
            <Route path="tours" element={<AdminToursPage />} />
            <Route path="management" element={<AdminManagementPage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default App;
