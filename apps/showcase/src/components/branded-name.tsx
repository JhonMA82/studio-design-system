
"use client";

import { APP_CONFIG } from "@/config/app-config";
import { useBrandingConfig } from "@/studio-theme-engine/react/branding";

export function BrandName() {
  const branding = useBrandingConfig();
  return <>{branding.name || APP_CONFIG.name}</>;
}
