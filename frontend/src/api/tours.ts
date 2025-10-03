import { api } from "./client";
import { Page, TourResponse } from "./types";

export interface TourPayload {
  title: string;
  destination: string;
  summary: string;
  description: string;
  basePrice: number;
  durationDays: number;
  startDate: string | null;
  endDate: string | null;
  imageUrls: string[];
  tags: string[];
  featured: boolean;
}

export interface FetchToursParams {
  page?: number;
  size?: number;
}

export async function fetchTours(params: FetchToursParams = {}): Promise<Page<TourResponse>> {
  const query = {
    page: params.page ?? 0,
    size: params.size ?? 12
  };
  const { data } = await api.get<Page<TourResponse>>("/tours", { params: query });
  return data;
}

export async function fetchFeaturedTours(size = 6): Promise<Page<TourResponse>> {
  const { data } = await api.get<Page<TourResponse>>("/tours/featured", { params: { size } });
  return data;
}

export async function fetchTour(id: string): Promise<TourResponse> {
  const { data } = await api.get<TourResponse>(`/tours/${id}`);
  return data;
}

export async function createTour(payload: TourPayload): Promise<TourResponse> {
  const { data } = await api.post<TourResponse>("/tours", serializeTourPayload(payload));
  return data;
}

export async function updateTour(id: string, payload: TourPayload): Promise<TourResponse> {
  const { data } = await api.put<TourResponse>(`/tours/${id}`, serializeTourPayload(payload));
  return data;
}

export async function deleteTour(id: string): Promise<void> {
  await api.delete(`/tours/${id}`);
}

const serializeTourPayload = (payload: TourPayload) => ({
  ...payload,
  startDate: payload.startDate || null,
  endDate: payload.endDate || null
});
