"use client";
import { setValueToCookie } from "@/server/server-actions";
import type { StoredPreferences } from "@/studio-theme-engine/contracts/preferences";
import { persistPreference as enginePersistPreference } from "@/studio-theme-engine/persistence/persist";
const serverTransport = {
  load: async function () { return null; },
  save: async function (partial: Partial<StoredPreferences>) { for (const key of Object.keys(partial)) { const v = partial[key as keyof StoredPreferences]; if (typeof v === "string") await setValueToCookie(key, v); } },
};
export async function persistPreference<K extends import("@/studio-theme-engine/contracts/preferences").PreferenceKey>(key: K, value: import("@/studio-theme-engine/contracts/preferences").PreferenceValueMap[K]): Promise<void> { await enginePersistPreference(key, value, { serverTransport: serverTransport }); }
