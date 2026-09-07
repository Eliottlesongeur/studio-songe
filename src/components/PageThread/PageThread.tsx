"use client";

import { useEffect, useState } from "react";
import styles from "./PageThread.module.css";

/**
 * PageThread — fil conducteur vertical (sauge) rendu au niveau du layout, de
 * la section « Approche » (#approche) jusqu'au bas du footer. Ne s'affiche que
 * là où `#approche` existe (la home) ; renvoie `null` ailleurs.
 *
 * Le tracé traverse deux conteneurs distincts (le `main` et le `footer`
 * global) : impossible à couvrir en CSS pur, donc on mesure les positions et
 * on pose une ligne absolue dans le wrapper `#page-flow`. Recalcul au resize
 * et à tout changement de hauteur du document (images/fontes).
 */
export function PageThread() {
  const [metrics, setMetrics] = useState<{ top: number; height: number } | null>(null);

  useEffect(() => {
    const host = document.getElementById("page-flow");
    if (!host) return;

    const compute = () => {
      const start = document.getElementById("approche");
      const footer = document.querySelector("footer");
      if (!start || !footer) {
        setMetrics(null);
        return;
      }
      const hostTop = host.getBoundingClientRect().top + window.scrollY;
      const startTop = start.getBoundingClientRect().top + window.scrollY;
      const footerBottom = footer.getBoundingClientRect().bottom + window.scrollY;
      setMetrics({ top: startTop - hostTop, height: Math.max(0, footerBottom - startTop) });
    };

    compute();
    const ro = new ResizeObserver(compute);
    ro.observe(document.body);
    window.addEventListener("resize", compute);
    window.addEventListener("load", compute);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", compute);
      window.removeEventListener("load", compute);
    };
  }, []);

  if (!metrics) return null;

  return (
    <span
      className={styles.threadLine}
      style={{ top: metrics.top, height: metrics.height }}
      aria-hidden="true"
    />
  );
}
