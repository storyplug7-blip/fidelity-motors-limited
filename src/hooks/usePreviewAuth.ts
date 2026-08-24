import { useSyncExternalStore } from "react";
import { authService } from "../services/authService";

// PREVIEW ONLY — REPLACE WITH SUPABASE AFTER EXPORT
export function usePreviewAuth() {
  return useSyncExternalStore(
    authService.subscribe,
    authService.getSnapshot,
    authService.getServerSnapshot
  );
}
