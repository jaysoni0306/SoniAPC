import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { BarChart3, CalendarClock, MapPin, Users2 } from "lucide-react";

import { fetchBookings } from "@/api/bookings";
import { fetchTours } from "@/api/tours";
import { fetchUsers } from "@/api/users";
import type { BookingResponse, TourResponse } from "@/api/types";
import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { LoadingState } from "@/components/common/loading-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDate, getBookingStatusBadgeVariant } from "@/lib/format";

function useAdminData() {
  const toursQuery = useQuery({
    queryKey: ["admin", "tours"],
    queryFn: () => fetchTours({ page: 0, size: 200 }),
    staleTime: 5 * 60 * 1000
  });

  const bookingsQuery = useQuery({
    queryKey: ["admin", "bookings"],
    queryFn: () => fetchBookings()
  });

  const usersQuery = useQuery({
    queryKey: ["admin", "users"],
    queryFn: () => fetchUsers(),
    staleTime: 5 * 60 * 1000
  });

  return { toursQuery, bookingsQuery, usersQuery };
}

function getUpcomingCount(bookings: BookingResponse[]) {
  const today = new Date();
  return bookings.filter((booking) => {
    const travelDate = new Date(booking.travelDate);
    return !Number.isNaN(travelDate.getTime()) && travelDate >= today;
  }).length;
}

function getRecentBookings(bookings: BookingResponse[], tours: Map<string, TourResponse>) {
  return [...bookings]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 6)
    .map((booking) => ({
      booking,
      tour: tours.get(booking.tourId)
    }));
}

function getTopTours(bookings: BookingResponse[], tours: Map<string, TourResponse>) {
  const counts = new Map<string, number>();
  bookings.forEach((booking) => {
    counts.set(booking.tourId, (counts.get(booking.tourId) ?? 0) + 1);
  });

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([tourId, count]) => ({ tour: tours.get(tourId), count, tourId }));
}

export function AdminOverviewPage() {
  const { toursQuery, bookingsQuery, usersQuery } = useAdminData();

  const tours = toursQuery.data?.content ?? [];
  const bookings = bookingsQuery.data ?? [];
  const users = usersQuery.data ?? [];

  const tourMap = React.useMemo(() => {
    const map = new Map<string, TourResponse>();
    tours.forEach((tour) => map.set(tour.id, tour));
    return map;
  }, [tours]);

  const userMap = React.useMemo(() => {
    const map = new Map(users.map((user) => [user.id, user] as const));
    return map;
  }, [users]);

  const isLoading = toursQuery.isLoading || bookingsQuery.isLoading || usersQuery.isLoading;
  const isError = toursQuery.isError || bookingsQuery.isError || usersQuery.isError;

  if (isLoading) {
    return <LoadingState message="Loading admin insights" className="py-24" />;
  }

  if (isError) {
    return (
      <ErrorState
        message="We couldn't load admin analytics."
        onRetry={() => {
          toursQuery.refetch();
          bookingsQuery.refetch();
          usersQuery.refetch();
        }}
      />
    );
  }

  const confirmedBookings = bookings.filter((booking) => booking.status === "CONFIRMED").length;
  const pendingBookings = bookings.filter((booking) => booking.status === "PENDING").length;
  const upcomingTrips = getUpcomingCount(bookings);

  const recentBookings = getRecentBookings(bookings, tourMap);
  const topTours = getTopTours(bookings, tourMap);

  return (
    <div className="space-y-10">
      <header className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">Admin control center</p>
        <h1 className="text-3xl font-semibold text-slate-900">Journeo overview</h1>
        <p className="max-w-2xl text-sm text-slate-600">
          Track performance across experiences, guest journeys, and concierge workloads. Use these insights to optimize the
          catalogue and elevate hospitality.
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active itineraries</CardTitle>
            <MapPin className="h-4 w-4 text-slate-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold">{tours.length}</div>
            <p className="text-xs text-slate-500">Live across the Journeo marketplace</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Confirmed bookings</CardTitle>
            <BarChart3 className="h-4 w-4 text-slate-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold">{confirmedBookings}</div>
            <p className="text-xs text-slate-500">Guests ready for departure</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming journeys</CardTitle>
            <CalendarClock className="h-4 w-4 text-slate-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold">{upcomingTrips}</div>
            <p className="text-xs text-slate-500">Departing within the planning horizon</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Registered travelers</CardTitle>
            <Users2 className="h-4 w-4 text-slate-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold">{users.length}</div>
            <p className="text-xs text-slate-500">Across concierge-managed accounts</p>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Recent bookings</CardTitle>
            <CardDescription>Latest concierge activity across tours.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {recentBookings.length === 0 ? (
              <EmptyState
                title="No bookings yet"
                description="Bookings will appear once guests reserve their experiences."
              />
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Guest</TableHead>
                      <TableHead>Experience</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Booked</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentBookings.map(({ booking, tour }) => {
                      const user = userMap.get(booking.userId);
                      const guestName = user ? `${user.firstName} ${user.lastName}` : booking.userId;
                      return (
                        <TableRow key={booking.id}>
                          <TableCell className="font-medium">{guestName}</TableCell>
                          <TableCell>{tour?.title ?? "Unknown tour"}</TableCell>
                          <TableCell>{formatDate(booking.travelDate)}</TableCell>
                          <TableCell>
                            <Badge variant={getBookingStatusBadgeVariant(booking.status)}>{booking.status.toLowerCase()}</Badge>
                          </TableCell>
                          <TableCell>{formatDate(booking.createdAt)}</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>High-demand tours</CardTitle>
            <CardDescription>Experiences driving the most reservations.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {topTours.length === 0 ? (
              <EmptyState
                title="No booking trends yet"
                description="Booking data will populate once guests start reserving."
              />
            ) : (
              <div className="space-y-4">
                {topTours.map(({ tour, count, tourId }, index) => (
                  <div key={tourId} className="flex items-center justify-between rounded-md border border-slate-200 p-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{tour?.title ?? "Unknown tour"}</p>
                      <p className="text-xs text-slate-500">{tour?.destination ?? tourId}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs uppercase tracking-widest text-slate-400">#{index + 1}</p>
                      <p className="text-sm font-medium text-slate-700">{count} reservations</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Operational queue</CardTitle>
            <CardDescription>Monitor pending bookings and triage concierge follow-ups.</CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={() => bookingsQuery.refetch()}>
            Refresh data
          </Button>
        </CardHeader>
        <CardContent>
          {pendingBookings === 0 ? (
            <EmptyState
              title="You're all caught up"
              description="There are no pending bookings requiring attention."
            />
          ) : (
            <div className="rounded-lg border border-amber-100 bg-amber-50 p-5 text-sm text-amber-700">
              {pendingBookings} booking{pendingBookings === 1 ? "" : "s"} awaiting confirmation. Coordinate with the concierge team to
              finalize travel arrangements.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
