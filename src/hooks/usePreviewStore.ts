import { useEffect, useSyncExternalStore } from "react";
import {
  getState,
  setReviews,
  setVehicles,
  subscribe,
} from "../services/store";
import { reviewService } from "../services/reviewService";
import { vehicleService } from "../services/vehicleService";

export function usePreviewStore() {
  const state = useSyncExternalStore(
    subscribe,
    getState,
    getState
  );

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        const [vehicles, reviews] = await Promise.all([
          vehicleService.getAll(),
          reviewService.getAll(),
        ]);

        if (cancelled) {
          return;
        }

        setVehicles(vehicles);
        setReviews(reviews);
      } catch (error) {
        if (!cancelled) {
          console.error(
            "Failed to load application data from Supabase:",
            error
          );
        }
      }
    }

    loadData();

    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}