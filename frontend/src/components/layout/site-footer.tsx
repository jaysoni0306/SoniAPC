import { Link } from "react-router-dom";

import { Separator } from "@/components/ui/separator";

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 text-sm text-slate-500 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-semibold text-slate-700">Journeo</p>
          <p className="max-w-sm text-xs text-slate-500">
            Crafting human-centered travel experiences powered by intelligent microservices.
          </p>
        </div>
        <Separator className="h-px w-full bg-slate-200 md:hidden" />
        <div className="flex flex-col items-start gap-3 text-sm md:flex-row md:items-center md:gap-6">
          <Link to="/tours" className="transition hover:text-primary">
            Tours
          </Link>
          <Link to="/account" className="transition hover:text-primary">
            My Account
          </Link>
          <Link to="/admin" className="transition hover:text-primary">
            Admin
          </Link>
        </div>
        <p className="text-xs text-slate-400">© {new Date().getFullYear()} Journeo. All rights reserved.</p>
      </div>
    </footer>
  );
}
