import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, Mail, RefreshCcw, Shield } from "lucide-react";

import { cancelBooking, fetchBookings } from "@/api/bookings";
import { fetchTours } from "@/api/tours";
import { fetchUsers } from "@/api/users";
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
import { formatDate, getBookingStatusBadgeVariant } from "@/lib/format";

export function AdminManagementPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const bookingsQuery = useQuery({
    queryKey: ["admin", "bookings"],
    queryFn: () => fetchBookings()
  });

  const usersQuery = useQuery({
    queryKey: ["admin", "users"],
    queryFn: () => fetchUsers(),
    staleTime: 5 * 60 * 1000
  });

  const toursQuery = useQuery({
    queryKey: ["admin", "tours"],
    queryFn: () => fetchTours({ page: 0, size: 200 }),
    staleTime: 5 * 60 * 1000
  });

  const cancelMutation = useMutation({
    mutationFn: ({ bookingId, reason }: { bookingId: string; reason?: string }) => cancelBooking(bookingId, reason),
    onSuccess: () => {
      toast({ title: "Booking updated", description: "The reservation has been cancelled." });
      queryClient.invalidateQueries({ queryKey: ["admin", "bookings"] });
    },
    onError: (error: unknown) => {
      toast({
        title: "Cancellation failed",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "destructive"
      });
    }
  });

  const bookings = bookingsQuery.data ?? [];
  const users = usersQuery.data ?? [];
  const tours = toursQuery.data?.content ?? [];

  const tourMap = React.useMemo(() => {
    const map = new Map<string, TourResponse>();
    tours.forEach((tour) => map.set(tour.id, tour));
    return map;
  }, [tours]);

  const userMap = React.useMemo(() => new Map(users.map((user) => [user.id, user] as const)), [users]);

  const isLoading = bookingsQuery.isLoading || usersQuery.isLoading || toursQuery.isLoading;

  if (isLoading) {
    return <LoadingState message="Loading management console" className="py-24" />;
  }

  const isError = bookingsQuery.isError || usersQuery.isError || toursQuery.isError;

  if (isError) {
    return (
      <ErrorState
        message="We couldn't load management data."
        onRetry={() => {
          bookingsQuery.refetch();
          usersQuery.refetch();
          toursQuery.refetch();
        }}
      />
    );
  }

  const handleCancel = (bookingId: string) => {
    const confirmed = window.confirm("Cancel this booking for the guest?");
    if (!confirmed) {
      return;
    }
    const reason = window.prompt("Optional: add a note for the concierge record");
    cancelMutation.mutate({ bookingId, reason: reason?.trim() || undefined });
  };

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">Operations</p>
        <h1 className="text-3xl font-semibold text-slate-900">Concierge management</h1>
        <p className="max-w-2xl text-sm text-slate-600">
          Coordinate bookings, maintain traveler records, and keep concierge workflows flowing smoothly.
        </p>
      </header>

      <Tabs defaultValue="bookings" className="space-y-6">
        <TabsList className="w-full sm:w-auto">
          <TabsTrigger value="bookings">Bookings</TabsTrigger>
          <TabsTrigger value="travelers">Travelers</TabsTrigger>
        </TabsList>

        <TabsContent value="bookings" className="space-y-4">
          <Card className="border-slate-200">
            <CardHeader className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
              <div>
                <CardTitle>Active bookings</CardTitle>
                <CardDescription>View reservation details and take concierge actions.</CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => bookingsQuery.refetch()}>
                  <RefreshCcw className="mr-2 h-4 w-4" />
                  Refresh
                </Button>
              </div>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              {bookings.length === 0 ? (
                <EmptyState
                  title="No bookings to manage"
                  description="New reservations will flow in once guests confirm trips."
                />
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Guest</TableHead>
                      <TableHead>Experience</TableHead>
                      <TableHead>Travel date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Payment</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {bookings.map((booking) => {
                      const tour = tourMap.get(booking.tourId);
                      const traveler = userMap.get(booking.userId);
                      const travelerName = traveler ? `${traveler.firstName} ${traveler.lastName}` : booking.userId;
                      return (
                        <TableRow key={booking.id}>
                          <TableCell>
                            <div className="flex flex-col">
                              <span className="font-medium text-slate-900">{travelerName}</span>
                              <span className="text-xs text-slate-500">Booked {formatDate(booking.createdAt)}</span>
                            </div>
                          </TableCell>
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
                          <TableCell>
                            <Badge variant={booking.paymentStatus === "PAID" ? "default" : "outline"}>
                              {booking.paymentStatus.toLowerCase()}
                            </Badge>
                          </TableCell>
                          <TableCell className="flex justify-end gap-2">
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
              )}
            </CardContent>
          </Card>

          <div className="rounded-lg border border-amber-100 bg-amber-50 p-4 text-sm text-amber-700">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              <span>Pending tasks</span>
            </div>
            <p className="mt-2">
              Concierges should review pending payments and follow up with guests whose reservations remain in a pending state for more
              than 48 hours.
            </p>
          </div>
        </TabsContent>

        <TabsContent value="travelers" className="space-y-4">
          <Card className="border-slate-200">
            <CardHeader className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
              <div>
                <CardTitle>Traveler directory</CardTitle>
                <CardDescription>Maintain guest access and ensure correct privilege levels.</CardDescription>
              </div>
              <Button variant="outline" size="sm" onClick={() => usersQuery.refetch()}>
                <RefreshCcw className="mr-2 h-4 w-4" />
                Refresh
              </Button>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              {users.length === 0 ? (
                <EmptyState title="No travelers available" description="Guests will appear once they register." />
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Roles</TableHead>
                      <TableHead>Joined</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Shield className="h-4 w-4 text-primary" />
                            <span className="font-medium text-slate-900">
                              {user.firstName} {user.lastName}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <Mail className="h-4 w-4" />
                            {user.email}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-2">
                            {user.roles.map((role) => (
                              <Badge key={role} variant={role === "ADMIN" ? "default" : "secondary"}>
                                {role.toLowerCase()}
                              </Badge>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell>{formatDate(user.createdAt)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
