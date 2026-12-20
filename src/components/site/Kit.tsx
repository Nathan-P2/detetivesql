"use client";

import { useEffect } from "react";

const KIT = ["/assets/system.js", "/assets/motion/motion.js"];

/** The design kit rearranges the page by itself, so it only starts once React is done with it. */
export function Kit() {
  useEffect(() => {
    void Promise.all(KIT.map((file) => import(/* turbopackIgnore: true */ /* webpackIgnore: true */ file))).then(() => {
      // The kit names these buttons in English.
      for (const item of document.querySelectorAll(".nav__item:has(.nav__expand)")) {
        item.querySelector(".nav__expand")?.setAttribute("aria-label", `Mostrar os links de ${item.querySelector(".nav__link")?.textContent?.trim()}`);
      }
    });
  }, []);
  return null;
}
