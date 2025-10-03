import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Calendar, CheckCircle2, Clock, MapPinned, Users } from "lucide-react";
import { Link, Navigate, useParams } from "react-router-dom";

import { createBooking } from "@/api/bookings";
import { fetchTour } from "@/api/tours";
import { TourPackageResponse, TourResponse } from "@/api/types";
import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { LoadingState } from "@/components/common/loading-state";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/components/ui/use-toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { formatDate } from "@/lib/format";

export function TourDetailsPage() {
  const { tourId } = useParams();
  const { user } = useAuth();
  const toaster = useToast();
  const queryClient = useQueryClient();

  const {
    data: tour,
    isLoading,
    isError,
    refetch
  } = useQuery<TourResponse, Error>({
    queryKey: ["tour", tourId],
    queryFn: () => fetchTour(tourId as string),
    enabled: Boolean(tourId)
  });

  const [selectedPackageId, setSelectedPackageId] = React.useState<string | null>(null);
  const [travelDate, setTravelDate] = React.useState<string>("");
  const [guests, setGuests] = React.useState(2);
  const [note, setNote] = React.useState("");

  React.useEffect(() => {
    if (tour && tour.packages.length > 0) {
      const first = tour.packages[0];
      setSelectedPackageId(first.id);
      setTravelDate(getDefaultTravelDate(first, tour));
    }
  }, [tour]);

  const bookingMutation = useMutation({
    mutationFn: () => {
      if (!tour || !selectedPackageId || !travelDate || !user) {
        throw new Error("Missing booking data");
      }
      return createBooking({
        userId: user.id,
        tourId: tour.id,
        packageId: selectedPackageId,
        travelDate,
        guests,
        note: note.trim() || undefined
      });
    },
    onSuccess: () => {
      toaster.toast({
        title: "Booking confirmed",
        description: "We just reserved your spot. Check your account for details."
      });
      queryClient.invalidateQueries({ queryKey: ["bookings", user?.id] });
    },
    onError: (error: Error) => {
      toaster.toast({
        title: "We couldn't place that booking",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  if (!tourId) {
    return <Navigate to="/tours" replace />;
  }

  if (isLoading) {
    return <LoadingState message="Fetching tour details..." className="bg-white" />;
  }

  if (isError || !tour) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-24">
        <ErrorState message="We couldn't find that tour." onRetry={() => refetch()} />
      </div>
    );
  }

  const selectedPackage = tour.packages.find((pkg) => pkg.id === selectedPackageId) ?? null;

  return (
    <div className="bg-white">
      <div className="bg-slate-900 py-16 text-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Badge variant="secondary" className="bg-white/15 text-white">
            {tour.destination}
          </Badge>
          <h1 className="mt-4 text-3xl font-semibold md:text-4xl">{tour.title}</h1>
          <p className="mt-4 max-w-3xl text-sm text-slate-200 md:text-base">{tour.summary}</p>
          <div className="mt-6 flex flex-wrap items-center gap-4 text-sm text-slate-200">
            <span className="flex items-center gap-2">
              <Clock className="h-4 w-4" /> {tour.durationDays} days
            </span>
            <span className="flex items-center gap-2">
              <Users className="h-4 w-4" /> Small group guided
            </span>
            <span className="flex items-center gap-2">
              <MapPinned className="h-4 w-4" /> Curated by Journeo designers
            </span>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[2fr,1fr] lg:py-16">
        <div className="space-y-10">
          <ImageGallery images={tour.imageUrls} />

          <section>
            <h2 className="text-xl font-semibold text-slate-900">Experience overview</h2>
            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-600">{tour.description}</p>
          </section>

          <section>
            <Tabs defaultValue="itinerary" className="space-y-6">
              <TabsList>
                <TabsTrigger value="itinerary">Itinerary</TabsTrigger>
                <TabsTrigger value="packages">Packages</TabsTrigger>
              </TabsList>
              <TabsContent value="itinerary" className="space-y-4">
                {tour.itineraries.length === 0 ? (
                  <EmptyState title="Itinerary coming soon" description="We're polishing the daily highlights for this tour." />
                ) : (
                  tour.itineraries.map((itinerary) => (
                    <Card key={itinerary.id} className="border-slate-200">
                      <CardHeader>
                        <CardTitle className="text-lg">{itinerary.title}</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <p className="text-sm text-slate-600">{itinerary.description}</p>
                        <div className="space-y-3">
                          {itinerary.days.map((day) => (
                            <div key={day.dayNumber} className="rounded-lg border border-slate-100 bg-slate-50 p-4">
                              <p className="text-sm font-semibold text-slate-700">Day {day.dayNumber}: {day.headline}</p>
                              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">
                                {day.activities.map((activity) => (
                                  <li key={activity}>{activity}</li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </TabsContent>
              <TabsContent value="packages" className="grid gap-4">
                {tour.packages.length === 0 ? (
                  <EmptyState title="Packages are being crafted" description="Check back soon for booking details." />
                ) : (
                  tour.packages.map((pkg) => (
                    <PackageCard
                      key={pkg.id}
                      pkg={pkg}
                      selected={pkg.id === selectedPackageId}
                      onSelect={() => {
                        setSelectedPackageId(pkg.id);
                        setTravelDate(getDefaultTravelDate(pkg, tour));
                      }}
                    />
                  ))
                )}
              </TabsContent>
            </Tabs>
          </section>
        </div>

        <aside className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-lg">
          <div className="space-y-2">
            <p className="text-sm font-semibold uppercase text-slate-500">Investment</p>
            <h2 className="text-3xl font-semibold text-slate-900">${tour.basePrice.toLocaleString()}</h2>
            <p className="text-xs text-slate-500">Base price per traveler. Package pricing may vary.</p>
          </div>
          <Separator />

          {selectedPackage ? (
            <div className="space-y-4 text-sm text-slate-600">
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase text-slate-500">Selected package</p>
                <p className="text-base font-semibold text-slate-800">{selectedPackage.name}</p>
                <p className="text-sm text-slate-600">{selectedPackage.description}</p>
              </div>
              <p className="font-semibold text-slate-900">${selectedPackage.price.toLocaleString()} per guest</p>
              <p>Capacity remaining: {Math.max(0, selectedPackage.capacity - selectedPackage.bookedCount)}</p>
              {(selectedPackage.availableFrom || selectedPackage.availableUntil) && (
                <p>
                  Available {selectedPackage.availableFrom ? `from ${formatDate(selectedPackage.availableFrom)}` : ""}
                  {selectedPackage.availableFrom && selectedPackage.availableUntil ? " to " : ""}
                  {selectedPackage.availableUntil ? formatDate(selectedPackage.availableUntil) : ""}
                </p>
              )}
            </div>
          ) : (
            <EmptyState title="No packages ready" description="Our team is curating the perfect options." />
          )}

          <Separator />

          {user ? (
            <form
              className="space-y-4"
              onSubmit={(event) => {
                event.preventDefault();
                bookingMutation.mutate();
              }}
            >
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase text-slate-500" htmlFor="travelDate">
                  Travel date
                </label>
                <Input
                  id="travelDate"
                  type="date"
                  required
                  value={travelDate}
                  min={selectedPackage?.availableFrom ?? tour.startDate ?? undefined}
                  max={selectedPackage?.availableUntil ?? tour.endDate ?? undefined}
                  onChange={(event) => setTravelDate(event.target.value)}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase text-slate-500" htmlFor="guests">
                  Guests
                </label>
                <Input
                  id="guests"
                  type="number"
                  min={1}
                  max={10}
                  value={guests}
                  onChange={(event) => setGuests(Number.parseInt(event.target.value, 10) || 1)}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase text-slate-500" htmlFor="note">
                  Personalisation notes
                </label>
                <Textarea
                  id="note"
                  placeholder="Share preferences or requests for your curator"
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                />
              </div>
              <Button type="submit" className="w-full" disabled={bookingMutation.isPending || !selectedPackage}>
                {bookingMutation.isPending ? "Reserving..." : "Reserve your place"}
              </Button>
            </form>
          ) : (
            <div className="space-y-4 text-center">
              <p className="text-sm text-slate-600">Sign in to complete your booking and view saved trips.</p>
              <Button asChild className="w-full">
                <Link to="/auth">Sign in to continue</Link>
              </Button>
            </div>
          )}

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
            <p className="flex items-center gap-2 font-medium text-slate-700">
              <CheckCircle2 className="h-4 w-4 text-primary" /> Journeo promise
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>Dedicated travel concierge before and during your trip</li>
              <li>Flexible adjustments with 14-day notice</li>
              <li>Trusted partners and sustainable experiences</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}

function ImageGallery({ images }: { images: string[] }) {
  if (images.length === 0) {
    return (
      <div className="aspect-video w-full rounded-2xl bg-slate-100" />
    );
  }
  if (images.length === 1) {
    return <img src={images[0]} alt="Tour" className="aspect-video w-full rounded-2xl object-cover" loading="lazy" />;
  }
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <img src={images[0]} alt="Tour highlight" className="h-full w-full rounded-2xl object-cover" loading="lazy" />
      <div className="grid gap-4">
        {images.slice(1, 3).map((image) => (
          <img key={image} src={image} alt="Tour moment" className="h-48 w-full rounded-2xl object-cover" loading="lazy" />
        ))}
      </div>
    </div>
  );
}

function PackageCard({ pkg, selected, onSelect }: { pkg: TourPackageResponse; selected: boolean; onSelect: () => void }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`rounded-xl border p-4 text-left transition focus:outline-none focus:ring-2 focus:ring-primary ${
        selected ? "border-primary bg-primary/5" : "border-slate-200 bg-white hover:border-primary/60"
      }`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-900">{pkg.name}</p>
          <p className="mt-1 text-sm text-slate-600">{pkg.description}</p>
        </div>
        <Badge variant={selected ? "default" : "secondary"}>{selected ? "Selected" : "Tap to choose"}</Badge>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-500">
        <span>${pkg.price.toLocaleString()} per guest</span>
        <span>{pkg.capacity - pkg.bookedCount} seats left</span>
        {pkg.availableFrom && <span>From {formatDate(pkg.availableFrom)}</span>}
        {pkg.availableUntil && <span>Until {formatDate(pkg.availableUntil)}</span>}
      </div>
    </button>
  );
}

function getDefaultTravelDate(pkg: TourPackageResponse, tour: TourResponse) {
  return (pkg.availableFrom ?? tour.startDate ?? new Date().toISOString().slice(0, 10)).slice(0, 10);
}
