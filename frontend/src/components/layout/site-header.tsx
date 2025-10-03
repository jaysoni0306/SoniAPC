import * as React from "react";
import { Globe2, LogOut, Menu, User as UserIcon } from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";

import { useAuth } from "@/contexts/auth-context";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

interface NavItem {
  to: string;
  label: string;
  requiresAuth?: boolean;
  role?: "ADMIN";
}

const navItems: NavItem[] = [
  { to: "/tours", label: "Tours" },
  { to: "/account", label: "My Trips", requiresAuth: true },
  { to: "/admin", label: "Admin", requiresAuth: true, role: "ADMIN" }
];

export function SiteHeader() {
  const { user, hasRole, logout, initializing } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const filteredNavItems = React.useMemo(() => {
    return navItems.filter((item) => {
      if (item.requiresAuth && !user) {
        return false;
      }
      if (item.role && !hasRole(item.role)) {
        return false;
      }
      return true;
    });
  }, [user, hasRole]);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      "text-sm font-medium transition hover:text-primary",
      isActive ? "text-primary" : "text-slate-600"
    );

  const handleSignOut = () => {
    logout();
    navigate("/");
  };

  const renderNavLinks = (onNavigate?: () => void) => (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
      {filteredNavItems.map((item) => (
        <NavLink key={item.to} to={item.to} className={linkClass} onClick={onNavigate} end={item.to === "/admin"}>
          {item.label}
        </NavLink>
      ))}
    </div>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2 text-lg font-semibold text-slate-900">
          <Globe2 className="h-5 w-5" /> Journeo
        </Link>

        <div className="hidden items-center gap-8 lg:flex">
          {renderNavLinks()}
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          {user ? (
            <React.Fragment>
              <Avatar className="h-8 w-8">
                <AvatarFallback>{user.firstName.charAt(0)}</AvatarFallback>
              </Avatar>
              <Button variant="ghost" size="sm" onClick={handleSignOut} className="gap-2 text-sm">
                <LogOut className="h-4 w-4" />
                Sign out
              </Button>
            </React.Fragment>
          ) : (
            <Button asChild size="sm" variant="secondary" disabled={initializing}>
              <Link to="/auth">Sign in</Link>
            </Button>
          )}
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          {user ? (
            <Avatar className="h-8 w-8">
              <AvatarFallback>{user.firstName.charAt(0)}</AvatarFallback>
            </Avatar>
          ) : (
            <Button asChild variant="ghost" size="icon">
              <Link to="/auth">
                <UserIcon className="h-5 w-5" />
              </Link>
            </Button>
          )}

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Toggle navigation">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent className="space-y-6" side="right">
              <SheetHeader>
                <SheetTitle>Journeo Navigation</SheetTitle>
              </SheetHeader>
              {renderNavLinks(() => setMobileOpen(false))}
              <div className="border-t border-slate-200 pt-6">
                {user ? (
                  <Button variant="outline" className="w-full" onClick={() => { setMobileOpen(false); handleSignOut(); }}>
                    <LogOut className="mr-2 h-4 w-4" /> Sign out
                  </Button>
                ) : (
                  <Button asChild className="w-full" onClick={() => setMobileOpen(false)}>
                    <Link to="/auth">Sign in</Link>
                  </Button>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
