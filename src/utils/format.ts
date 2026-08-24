import type { VehicleStatus } from "../types";

export function formatPrice(price: number, currency = "NGN"): string {
  if (currency === "NGN") {
    return `₦${price.toLocaleString("en-NG")}`;
  }
  return `${currency} ${price.toLocaleString()}`;
}

export function formatMileage(mileage: number): string {
  return `${mileage.toLocaleString("en-NG")} km`;
}

export function statusLabel(status: VehicleStatus): string {
  switch (status) {
    case "available":
      return "Available";
    case "reserved":
      return "Reserved";
    case "sold":
      return "Sold";
  }
}

export function statusClass(status: VehicleStatus): string {
  switch (status) {
    case "available":
      return "badge-available";
    case "reserved":
      return "badge-reserved";
    case "sold":
      return "badge-sold";
  }
}
