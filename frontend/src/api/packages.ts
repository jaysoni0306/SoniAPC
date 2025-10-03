import { api } from "./client";
import { TourPackageResponse } from "./types";

export interface TourPackagePayload {
  tourId: string;
  name: string;
  description: string;
  price: number;
  capacity: number;
  availableFrom: string | null;
  availableUntil: string | null;
  inclusions: string[];
  exclusions: string[];
}

export async function fetchPackagesByTour(tourId: string): Promise<TourPackageResponse[]> {
  const { data } = await api.get<TourPackageResponse[]>(`/packages/tour/${tourId}`);
  return data;
}

export async function createTourPackage(payload: TourPackagePayload): Promise<TourPackageResponse> {
  const { data } = await api.post<TourPackageResponse>("/packages", serialize(payload));
  return data;
}

export async function updateTourPackage(id: string, payload: TourPackagePayload): Promise<TourPackageResponse> {
  const { data } = await api.put<TourPackageResponse>(`/packages/${id}`, serialize(payload));
  return data;
}

export async function deleteTourPackage(id: string): Promise<void> {
  await api.delete(`/packages/${id}`);
}

const serialize = (payload: TourPackagePayload) => ({
  ...payload,
  availableFrom: payload.availableFrom || null,
  availableUntil: payload.availableUntil || null
});
