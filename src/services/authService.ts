import { supabase } from "../lib/supabase";

export interface AdminSession {
  email: string;
  loggedInAt: string;
}

type AuthListener = (session: AdminSession | null) => void;

const listeners = new Set<AuthListener>();

let cachedSession: AdminSession | null = null;

function notify(session: AdminSession | null) {
  cachedSession = session;
  listeners.forEach((listener) => listener(session));
}

// Keep the website updated when Supabase signs in/out.
supabase.auth.onAuthStateChange((_event, session) => {
  if (session?.user) {
    notify({
      email: session.user.email ?? "",
      loggedInAt: session.user.last_sign_in_at ?? new Date().toISOString(),
    });
  } else {
    notify(null);
  }
});

// Load the existing Supabase session when the app starts.
void supabase.auth.getSession().then(({ data }) => {
  if (data.session?.user) {
    notify({
      email: data.session.user.email ?? "",
      loggedInAt:
        data.session.user.last_sign_in_at ?? new Date().toISOString(),
    });
  } else {
    notify(null);
  }
});

export const authService = {
  subscribe(listener: AuthListener): () => void {
    listeners.add(listener);

    // Give the new subscriber the current state immediately.
    listener(cachedSession);

    return () => {
      listeners.delete(listener);
    };
  },

  subscribeStore: () => () => {},

  getSnapshot(): AdminSession | null {
    return cachedSession;
  },

  getServerSnapshot(): AdminSession | null {
    return null;
  },

  getSession(): AdminSession | null {
    return cachedSession;
  },

  async login(
    email: string,
    password: string
  ): Promise<{ ok: boolean; error?: string }> {
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      return {
        ok: false,
        error: error.message,
      };
    }

    return { ok: true };
  },

  async logout(): Promise<void> {
    await supabase.auth.signOut();
  },
};