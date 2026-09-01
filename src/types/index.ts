export type VehicleStatus =
  | "available"
  | "reserved"
  | "sold";

export type Transmission =
  | "Automatic"
  | "Manual"
  | "CVT";

export type FuelType =
  | "Petrol"
  | "Diesel"
  | "Hybrid"
  | "Electric";

export type BodyType =
  | "Sedan"
  | "SUV"
  | "Crossover"
  | "Hatchback"
  | "Coupe"
  | "Pickup"
  | "Van"
  | "Wagon"
  | "Convertible";

export interface VehicleImage {
  id: string;
  url: string;
  alt: string;
  isPrimary: boolean;
}

export interface Vehicle {
  id: string;
  slug: string;
  make: string;
  model: string;
  year: number;
  price: number;
  currency: string;
  mileage: number;
  transmission: Transmission;
  fuel: FuelType;
  engine: string;
  bodyType: BodyType;
  location: string;
  status: VehicleStatus;
  description: string;
  features: string[];
  images: VehicleImage[];
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  id: string;
  authorName: string;
  rating: number;
  comment: string;
  vehicleId?: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
  isDemo: boolean;
}

export interface ActivityLog {
  id: string;
  action: string;
  detail: string;
  createdAt: string;
}

export interface AdminSession {
  email: string;
  loggedInAt: string;
}