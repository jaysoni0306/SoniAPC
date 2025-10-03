import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarDays, MapPin, ShieldCheck, UserCircle2 } from "lucide-react";
import { Link } from "react-router-dom";

import { cancelBooking, fetchBookingsByUser } from "@/api/bookings";
import { fetchTours } from "@/api/tours";
import type { TourResponse } from "@/api/types";
import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { LoadingState } from "@/components/common/loading-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/use-toast";
import { useAuth } from "@/contexts/auth-context";
import { formatDate, getBookingStatusBadgeVariant } from "@/lib/format";

export function AccountPage() {
  const { user, refresh } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [refreshingProfile, setRefreshingProfile] = React.useState(false);

  const bookingsQuery = useQuery({
    queryKey: ["account", "bookings", user?.id],
    queryFn: () => fetchBookingsByUser(user!.id),
    enabled: Boolean(user?.id)
  });

  const toursQuery = useQuery({
    queryKey: ["account", "tours"],
    queryFn: () => fetchTours({ page: 0, size: 200 }),
    staleTime: 5 * 60 * 1000
  });

  const cancelMutation = useMutation({
    mutationFn: ({ bookingId, reason }: { bookingId: string; reason?: string }) => cancelBooking(bookingId, reason),
    onSuccess: () => {
      toast({
        title: "Booking updated",
        description: "The reservation has been cancelled."
      });
      queryClient.invalidateQueries({ queryKey: ["account", "bookings", user?.id] });
      queryClient.invalidateQueries({ queryKey: ["admin", "bookings"] });
    },
    onError: (error: unknown) => {
      toast({
        title: "We couldn't update the booking",
        description: error instanceof Error ? error.message : "Please try again shortly.",
        variant: "destructive"
      });
    }
  });

  const bookings = bookingsQuery.data ?? [];
  const toursMap = React.useMemo(() => {
    const map = new Map<string, TourResponse>();
    toursQuery.data?.content.forEach((tour) => map.set(tour.id, tour));
    return map;
  }, [toursQuery.data?.content]);

  const handleCancel = (bookingId: string) => {
    const confirmed = window.confirm("Cancel this booking? We'll notify your concierge.");
    if (!confirmed) {
      return;
    }
    const reason = window.prompt("Optional: share a reason for cancelling");
    cancelMutation.mutate({ bookingId, reason: reason?.trim() || undefined });
  };

  const isLoading = bookingsQuery.isLoading || toursQuery.isLoading;
  const isError = bookingsQuery.isError || toursQuery.isError;

  if (isLoading) {
    return <LoadingState message="Loading your Journeo account" className="py-24" />;
  }

  if (isError) {
    return (
      <div className="py-24">
        <ErrorState
          message="We couldn't load your account data right now."
          onRetry={() => {
            bookingsQuery.refetch();
            toursQuery.refetch();
          }}
        />
      </div>
    );
  }

  return (
    <div className="py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-slate-500">Welcome back</p>
          <h1 className="text-3xl font-semibold text-slate-900">{user?.firstName} {user?.lastName}</h1>
          <p className="text-sm text-slate-600">Manage bookings, preferences, and profile details.</p>
        </div>
        <div className="flex items-center gap-2">
          {user?.roles.map((role) => (
            <Badge key={role} variant={role === "ADMIN" ? "default" : "secondary"}>
              {role.toLowerCase()}
            </Badge>
          ))}
        </div>
      </div>

      <Tabs defaultValue="trips" className="space-y-6">
        <TabsList className="w-full sm:w-auto">
          <TabsTrigger value="trips">My trips</TabsTrigger>
          <TabsTrigger value="profile">Profile</TabsTrigger>
        </TabsList>

        <TabsContent value="trips" className="space-y-4">
          {bookings.length === 0 ? (
            <EmptyState
              title="You don't have any bookings yet"
              description="Explore curated tours and reserve your next journey."
            />
          ) : (
            <Card className="border-slate-200">
              <CardHeader>
                <CardTitle>Your upcoming and past reservations</CardTitle>
                <CardDescription>Track reservation status, access itineraries, and adjust travel plans.</CardDescription>
              </CardHeader>
              <CardContent className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Experience</TableHead>
                      <TableHead>Travel date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Guests</TableHead>
                      <TableHead>Created</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {bookings.map((booking) => {
                      const tour = toursMap.get(booking.tourId);
                      return (
                        <TableRow key={booking.id}>
                          <TableCell>
                            <div className="flex flex-col">
                              <span className="font-medium text-slate-900">{tour?.title ?? "Unknown tour"}</span>
                              <span className="text-xs text-slate-500">{tour?.destination ?? booking.tourId}</span>
                            </div>
                          </TableCell>
                          <TableCell>{formatDate(booking.travelDate)}</TableCell>
                          <TableCell>
                            <Badge variant={getBookingStatusBadgeVariant(booking.status)}>{booking.status.toLowerCase()}</Badge>
                          </TableCell>
                          <TableCell>{booking.guests}</TableCell>
                          <TableCell>{formatDate(booking.createdAt)}</TableCell>
                          <TableCell className="flex items-center justify-end gap-2">
                            <Button asChild variant="ghost" size="sm">
                              <Link to={`/tours/${booking.tourId}`}>View</Link>
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleCancel(booking.id)}
                              disabled={booking.status === "CANCELLED" || cancelMutation.isPending}
                            >
                              Cancel
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="profile" className="space-y-6">
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle>Profile details</CardTitle>
              <CardDescription>Update preferences and review account metadata.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase text-slate-500">Email</p>
                <p className="text-sm text-slate-700">{user?.email}</p>
              </div>
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase text-slate-500">Member since</p>
                <p className="text-sm text-slate-700">{user ? formatDate(user.createdAt) : "-"}</p>
              </div>
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase text-slate-500">Last updated</p>
                <p className="text-sm text-slate-700">{user ? formatDate(user.updatedAt) : "-"}</p>
              </div>
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase text-slate-500">Roles</p>
                <div className="flex flex-wrap gap-2">
                  {user?.roles.map((role) => (
                    <Badge key={role} variant={role === "ADMIN" ? "default" : "secondary"}>
                      {role.toLowerCase()}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle>Account maintenance</CardTitle>
              <CardDescription>Stay synced with the latest concierge updates.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
                <UserCircle2 className="h-6 w-6 text-primary" />
                <div>
                  <p className="text-sm font-medium text-slate-900">Refresh profile</p>
                  <p className="text-xs text-slate-600">Pull the latest concierge updates from Journeo services.</p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
                <ShieldCheck className="h-6 w-6 text-primary" />
                <div>
                  <p className="text-sm font-medium text-slate-900">Secure travel data</p>
                  <p className="text-xs text-slate-600">We apply zero-trust access policies across all itineraries.</p>
                </div>
              </div>
            </CardContent>
            <CardContent>
              <Button
                onClick={async () => {
                  try {
                    setRefreshingProfile(true);
                    await refresh();
                    toast({ title: "Profile updated", description: "Your details are now in sync." });
                  } catch (error) {
                    toast({
                      title: "Refresh failed",
                      description: error instanceof Error ? error.message : "Please try again later.",
                      variant: "destructive"
                    });
                  } finally {
                    setRefreshingProfile(false);
                  }
                }}
                disabled={refreshingProfile}
              >
                {refreshingProfile ? "Refreshing..." : "Refresh profile"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        <Card className="border-slate-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <MapPin className="h-5 w-5 text-primary" />
              Concierge insights
            </CardTitle>
            <CardDescription>Saved preferences are used to tailor recommendations for you.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-600">
              Share destination styles, preferred climates, or pacing notes with your travel concierge to personalize itineraries. We
              store them securely and apply them to upcoming suggestions.
            </p>
          </CardContent>
        </Card>
        <Card className="border-slate-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <CalendarDays className="h-5 w-5 text-primary" />
              Journey cadence
            </CardTitle>
            <CardDescription>Stay within your ideal travel rhythm with proactive reminders.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-600">
              Journeo surfaces new itineraries every quarter based on your travel cadence. Keep notifications enabled to receive early
              access to limited itineraries.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
