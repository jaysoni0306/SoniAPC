export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  numberOfElements: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}

export type Role = "TOURIST" | "ADMIN";

export interface UserResponse {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  roles: Role[];
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  accessToken: string;
  user: UserResponse;
}

export interface TourPackageResponse {
  id: string;
  tourId: string;
  name: string;
  description: string | null;
  price: number;
  capacity: number;
  bookedCount: number;
  availableFrom: string | null;
  availableUntil: string | null;
  inclusions: string[];
  exclusions: string[];
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface ItineraryDaySummary {
  dayNumber: number;
  headline: string;
  activities: string[];
}

export interface ItinerarySummary {
  id: string;
  tourId: string;
  title: string;
  description: string;
  days: ItineraryDaySummary[];
}

export interface TourResponse {
  id: string;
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
  packages: TourPackageResponse[];
  itineraries: ItinerarySummary[];
  createdAt: string;
  updatedAt: string;
}

export type BookingStatus = "PENDING" | "CONFIRMED" | "CANCELLED";
export type PaymentStatus = "UNPAID" | "PAID" | "REFUNDED";

export interface BookingHistoryResponse {
  timestamp: string;
  status: BookingStatus;
  note: string;
}

export interface BookingResponse {
  id: string;
  userId: string;
  tourId: string;
  packageId: string;
  travelDate: string;
  guests: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  history: BookingHistoryResponse[];
  createdAt: string;
  updatedAt: string;
}
