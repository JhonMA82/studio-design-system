
"use client";

import { useEffect } from "react";
import { toast } from "@/components/ui/toast";
import { STUDIO_TOAST_EVENT, type StudioToastDetail } from "@/studio-patterns/communication/toast";

export function StudioToastBridge() {
  useEffect(function () {
    const handler = function (event: Event) {
      const detail = (event as CustomEvent<StudioToastDetail>).detail;
      if (!detail || !detail.title) return;
      toast.add({
        title: detail.title,
        description: detail.description,
        type: detail.variant === "default" ? undefined : detail.variant,
      });
    };
    window.addEventListener(STUDIO_TOAST_EVENT, handler);
    return function () { window.removeEventListener(STUDIO_TOAST_EVENT, handler); };
  }, []);
  return null;
}
