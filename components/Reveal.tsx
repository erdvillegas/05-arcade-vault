"use client";

import { useEffect } from "react";

// Añade "in" a cada .reveal cuando entra en pantalla. Sin JS o con reduced-motion
// las secciones ya son visibles por CSS (ver app/page.tsx y globals.css).
export default function Reveal() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }
      },
      { threshold: 0.12 },
    );
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return null;
}
