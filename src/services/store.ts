import type { ActivityLog, Review, Vehicle } from "../types";

export interface StoreState {
  vehicles: Vehicle[];
  reviews: Review[];
  activities: ActivityLog[];
}

type Listener = () => void;

let state: StoreState = {
  vehicles: [],
  reviews: [],
  activities: [],
};

const listeners = new Set<Listener>();

export function subscribe(listener: Listener): () => void {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

export function getState(): StoreState {
  return state;
}

export function setState(
  updater: (previous: StoreState) => StoreState
): void {
  state = updater(state);
  emit();
}

function emit(): void {
  listeners.forEach((listener) => listener());
}

export function setVehicles(vehicles: Vehicle[]): void {
  setState((previous) => ({
    ...previous,
    vehicles,
  }));
}

export function setReviews(reviews: Review[]): void {
  setState((previous) => ({
    ...previous,
    reviews,
  }));
}

export function setActivities(activities: ActivityLog[]): void {
  setState((previous) => ({
    ...previous,
    activities,
  }));
}

export function addVehicle(vehicle: Vehicle): void {
  setState((previous) => ({
    ...previous,
    vehicles: [
      vehicle,
      ...previous.vehicles.filter(
        (item) => item.id !== vehicle.id
      ),
    ],
  }));
}

export function updateVehicle(vehicle: Vehicle): void {
  setState((previous) => ({
    ...previous,
    vehicles: previous.vehicles.map((item) =>
      item.id === vehicle.id ? vehicle : item
    ),
  }));
}

export function removeVehicle(vehicleId: string): void {
  setState((previous) => ({
    ...previous,
    vehicles: previous.vehicles.filter(
      (vehicle) => vehicle.id !== vehicleId
    ),
  }));
}

export function addReview(review: Review): void {
  setState((previous) => ({
    ...previous,
    reviews: [
      review,
      ...previous.reviews.filter(
        (item) => item.id !== review.id
      ),
    ],
  }));
}

export function updateReview(review: Review): void {
  setState((previous) => ({
    ...previous,
    reviews: previous.reviews.map((item) =>
      item.id === review.id ? review : item
    ),
  }));
}

export function removeReview(reviewId: string): void {
  setState((previous) => ({
    ...previous,
    reviews: previous.reviews.filter(
      (review) => review.id !== reviewId
    ),
  }));
}

export function logActivity(
  action: string,
  detail: string
): void {
  const entry: ActivityLog = {
    id: `act-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 8)}`,
    action,
    detail,
    createdAt: new Date().toISOString(),
  };

  setState((previous) => ({
    ...previous,
    activities: [entry, ...previous.activities].slice(0, 25),
  }));
}

export function resetStore(): void {
  state = {
    vehicles: [],
    reviews: [],
    activities: [],
  };

  emit();
}