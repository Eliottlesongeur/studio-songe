"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Section } from "@/components/Section/Section";
import { Container } from "@/components/Container/Container";
import { Heading } from "@/components/Heading/Heading";
import { home } from "@/content/home";
import styles from "./Vision.module.css";

/** Découpe une stance en mots ; `**mot**` marque les passages en gras. */
function parseWords(text: string): { text: string; bold: boolean }[] {
  return text
    .split("**")
    .flatMap((part, i) =>
      part
        .split(/\s+/)
        .filter(Boolean)
        .map((w) => ({ text: w, bold: i % 2 === 1 })),
    );
}

/**
 * Vision — section « démarche » du studio, en deux colonnes : à gauche le
 * titre et un manifeste en stances qui se révèle mot par mot au scroll (chaque
 * mot passe d'atténué à plein selon la progression dans le viewport, effet
 * inspiré de webdiiv.com) ; à droite une photo encadrée par l'arche signature
 * Studio Songe. Fond terracotta, texte ivoire.
 */
export function Vision() {
  const { id, titreLight, titreBold, reveal, revealCaption, image } = home.vision;

  const stanzaWords = reveal.map(parseWords);
  const captionWords = revealCaption.split(/\s+/).filter(Boolean);
  const totalWords =
    stanzaWords.reduce((n, w) => n + w.length, 0) + captionWords.length;

  const blockRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const el = blockRef.current;
    if (!el) return;

    // Respect de prefers-reduced-motion : texte pleinement visible, sans effet.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    setActive(true);

    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight;
      const start = vh * 0.9;
      const end = vh * 0.35;
      const p = (start - rect.top) / (start - end);
      setProgress(Math.min(1, Math.max(0, p)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // Opacité d'un mot selon son rang global et la progression du scroll.
  let wordIndex = 0;
  const opacityFor = () => {
    const i = wordIndex++;
    if (!active) return 1;
    const t = Math.min(1, Math.max(0, progress * totalWords - i));
    return 0.16 + 0.84 * t;
  };

  return (
    <Section id={id} spacing="lg" className={styles.section}>
      <Container className={styles.container}>
        {/* Colonne gauche : titre + manifeste révélé */}
        <div ref={blockRef} className={styles.textCol}>
            <Heading as="h2" variant="section" tone="inverse" align="left" className={styles.title}>
              <span className={styles.ligne}>{titreLight}</span>
              <span className={`${styles.ligne} ${styles.fort}`}>{titreBold}</span>
            </Heading>

            <div className={styles.stances}>
              {stanzaWords.map((words, si) => (
                <p key={si} className={styles.stance}>
                  {words.map((w, wi) => {
                    // Espace AVANT chaque mot, sauf le premier et la ponctuation
                    // (évite « ambition . » quand la ponctuation suit un gras).
                    const sep = wi > 0 && !/^[.,;:!?)»']/.test(w.text) ? " " : "";
                    return (
                      <Fragment key={wi}>
                        {sep}
                        <span
                          className={w.bold ? styles.bold : undefined}
                          style={{ opacity: opacityFor() }}
                        >
                          {w.text}
                        </span>
                      </Fragment>
                    );
                  })}
                </p>
              ))}
            </div>

            <p className={styles.caption}>
              {captionWords.map((w, wi) => (
                <span key={wi} style={{ opacity: opacityFor() }}>
                  {w}
                  {wi < captionWords.length - 1 ? " " : ""}
                </span>
              ))}
            </p>
        </div>
      </Container>

      {/* Photo pleine hauteur, collée au bord droit, grande arche en haut à
          gauche (border-radius, sans SVG). Hors du Container pour le full-bleed. */}
      <figure className={styles.media}>
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes="(max-width: 767px) 100vw, 35vw"
          className={styles.photo}
        />
      </figure>
    </Section>
  );
}
