"use client";

import Link from "next/link";
import Script from "next/script";
import { useEffect, useState } from "react";
import styles from "./CookieConsent.module.css";

/**
 * Identifiant de mesure GA4. Public par nature (il apparaît dans le HTML
 * rendu côté client), donc pas un secret — inutile de le mettre en variable
 * d'environnement. Pour le changer, modifier cette constante.
 */
const GA_ID = "G-JRFS0X6NSM";
const STORAGE_KEY = "ss-consent-analytics";

type Choice = "granted" | "denied";

/**
 * CookieConsent — bannière de consentement RGPD + chargement conditionnel de
 * Google Analytics 4. Google Analytics pose des cookies : il n'est chargé
 * QU'APRÈS un consentement explicite (« Accepter »), et seulement en
 * production. Le choix est mémorisé en localStorage ; la bannière ne
 * réapparaît pas tant qu'un choix est enregistré.
 */
export function CookieConsent() {
  const [choice, setChoice] = useState<Choice | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === "granted" || stored === "denied") setChoice(stored);
    } catch {
      /* localStorage indisponible → la bannière s'affiche */
    }
    setReady(true);
  }, []);

  const decide = (value: Choice) => {
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch {
      /* ignore : le choix vaut au moins pour la session courante */
    }
    setChoice(value);
  };

  // GA ne se charge qu'après « Accepter », et uniquement en production.
  const loadGA = choice === "granted" && process.env.NODE_ENV === "production";
  const showBanner = ready && choice === null;

  return (
    <>
      {loadGA && (
        <>
          <Script
            id="ga-lib"
            strategy="afterInteractive"
            src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
          />
          <Script id="ga-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}',{anonymize_ip:true});`}
          </Script>
        </>
      )}

      {showBanner && (
        <div className={styles.banner} role="dialog" aria-label="Consentement aux cookies">
          <p className={styles.text}>
            Nous utilisons des cookies de mesure d&apos;audience (Google Analytics) pour
            comprendre l&apos;usage du site et l&apos;améliorer.{" "}
            <Link href="/politique-de-confidentialite" className={styles.link}>
              En savoir plus
            </Link>
          </p>
          <div className={styles.actions}>
            <button type="button" className={styles.refuse} onClick={() => decide("denied")}>
              Refuser
            </button>
            <button type="button" className={styles.accept} onClick={() => decide("granted")}>
              Accepter
            </button>
          </div>
        </div>
      )}
    </>
  );
}
