import { Outlet } from "react-router-dom";

import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

export function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <SiteHeader />
      <main className="flex-1">
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  );
}
