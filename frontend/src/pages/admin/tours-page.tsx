import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowUpRight, BadgeCheck, CalendarRange, Loader2, MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";

import { createTour, deleteTour, fetchTours, updateTour } from "@/api/tours";
import { createTourPackage, deleteTourPackage, updateTourPackage } from "@/api/packages";
import type { TourPackagePayload } from "@/api/packages";
import type { TourPackageResponse, TourResponse } from "@/api/types";
import type { TourPayload } from "@/api/tours";
import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { LoadingState } from "@/components/common/loading-state";
import { useToast } from "@/components/ui/use-toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { formatDate } from "@/lib/format";

function countPackages(packages: TourPackageResponse[]) {
  return packages.reduce(
    (acc, pkg) => ({
      total: acc.total + pkg.capacity,
      booked: acc.booked + pkg.bookedCount
    }),
    { total: 0, booked: 0 }
  );
}

type TourFormState = {
  title: string;
  destination: string;
  summary: string;
  description: string;
  basePrice: string;
  durationDays: string;
  startDate: string;
  endDate: string;
  imageUrls: string;
  tags: string;
  featured: boolean;
};

type PackageFormState = {
  tourId: string;
  name: string;
  description: string;
  price: string;
  capacity: string;
  availableFrom: string;
  availableUntil: string;
  inclusions: string;
  exclusions: string;
};

const createEmptyTourForm = (): TourFormState => ({
  title: "",
  destination: "",
  summary: "",
  description: "",
  basePrice: "",
  durationDays: "",
  startDate: "",
  endDate: "",
  imageUrls: "",
  tags: "",
  featured: false
});

const tourToForm = (tour: TourResponse): TourFormState => ({
  title: tour.title,
  destination: tour.destination,
  summary: tour.summary,
  description: tour.description,
  basePrice: tour.basePrice.toString(),
  durationDays: tour.durationDays.toString(),
  startDate: tour.startDate ?? "",
  endDate: tour.endDate ?? "",
  imageUrls: tour.imageUrls.join("\n"),
  tags: tour.tags.join("\n"),
  featured: tour.featured
});

const createEmptyPackageForm = (tourId: string): PackageFormState => ({
  tourId,
  name: "",
  description: "",
  price: "",
  capacity: "",
  availableFrom: "",
  availableUntil: "",
  inclusions: "",
  exclusions: ""
});

const packageToForm = (pkg: TourPackageResponse, tourId: string): PackageFormState => ({
  tourId,
  name: pkg.name,
  description: pkg.description ?? "",
  price: pkg.price.toString(),
  capacity: pkg.capacity.toString(),
  availableFrom: pkg.availableFrom ?? "",
  availableUntil: pkg.availableUntil ?? "",
  inclusions: pkg.inclusions.join("\n"),
  exclusions: pkg.exclusions.join("\n")
});

const parseList = (value: string) =>
  value
    .split(/[,\n]+/)
    .map((item) => item.trim())
    .filter(Boolean);

