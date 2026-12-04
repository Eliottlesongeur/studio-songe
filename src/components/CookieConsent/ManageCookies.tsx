"use client";

import styles from "./CookieConsent.module.css";

const STORAGE_KEY = "ss-consent-analytics";

/**
 * ManageCookies — lien « Gérer les cookies » (pied de page) : efface le choix
 * mémorisé et recharge la page pour réafficher la bannière de consentement.
 * Permet de modifier son choix à tout moment (exigence RGPD).
 */
export function ManageCookies() {
  const reset = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    window.location.reload();
  };

  return (
    <button type="button" className={styles.manage} onClick={reset}>
      Gérer les cookies
    </button>
  );
}
