import "react-native-url-polyfill/auto";
import * as SecureStore from "expo-secure-store";
import { createClient, type SupabaseClient, type SupportedStorage } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

type SupabaseConfig = {
  url: string;
  publishableKey: string;
};

export type SupabaseConnectionResult =
  | { ok: true; status: number }
  | { ok: false; kind: "configuration" | "network" | "connection"; message: string };

let client: SupabaseClient<Database> | undefined;

const secureStorage: SupportedStorage = {
  getItem: (key) => SecureStore.getItemAsync(key),
  setItem: (key, value) => SecureStore.setItemAsync(key, value),
  removeItem: (key) => SecureStore.deleteItemAsync(key),
};

function readConfig(): SupabaseConfig {
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim();
  const publishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

  if (!url) {
    throw new Error("Missing EXPO_PUBLIC_SUPABASE_URL. Add it to the app environment before using Supabase.");
  }
  if (!publishableKey) {
    throw new Error("Missing EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY. Add it to the app environment before using Supabase.");
  }

  try {
    const parsedUrl = new URL(url);
    if (!["https:", "http:"].includes(parsedUrl.protocol)) throw new Error();
  } catch {
    throw new Error("EXPO_PUBLIC_SUPABASE_URL must be a valid HTTP or HTTPS URL.");
  }

  return { url: url.replace(/\/+$/, ""), publishableKey };
}

/** Returns the app-wide Supabase client, creating it once on first use. */
export function getSupabaseClient(): SupabaseClient<Database> {
  if (client) return client;

  const { url, publishableKey } = readConfig();
  client = createClient<Database>(url, publishableKey, {
    auth: {
      storage: secureStorage,
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
    },
  });
  return client;
}

/** Checks endpoint reachability without querying application tables or logging credentials. */
export async function checkSupabaseConnection(timeoutMs = 8000): Promise<SupabaseConnectionResult> {
  let config: SupabaseConfig;
  try {
    config = readConfig();
  } catch (error) {
    return {
      ok: false,
      kind: "configuration",
      message: error instanceof Error ? error.message : "Supabase configuration is invalid.",
    };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(`${config.url}/rest/v1/`, {
      method: "GET",
      headers: {
        apikey: config.publishableKey,
        Authorization: `Bearer ${config.publishableKey}`,
      },
      signal: controller.signal,
    });

    if (response.ok) return { ok: true, status: response.status };
    return {
      ok: false,
      kind: "connection",
      message: `Supabase endpoint responded with HTTP ${response.status}. Check the project URL and publishable key.`,
    };
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "AbortError";
    return {
      ok: false,
      kind: "network",
      message: timedOut
        ? "Supabase connection check timed out. Check network access and try again."
        : "Could not reach the Supabase endpoint. Check network access and the project URL.",
    };
  } finally {
    clearTimeout(timeout);
  }
}
