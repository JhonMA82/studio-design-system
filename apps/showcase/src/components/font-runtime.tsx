
import { useEffect } from "react";
import { applyFont } from "@/lib/fonts/font-runtime";
import { fontRegistry, type FontKey } from "@/lib/fonts/registry";

export function FontRuntime() {
  useEffect(function () {
    const root = document.documentElement;
    let lastApplied = "";
    const apply = function () {
      const key = root.getAttribute("data-font");
      if (key && key in fontRegistry && key !== lastApplied) {
        lastApplied = key;
        applyFont(key as FontKey);
      }
    };
    apply();
    const observer = new MutationObserver(apply);
    observer.observe(root, { attributes: true, attributeFilter: ["data-font"] });
    return function () { observer.disconnect(); };
  }, []);
  return null;
}
