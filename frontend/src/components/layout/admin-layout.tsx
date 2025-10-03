import * as React from "react";
import { LayoutDashboard, Menu, PackageSearch, Users } from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const adminNav = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard },
  { to: "/admin/tours", label: "Tours & Packages", icon: PackageSearch },
  { to: "/admin/management", label: "Management", icon: Users }
];

export function AdminLayout() {
  const [open, setOpen] = React.useState(false);

  const renderNavLinks = (onNavigate?: () => void) => (
    <nav className="flex flex-1 flex-col gap-2">
      {adminNav.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/admin"}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition",
                isActive ? "bg-primary text-primary-foreground shadow" : "text-slate-600 hover:bg-slate-100"
              )
            }
            onClick={onNavigate}
          >
            <Icon className="h-4 w-4" />
            {item.label}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-[calc(100vh-4rem)] bg-slate-50">
      <aside className="hidden w-64 border-r border-slate-200 bg-white/90 p-6 lg:flex lg:flex-col">
        <h2 className="mb-6 text-sm font-semibold uppercase tracking-wide text-slate-500">Journeo Admin</h2>
        {renderNavLinks()}
      </aside>

      <div className="flex flex-1 flex-col">
        <div className="flex items-center justify-between border-b border-slate-200 bg-white p-4 lg:hidden">
          <h2 className="text-sm font-semibold text-slate-700">Journeo Admin</h2>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="bg-white">
              <SheetHeader>
                <SheetTitle>Admin Navigation</SheetTitle>
              </SheetHeader>
              <div className="mt-6 flex flex-col gap-4">
                {renderNavLinks(() => setOpen(false))}
              </div>
            </SheetContent>
          </Sheet>
        </div>
        <main className="flex-1">
          <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
