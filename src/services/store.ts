// PREVIEW ONLY — REPLACE WITH SUPABASE AFTER EXPORT
// Isolated reactive store backing the demo services.
// The UI never touches localStorage directly — it goes through the services.

import { DEMO_REVIEWS, DEMO_VEHICLES } from "../data/demoData";
import type { ActivityLog, Review, Vehicle } from "../types";

const STORAGE_KEY = "fidelity_motors_preview_v1";

interface StoreState {
  vehicles: Vehicle[];
  reviews: Review[];
  activities: ActivityLog[];
}

type Listener = () => void;

function loadState(): StoreState {
  if (typeof window === "undefined") {
    return { vehicles: DEMO_VEHICLES, reviews: DEMO_REVIEWS, activities: [] };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial: StoreState = {
        vehicles: DEMO_VEHICLES,
        reviews: DEMO_REVIEWS,
        activities: [],
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as StoreState;
    return {
      vehicles: parsed.vehicles ?? DEMO_VEHICLES,
      reviews: parsed.reviews ?? DEMO_REVIEWS,
      activities: parsed.activities ?? [],
    };
  } catch {
    return { vehicles: DEMO_VEHICLES, reviews: DEMO_REVIEWS, activities: [] };
  }
}

let state: StoreState = loadState();
const listeners = new Set<Listener>();

function persist(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors in preview
  }
}

function emit(): void {
  listeners.forEach((l) => l());
}

export function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getState(): StoreState {
  return state;
}

export function setState(updater: (prev: StoreState) => StoreState): void {
  state = updater(state);
  persist();
  emit();
}

export function resetDemoData(): void {
  state = {
    vehicles: DEMO_VEHICLES,
    reviews: DEMO_REVIEWS,
    activities: [],
  };
  persist();
  emit();
}

export function logActivity(action: string, detail: string): void {
  const entry: ActivityLog = {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    action,
    detail,
    createdAt: new Date().toISOString(),
  };
  setState((prev) => ({
    ...prev,
    activities: [entry, ...prev.activities].slice(0, 25),
  }));
}
