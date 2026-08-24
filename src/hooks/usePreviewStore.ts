import { useSyncExternalStore } from "react";
import { getState, subscribe } from "../services/store";

// PREVIEW ONLY — REPLACE WITH SUPABASE AFTER EXPORT
// React binding for the isolated preview store.

export function usePreviewStore() {
  return useSyncExternalStore(subscribe, getState, getState);
}
