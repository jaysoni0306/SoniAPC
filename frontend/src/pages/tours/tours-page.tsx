import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { useSearchParams } from "react-router-dom";

import { fetchTours } from "@/api/tours";
import { Page, TourResponse } from "@/api/types";
import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { LoadingState } from "@/components/common/loading-state";
import { TourCard } from "@/components/tours/tour-card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const PAGE_SIZE = 9;

type SortOption = "recommended" | "price-low" | "price-high" | "duration";

function sortTours(tours: TourResponse[], sort: SortOption) {
  switch (sort) {
    case "price-low":
      return [...tours].sort((a, b) => a.basePrice - b.basePrice);
    case "price-high":
      return [...tours].sort((a, b) => b.basePrice - a.basePrice);
    case "duration":
      return [...tours].sort((a, b) => a.durationDays - b.durationDays);
    default:
      return tours;
  }
}

export function ToursPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialPage = Number.parseInt(searchParams.get("page") ?? "1", 10);
  const [page, setPage] = React.useState(Number.isNaN(initialPage) ? 1 : initialPage);
  const [searchTerm, setSearchTerm] = React.useState("");
  const [sort, setSort] = React.useState<SortOption>("recommended");

  React.useEffect(() => {
    setSearchParams({ page: page.toString() }, { replace: true });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [page, setSearchParams]);

  const {
    data,
    isLoading,
    isError,
    refetch
  } = useQuery<Page<TourResponse>, Error>({
    queryKey: ["tours", page],
    queryFn: () => fetchTours({ page: page - 1, size: PAGE_SIZE }),
    placeholderData: (previous) => previous
  });

  const filteredTours = React.useMemo(() => {
    if (!data) {
      return [] as TourResponse[];
    }
    const query = searchTerm.trim().toLowerCase();
    const routed = query
      ? data.content.filter((tour) => {
          const haystack = [tour.title, tour.destination, tour.summary, tour.tags.join(" ")]
            .join(" ")
            .toLowerCase();
          return haystack.includes(query);
        })
      : data.content;
    return sortTours(routed, sort);
  }, [data, searchTerm, sort]);

  const totalElements = data?.totalElements ?? 0;

  return (
    <section className="relative bg-white pb-16">
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-700 py-16 text-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 sm:px-6">
          <Badge variant="secondary" className="self-start bg-white/10 text-white">Curated journeys</Badge>
          <h1 className="text-3xl font-semibold md:text-4xl">Find the life-changing trip built for you</h1>
          <p className="max-w-3xl text-sm text-slate-200 md:text-base">
            Filter immersive tours crafted by Journeo concierges. Every itinerary blends smart recommendations with human insight so you can travel beautifully and effortlessly.
          </p>
          <div className="grid gap-4 rounded-xl border border-white/20 bg-white/10 p-4 backdrop-blur md:grid-cols-3">
            <label className="relative flex items-center gap-2 rounded-lg bg-white/10 px-4 py-2">
              <Search className="h-4 w-4 text-white/70" />
              <Input
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search destinations, vibes, or tags"
                className="border-transparent bg-transparent text-white placeholder:text-white/50 focus-visible:ring-white"
              />
            </label>
            <div className="md:col-span-2">
              <Select value={sort} onValueChange={(value) => setSort(value as SortOption)}>
                <SelectTrigger className="bg-white/95 text-slate-900">
                  <SelectValue placeholder="Sort tours" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="recommended">Recommended</SelectItem>
                  <SelectItem value="price-low">Price: Low to High</SelectItem>
                  <SelectItem value="price-high">Price: High to Low</SelectItem>
                  <SelectItem value="duration">Duration</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {isLoading && <LoadingState className="py-24" message="Loading tours..." />}
        {isError && !isLoading && <ErrorState message="We couldn't load tours right now." onRetry={() => refetch()} />}

        {!isLoading && !isError && (
          <React.Fragment>
            {filteredTours.length === 0 ? (
              <div className="pt-16">
                <EmptyState
                  title="No tours match your filters yet."
                  description="Try adjusting your search or clear filters to see all curated adventures."
                />
              </div>
            ) : (
              <div className="grid gap-6 py-12 sm:grid-cols-2 lg:grid-cols-3">
                {filteredTours.map((tour) => (
                  <TourCard key={tour.id} tour={tour} />
                ))}
              </div>
            )}

            {totalElements > PAGE_SIZE && (
              <div className="pb-12">
                <Pagination page={page} pageSize={PAGE_SIZE} total={totalElements} onChange={setPage} />
              </div>
            )}
          </React.Fragment>
        )}
      </div>
    </section>
  );
}
