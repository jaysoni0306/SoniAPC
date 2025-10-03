import type { BookingStatus } from "@/api/types";

export type BadgeVariant = "default" | "secondary" | "outline";

export function formatDate(value?: string | null, options?: Intl.DateTimeFormatOptions) {
  if (!value) {
    return "-";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return date.toLocaleDateString(undefined, options ?? {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

export function getBookingStatusBadgeVariant(status: BookingStatus): BadgeVariant {
  switch (status) {
    case "CONFIRMED":
      return "default";
    case "CANCELLED":
      return "secondary";
    default:
      return "outline";
  }
}
