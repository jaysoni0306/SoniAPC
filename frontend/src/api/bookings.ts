import { api } from "./client";
import { BookingResponse } from "./types";

export interface BookingPayload {
  userId: string;
  tourId: string;
  packageId: string;
  travelDate: string;
  guests: number;
  note?: string;
}

export interface BookingListFilters {
  userId?: string;
  tourId?: string;
}

export async function createBooking(payload: BookingPayload): Promise<BookingResponse> {
  const { data } = await api.post<BookingResponse>("/bookings", payload);
  return data;
}

export async function cancelBooking(id: string, reason?: string): Promise<BookingResponse> {
  const { data } = await api.post<BookingResponse>(`/bookings/${id}/cancel`, null, {
    params: reason ? { reason } : undefined
  });
  return data;
}

export async function fetchBookingsByUser(userId: string): Promise<BookingResponse[]> {
  const { data } = await api.get<BookingResponse[]>(`/bookings/user/${userId}`);
  return data;
}

export async function fetchBookings(filters: BookingListFilters = {}): Promise<BookingResponse[]> {
  const { data } = await api.get<BookingResponse[]>("/bookings", {
    params: filters
  });
  return data;
}
