import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";

export function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-6 px-4 text-center">
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">404</p>
        <h1 className="text-3xl font-semibold text-slate-900">This journey is off the map</h1>
        <p className="max-w-md text-sm text-slate-600">
          We couldn't find the destination you were looking for. Explore bespoke tours, manage your account, or reach out to your
          concierge from the links below.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button asChild>
          <Link to="/">Return home</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link to="/tours">Browse tours</Link>
        </Button>
        <Button variant="ghost" asChild>
          <Link to="/account">Go to account</Link>
        </Button>
      </div>
    </div>
  );
}