const toNumber = (value: string, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const buildTourPayload = (form: TourFormState): TourPayload => ({
  title: form.title.trim(),
  destination: form.destination.trim(),
  summary: form.summary.trim(),
  description: form.description.trim(),
  basePrice: Math.max(0, toNumber(form.basePrice)),
  durationDays: Math.max(1, Math.trunc(toNumber(form.durationDays, 1))),
  startDate: form.startDate || null,
  endDate: form.endDate || null,
  imageUrls: parseList(form.imageUrls),
  tags: parseList(form.tags),
  featured: form.featured
});

const buildPackagePayload = (form: PackageFormState): TourPackagePayload => ({
  tourId: form.tourId,
  name: form.name.trim(),
  description: form.description.trim(),
  price: Math.max(0, toNumber(form.price)),
  capacity: Math.max(1, Math.trunc(toNumber(form.capacity, 1))),
  availableFrom: form.availableFrom || null,
  availableUntil: form.availableUntil || null,
  inclusions: parseList(form.inclusions),
  exclusions: parseList(form.exclusions)
});

export function AdminToursPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const toursQuery = useQuery({
    queryKey: ["admin", "tours"],
    queryFn: () => fetchTours({ page: 0, size: 200 }),
    staleTime: 5 * 60 * 1000
  });

  const [tourDialogOpen, setTourDialogOpen] = React.useState(false);
  const [packageDialogOpen, setPackageDialogOpen] = React.useState(false);
  const [tourForm, setTourForm] = React.useState<TourFormState>(() => createEmptyTourForm());
  const [packageForm, setPackageForm] = React.useState<PackageFormState>(() => createEmptyPackageForm(""));
  const [editingTour, setEditingTour] = React.useState<TourResponse | null>(null);
  const [editingPackage, setEditingPackage] = React.useState<TourPackageResponse | null>(null);
  const [activeTourId, setActiveTourId] = React.useState<string | null>(null);

  const tours = toursQuery.data?.content ?? [];

  React.useEffect(() => {
    if (tours.length === 0) {
      setActiveTourId(null);
      return;
    }
    if (!activeTourId || !tours.some((tour) => tour.id === activeTourId)) {
      setActiveTourId(tours[0].id);
    }
  }, [tours, activeTourId]);

  const resetTourDialog = () => {
    setTourDialogOpen(false);
    setEditingTour(null);
    setTourForm(createEmptyTourForm());
  };

  const resetPackageDialog = () => {
    setPackageDialogOpen(false);
    setEditingPackage(null);
    setPackageForm((prev) => createEmptyPackageForm(prev.tourId));
  };

  const createTourMutation = useMutation({
    mutationFn: (payload: TourPayload) => createTour(payload),
    onSuccess: () => {
      toast({ title: "Tour created", description: "The catalogue will update shortly." });
      queryClient.invalidateQueries({ queryKey: ["admin", "tours"] });
      resetTourDialog();
    },
    onError: (error: unknown) => {
      toast({
        title: "Couldn't create tour",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "destructive"
      });
    }
  });

  const updateTourMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: TourPayload }) => updateTour(id, payload),
    onSuccess: () => {
      toast({ title: "Tour updated", description: "Changes saved successfully." });
      queryClient.invalidateQueries({ queryKey: ["admin", "tours"] });
      resetTourDialog();
    },
    onError: (error: unknown) => {
      toast({
        title: "Couldn't update tour",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "destructive"
      });
    }
  });

  const deleteTourMutation = useMutation({
    mutationFn: (id: string) => deleteTour(id),
    onSuccess: () => {
      toast({ title: "Tour removed", description: "The catalogue has been refreshed." });
      queryClient.invalidateQueries({ queryKey: ["admin", "tours"] });
    },
    onError: (error: unknown) => {
      toast({
        title: "Couldn't delete tour",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "destructive"
      });
    }
  });

  const createPackageMutation = useMutation({
    mutationFn: (payload: TourPackagePayload) => createTourPackage(payload),
    onSuccess: () => {
      toast({ title: "Package created", description: "Travelers can now reserve this tier." });
      queryClient.invalidateQueries({ queryKey: ["admin", "tours"] });
      resetPackageDialog();
    },
    onError: (error: unknown) => {
      toast({
        title: "Couldn't create package",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "destructive"
      });
    }
  });

  const updatePackageMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: TourPackagePayload }) => updateTourPackage(id, payload),
    onSuccess: () => {
      toast({ title: "Package updated", description: "Details saved successfully." });
      queryClient.invalidateQueries({ queryKey: ["admin", "tours"] });
      resetPackageDialog();
    },
    onError: (error: unknown) => {
      toast({
        title: "Couldn't update package",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "destructive"
      });
    }
  });

  const deletePackageMutation = useMutation({
    mutationFn: (id: string) => deleteTourPackage(id),
    onSuccess: () => {
      toast({ title: "Package removed", description: "Inventory refreshed" });
      queryClient.invalidateQueries({ queryKey: ["admin", "tours"] });
    },
    onError: (error: unknown) => {
      toast({
        title: "Couldn't delete package",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "destructive"
      });
    }
  });

  const handleOpenCreateTour = () => {
    setTourForm(createEmptyTourForm());
    setEditingTour(null);
    setTourDialogOpen(true);
  };

  const handleOpenEditTour = (tour: TourResponse) => {
    setTourForm(tourToForm(tour));
    setEditingTour(tour);
    setTourDialogOpen(true);
  };

  const handleDeleteTour = (tour: TourResponse) => {
    const confirmed = window.confirm(`Delete ${tour.title}? This cannot be undone.`);
    if (!confirmed) {
      return;
    }
    deleteTourMutation.mutate(tour.id);
  };

  const handleTourSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const payload = buildTourPayload(tourForm);
    if (editingTour) {
      updateTourMutation.mutate({ id: editingTour.id, payload });
    } else {
      createTourMutation.mutate(payload);
    }
  };

  const handleOpenCreatePackage = (tour: TourResponse) => {
    setEditingPackage(null);
    setPackageForm(createEmptyPackageForm(tour.id));
    setPackageDialogOpen(true);
  };

  const handleOpenEditPackage = (tour: TourResponse, pkg: TourPackageResponse) => {
    setEditingPackage(pkg);
    setPackageForm(packageToForm(pkg, tour.id));
    setPackageDialogOpen(true);
  };

  const handleDeletePackage = (pkg: TourPackageResponse) => {
    const confirmed = window.confirm(`Remove ${pkg.name}? Travelers will lose access to this tier.`);
    if (!confirmed) {
      return;
    }
    deletePackageMutation.mutate(pkg.id);
  };

  const handlePackageSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const payload = buildPackagePayload(packageForm);
    if (editingPackage) {
      updatePackageMutation.mutate({ id: editingPackage.id, payload });
    } else {
      createPackageMutation.mutate(payload);
    }
  };

  if (toursQuery.isLoading) {
    return <LoadingState message="Loading tours" className="py-24" />;
  }

  if (toursQuery.isError) {
    return <ErrorState message="We couldn't load tours." onRetry={() => toursQuery.refetch()} />;
  }

  const isSavingTour = createTourMutation.isPending || updateTourMutation.isPending;
  const isSavingPackage = createPackageMutation.isPending || updatePackageMutation.isPending;

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">Catalogue operations</p>
        <h1 className="text-3xl font-semibold text-slate-900">Tours & packages</h1>
        <p className="max-w-2xl text-sm text-slate-600">
          Curate premium itineraries, keep packages healthy, and monitor inventory so concierges can confidently recommend the right
          journey to every traveler.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={handleOpenCreateTour} className="gap-2">
            <Plus className="h-4 w-4" />
            New tour
          </Button>
          <Button variant="outline" onClick={() => toursQuery.refetch()}>
            Refresh data
          </Button>
          <Button asChild variant="ghost" className="text-primary">
            <Link to="/tours">Preview marketplace</Link>
          </Button>
        </div>
      </header>

      {tours.length === 0 ? (
        <EmptyState
          title="No tours available"
          description="Create your first Journeo experience to engage guests."
        />
      ) : (
        <Tabs value={activeTourId ?? tours[0].id} onValueChange={setActiveTourId} className="space-y-6">
          <TabsList className="w-full overflow-x-auto">
            {tours.map((tour) => (
              <TabsTrigger key={tour.id} value={tour.id} className="min-w-[180px]">
                <div className="flex flex-col items-start">
                  <span className="text-sm font-semibold text-slate-900">{tour.title}</span>
                  <span className="text-xs text-slate-500">{tour.destination}</span>
                </div>
              </TabsTrigger>
            ))}
          </TabsList>

          {tours.map((tour) => {
            const packageRollup = countPackages(tour.packages);
            return (
              <TabsContent key={tour.id} value={tour.id} className="space-y-6">
                <Card className="border-slate-200">
                  <CardHeader className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2 text-2xl font-semibold">
                        {tour.title}
                        {tour.featured && (
                          <Badge variant="secondary" className="uppercase">
                            Featured
                          </Badge>
                        )}
                      </CardTitle>
                      <CardDescription>{tour.summary}</CardDescription>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Button variant="outline" size="sm" onClick={() => handleOpenEditTour(tour)} className="gap-2">
                        <Pencil className="h-4 w-4" />
                        Edit tour
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleOpenCreatePackage(tour)} className="gap-2">
                        <Plus className="h-4 w-4" />
                        Add package
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="gap-2 text-red-600 hover:text-red-700"
                        onClick={() => handleDeleteTour(tour)}
                        disabled={deleteTourMutation.isPending}
                      >
                        <Trash2 className="h-4 w-4" />
                        Delete
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="grid gap-6 lg:grid-cols-3">
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                      <p className="text-xs font-semibold uppercase text-slate-500">Base rate</p>
                      <p className="text-xl font-semibold text-slate-900">${tour.basePrice.toLocaleString()}</p>
                      <p className="text-xs text-slate-500">per traveler</p>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                      <p className="text-xs font-semibold uppercase text-slate-500">Inventory health</p>
                      <p className="text-xl font-semibold text-slate-900">
                        {packageRollup.booked}/{packageRollup.total} reserved
                      </p>
                      <p className="text-xs text-slate-500">across all packages</p>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                      <p className="text-xs font-semibold uppercase text-slate-500">Availability window</p>
                      <p className="text-sm text-slate-700">
                        {formatDate(tour.startDate)} – {formatDate(tour.endDate)}
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-slate-200">
                  <CardHeader className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                    <div>
                      <CardTitle>Packages</CardTitle>
                      <CardDescription>Adjust inclusions, capacity, and pricing per tier.</CardDescription>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => handleOpenCreatePackage(tour)} className="gap-2">
                      <Plus className="h-4 w-4" />
                      Add package
                    </Button>
                  </CardHeader>
                  <CardContent className="overflow-x-auto">
                    {tour.packages.length === 0 ? (
                      <EmptyState
                        title="No packages configured"
                        description="Add at least one package so guests can reserve this tour."
                      />
                    ) : (
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Name</TableHead>
                            <TableHead>Capacity</TableHead>
                            <TableHead>Booked</TableHead>
                            <TableHead>Price</TableHead>
                            <TableHead>Window</TableHead>
                            <TableHead>Inclusions</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {tour.packages.map((pkg) => (
                            <TableRow key={pkg.id}>
                              <TableCell className="font-medium">{pkg.name}</TableCell>
                              <TableCell>{pkg.capacity}</TableCell>
                              <TableCell>{pkg.bookedCount}</TableCell>
                              <TableCell>${pkg.price.toLocaleString()}</TableCell>
                              <TableCell>
                                {formatDate(pkg.availableFrom)} – {formatDate(pkg.availableUntil)}
                              </TableCell>
                              <TableCell>
                                {pkg.inclusions.length > 0 ? (
                                  <div className="flex flex-wrap gap-1">
                                    {pkg.inclusions.slice(0, 3).map((item) => (
                                      <Badge key={item} variant="outline">
                                        {item}
                                      </Badge>
                                    ))}
                                    {pkg.inclusions.length > 3 && (
                                      <span className="text-xs text-slate-500">+{pkg.inclusions.length - 3} more</span>
                                    )}
                                  </div>
                                ) : (
                                  <span className="text-xs text-slate-500">No inclusions</span>
                                )}
                              </TableCell>
                              <TableCell className="flex justify-end gap-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="gap-1"
                                  onClick={() => handleOpenEditPackage(tour, pkg)}
                                >
                                  <Pencil className="h-4 w-4" />
                                  Edit
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="gap-1 text-red-600 hover:text-red-700"
                                  onClick={() => handleDeletePackage(pkg)}
                                  disabled={deletePackageMutation.isPending}
                                >
                                  <Trash2 className="h-4 w-4" />
                                  Remove
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    )}
                  </CardContent>
                </Card>

                <Card className="border-dashed border-slate-200">
                  <CardContent className="flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">Review public listing</p>
                      <p className="text-xs text-slate-600">Open the guest-facing page to confirm imagery and messaging.</p>
                    </div>
                    <Button variant="outline" asChild className="gap-2">
                      <Link to={`/tours/${tour.id}`}>
                        View tour
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>
            );
          })}
        </Tabs>
      )}

      <Dialog open={tourDialogOpen} onOpenChange={(open) => (open ? setTourDialogOpen(true) : resetTourDialog())}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingTour ? "Edit tour" : "Create tour"}</DialogTitle>
            <DialogDescription>
              {editingTour
                ? "Update catalogue details. Changes go live immediately."
                : "Craft a new flagship experience for travelers."}
            </DialogDescription>
          </DialogHeader>
          <form className="space-y-5" onSubmit={handleTourSubmit}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase text-slate-500" htmlFor="tour-title">
                  Title
                </label>
                <Input
                  id="tour-title"
                  value={tourForm.title}
                  onChange={(event) => setTourForm((prev) => ({ ...prev, title: event.target.value }))}
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase text-slate-500" htmlFor="tour-destination">
                  Destination
                </label>
                <Input
                  id="tour-destination"
                  value={tourForm.destination}
                  onChange={(event) => setTourForm((prev) => ({ ...prev, destination: event.target.value }))}
                  required
                />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-semibold uppercase text-slate-500" htmlFor="tour-summary">
                  Summary
                </label>
                <Input
                  id="tour-summary"
                  value={tourForm.summary}
                  onChange={(event) => setTourForm((prev) => ({ ...prev, summary: event.target.value }))}
                  required
                />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-semibold uppercase text-slate-500" htmlFor="tour-description">
                  Description
                </label>
                <Textarea
                  id="tour-description"
                  value={tourForm.description}
                  onChange={(event) => setTourForm((prev) => ({ ...prev, description: event.target.value }))}
                  rows={4}
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase text-slate-500" htmlFor="tour-base-price">
                  Base price
                </label>
                <Input
                  id="tour-base-price"
                  type="number"
                  min={0}
                  value={tourForm.basePrice}
                  onChange={(event) => setTourForm((prev) => ({ ...prev, basePrice: event.target.value }))}
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase text-slate-500" htmlFor="tour-duration">
                  Duration (days)
                </label>
                <Input
                  id="tour-duration"
                  type="number"
                  min={1}
                  value={tourForm.durationDays}
                  onChange={(event) => setTourForm((prev) => ({ ...prev, durationDays: event.target.value }))}
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase text-slate-500" htmlFor="tour-start-date">
                  Start date
                </label>
                <Input
                  id="tour-start-date"
                  type="date"
                  value={tourForm.startDate}
                  onChange={(event) => setTourForm((prev) => ({ ...prev, startDate: event.target.value }))}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase text-slate-500" htmlFor="tour-end-date">
                  End date
                </label>
                <Input
                  id="tour-end-date"
                  type="date"
                  value={tourForm.endDate}
                  onChange={(event) => setTourForm((prev) => ({ ...prev, endDate: event.target.value }))}
                />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-semibold uppercase text-slate-500" htmlFor="tour-images">
                  Image URLs (comma or newline separated)
                </label>
                <Textarea
                  id="tour-images"
                  value={tourForm.imageUrls}
                  onChange={(event) => setTourForm((prev) => ({ ...prev, imageUrls: event.target.value }))}
                  rows={3}
                />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-semibold uppercase text-slate-500" htmlFor="tour-tags">
                  Tags (comma or newline separated)
                </label>
                <Textarea
                  id="tour-tags"
                  value={tourForm.tags}
                  onChange={(event) => setTourForm((prev) => ({ ...prev, tags: event.target.value }))}
                  rows={2}
                />
              </div>
              <div className="flex items-center gap-2 sm:col-span-2">
                <Checkbox
                  id="tour-featured"
                  checked={tourForm.featured}
                  onCheckedChange={(value) =>
                    setTourForm((prev) => ({ ...prev, featured: value === true }))
                  }
                />
                <label htmlFor="tour-featured" className="text-sm text-slate-600">
                  Mark as featured experience
                </label>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={resetTourDialog} disabled={isSavingTour}>
                Cancel
              </Button>
              <Button type="submit" className="gap-2" disabled={isSavingTour}>
                {isSavingTour && <Loader2 className="h-4 w-4 animate-spin" />}
                Save tour
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={packageDialogOpen} onOpenChange={(open) => (open ? setPackageDialogOpen(true) : resetPackageDialog())}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{editingPackage ? "Edit package" : "Add package"}</DialogTitle>
            <DialogDescription>
              {editingPackage ? "Update pricing and availability." : "Launch a new travel tier for this tour."}
            </DialogDescription>
          </DialogHeader>
          <form className="space-y-5" onSubmit={handlePackageSubmit}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-semibold uppercase text-slate-500" htmlFor="package-name">
                  Name
                </label>
                <Input
                  id="package-name"
                  value={packageForm.name}
                  onChange={(event) => setPackageForm((prev) => ({ ...prev, name: event.target.value }))}
                  required
                />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-semibold uppercase text-slate-500" htmlFor="package-description">
                  Description
                </label>
                <Textarea
                  id="package-description"
                  value={packageForm.description}
                  onChange={(event) => setPackageForm((prev) => ({ ...prev, description: event.target.value }))}
                  rows={3}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase text-slate-500" htmlFor="package-price">
                  Price
                </label>
                <Input
                  id="package-price"
                  type="number"
                  min={0}
                  value={packageForm.price}
                  onChange={(event) => setPackageForm((prev) => ({ ...prev, price: event.target.value }))}
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase text-slate-500" htmlFor="package-capacity">
                  Capacity
                </label>
                <Input
                  id="package-capacity"
                  type="number"
                  min={1}
                  value={packageForm.capacity}
                  onChange={(event) => setPackageForm((prev) => ({ ...prev, capacity: event.target.value }))}
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase text-slate-500" htmlFor="package-available-from">
                  Available from
                </label>
                <Input
                  id="package-available-from"
                  type="date"
                  value={packageForm.availableFrom}
                  onChange={(event) => setPackageForm((prev) => ({ ...prev, availableFrom: event.target.value }))}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase text-slate-500" htmlFor="package-available-until">
                  Available until
                </label>
                <Input
                  id="package-available-until"
                  type="date"
                  value={packageForm.availableUntil}
                  onChange={(event) => setPackageForm((prev) => ({ ...prev, availableUntil: event.target.value }))}
                />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-semibold uppercase text-slate-500" htmlFor="package-inclusions">
                  Inclusions
                </label>
                <Textarea
                  id="package-inclusions"
                  value={packageForm.inclusions}
                  onChange={(event) => setPackageForm((prev) => ({ ...prev, inclusions: event.target.value }))}
                  rows={3}
                  placeholder="Airport transfers, Private guide, Daily breakfast"
                />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-semibold uppercase text-slate-500" htmlFor="package-exclusions">
                  Exclusions
                </label>
                <Textarea
                  id="package-exclusions"
                  value={packageForm.exclusions}
                  onChange={(event) => setPackageForm((prev) => ({ ...prev, exclusions: event.target.value }))}
                  rows={3}
                  placeholder="International flights"
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={resetPackageDialog} disabled={isSavingPackage}>
                Cancel
              </Button>
              <Button type="submit" className="gap-2" disabled={isSavingPackage}>
                {isSavingPackage && <Loader2 className="h-4 w-4 animate-spin" />}
                Save package
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
