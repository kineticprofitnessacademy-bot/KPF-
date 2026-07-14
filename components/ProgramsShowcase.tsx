"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { programs } from "@/lib/data";
import styles from "./ProgramsShowcase.module.css";

// Only this program is live for now. Everything else shows "Coming Soon".
const LIVE_SLUG = "advanced-personal-training";

function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

// "all" is a sentinel category that shows everything. The rest map 1:1 to a program slug.
const CATEGORIES = [
  { id: "all",       label: "All Programs",      slug: "all" },
  { id: "fitness",   label: "Personal Training", slug: "advanced-personal-training" },
  { id: "nutrition", label: "Sports Nutrition",  slug: "sports-nutrition" },
  { id: "business",  label: "Gym Management",    slug: "gym-management" },
  { id: "workshop",  label: "Workshops",         slug: "workshops" },
] as const;

// ← your actual image paths from /public
const IMAGES: Record<string, string> = {
  "advanced-personal-training": "/images/fitness-certification.png",
  "sports-nutrition":           "/images/nutrition-mastery.png",
  "gym-management":             "/images/strength-foundations.png",
  "workshops":                  "/images/nutrition-masterclass.png",
};

const TAGS: Record<string, string[]> = {
  "advanced-personal-training": ["Exercise Science", "Program Design", "Client Coaching"],
  "sports-nutrition":           ["Macronutrients", "Meal Planning", "Supplementation"],
  "gym-management":             ["Operations", "Revenue Growth", "Team Leadership"],
  "workshops":                  ["Continuing Ed", "Specialist Skills", "Hands-On"],
};

export default function ProgramsShowcase() {
  const [activeCategory, setActiveCategory] = useState<string>("all");

  const cardRefs = useRef<Map<string, HTMLElement>>(new Map());

  const liveProgram = programs.find((p) => p.slug === LIVE_SLUG);
  const allQueuedPrograms = programs.filter((p) => p.slug !== LIVE_SLUG);
  const liveCount = liveProgram ? 1 : 0;
  const soonCount = allQueuedPrograms.length;

  const registerCard = useCallback((slug: string, el: HTMLElement | null) => {
    if (el) cardRefs.current.set(slug, el);
    else cardRefs.current.delete(slug);
  }, []);

  // Real filtering: does the spotlight show, and which queued cards show.
  const showSpotlight = activeCategory === "all" || activeCategory === LIVE_SLUG;
  const filteredQueue = useMemo(() => {
    if (activeCategory === "all") return allQueuedPrograms;
    if (activeCategory === LIVE_SLUG) return [];
    return allQueuedPrograms.filter((p) => p.slug === activeCategory);
  }, [activeCategory, allQueuedPrograms]);

  const activeLabel = CATEGORIES.find((c) => c.slug === activeCategory)?.label ?? "All Programs";
  const dividerLabel =
    activeCategory === "all" ? "More Programs — Launching Soon" : `${activeLabel} — Launching Soon`;

  // Re-run scroll-reveal whenever the filtered set changes, so newly-shown cards fade in.
  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const nodes = Array.from(cardRefs.current.values());

    if (reduceMotion) {
      nodes.forEach((n) => n.classList.add(styles.isVisible));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add(styles.isVisible);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -60px 0px" }
    );

    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, [activeCategory, showSpotlight, filteredQueue]);

  return (
    <section className={styles.sc} aria-labelledby="programs-heading">

      <div className={styles.noise}  aria-hidden />
      <div className={styles.beam}   aria-hidden />

      {/* HEADER */}
      <header className={styles.hd}>
        <div className={styles.eyebrow} aria-hidden>
          <span className={styles.eyeLine} />
          <span className={styles.eyeTxt}>What We Offer</span>
          <span className={`${styles.eyeLine} ${styles.eyeLineR}`} />
        </div>
        <h2 id="programs-heading" className={styles.h1}>
          OUR <span className={styles.h1Gold}>PROGRAMS</span>
          <span className={styles.h1Sub}>BY KPF ACADEMY</span>
        </h2>
        <p className={styles.subP}>
          Science-backed certifications designed by Shraddha Gadit — choose your
          path and train with purpose.
        </p>
      </header>

      {/* DIAMOND RULE */}
      <div className={styles.rule} aria-hidden>
        <span className={styles.ruleL} />
        <span className={styles.ruleDiamond} />
        <span className={styles.ruleR} />
      </div>

      {/* TABS — real filtering: only the selected category's program(s) render below */}
      <nav className={styles.tabsBorder} aria-label="Program categories">
        <div className={styles.tabs} role="tablist">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              role="tab"
              aria-selected={activeCategory === cat.slug}
              aria-controls="programs-grid"
              className={`${styles.tab} ${activeCategory === cat.slug ? styles.tabOn : ""}`}
              onClick={() => setActiveCategory(cat.slug)}
            >
              <span className={styles.tabDot} aria-hidden />
              {cat.label}
              {activeCategory === cat.slug && <span className={styles.tabUl} aria-hidden />}
            </button>
          ))}
        </div>
      </nav>

      {/* META — reflects the current filter */}
      <div className={styles.metaRow}>
        {activeCategory === "all" ? (
          <>
            <span className={styles.progCount}>
              <span className={styles.liveDot} aria-hidden />
              {liveCount} Enrolling Now
            </span>
            <span className={styles.catLbl}>{soonCount} Launching Soon</span>
          </>
        ) : activeCategory === LIVE_SLUG ? (
          <span className={styles.progCount}>
            <span className={styles.liveDot} aria-hidden />
            {activeLabel} · Enrolling Now
          </span>
        ) : (
          <span className={styles.catLbl}>{activeLabel} · Launching Soon</span>
        )}
      </div>

      {/* SPOTLIGHT — only renders when "All" or the live program's category is selected */}
      {showSpotlight && liveProgram && (() => {
        const p = liveProgram;
        const imgSrc = IMAGES[p.slug] ?? "/images/programs-bg.jpg";
        const tags = TAGS[p.slug] ?? [];
        const vars = {
          "--acc-raw":  p.color,
          "--acc-30":   hexToRgba(p.color, 0.30),
          "--acc-40":   hexToRgba(p.color, 0.38),
          "--acc-08":   hexToRgba(p.color, 0.08),
          "--acc-glow": hexToRgba(p.color, 0.20),
          "--acc-tint": hexToRgba(p.color, 0.09),
        } as React.CSSProperties;

        return (
          <div className={styles.spotlightWrap}>
            <article
              ref={(el) => registerCard(p.slug, el)}
              className={styles.spotlight}
              style={vars}
            >
              <div className={styles.spotImgWrap}>
                <Image
                  src={imgSrc}
                  alt={p.title}
                  fill
                  sizes="(max-width: 900px) 100vw, 560px"
                  style={{ objectFit: "cover" }}
                  className={styles.spotImg}
                  priority
                />
                <div className={styles.spotFade} aria-hidden />
                <span className={styles.spotBadge}>
                  <span className={styles.spotBadgeDot} aria-hidden />
                  Enrolling Now
                </span>
              </div>

              <div className={styles.spotBody}>
                <div className={styles.bMeta}>
                  <span className={styles.bAcc}>{p.format[0]}</span>
                  <span className={styles.bDot}>·</span>
                  <span>{p.duration}</span>
                </div>

                <h3 className={styles.spotTitle}>{p.title}</h3>
                <p className={styles.spotDesc}>{p.shortDesc}</p>

                {tags.length > 0 && (
                  <div className={styles.bTags} aria-label="Topics covered">
                    {tags.map((t) => (
                      <span key={t} className={styles.bTag}>{t}</span>
                    ))}
                  </div>
                )}

                <Link href={`/programs/${p.slug}`} className={styles.spotCta}>
                  <span className={styles.ctaFill} aria-hidden />
                  <span className={styles.ctaT}>View Program</span>
                  <span className={styles.ctaArr} aria-hidden>→</span>
                </Link>
              </div>
            </article>
          </div>
        );
      })()}

      {/* QUEUE DIVIDER + GRID — only when there's something filtered in to show */}
      {filteredQueue.length > 0 && (
        <>
          <div className={styles.soonDivider}>
            <span className={styles.soonLine} aria-hidden />
            <span className={styles.soonLabel}>{dividerLabel}</span>
            <span className={styles.soonLine} aria-hidden />
          </div>

          <div
            id="programs-grid"
            role="tabpanel"
            aria-label="Upcoming programs"
            className={`${styles.grid} ${filteredQueue.length === 1 ? styles.gridSingle : ""}`}
          >
            {filteredQueue.map((p, idx) => {
              const imgSrc = IMAGES[p.slug] ?? "/images/programs-bg.jpg";
              const tags   = TAGS[p.slug] ?? [];
              const num    = String(idx + 2).padStart(2, "0");

              const vars = {
                "--acc-raw":  p.color,
                "--acc-30":   hexToRgba(p.color, 0.30),
                "--acc-40":   hexToRgba(p.color, 0.38),
                "--acc-08":   hexToRgba(p.color, 0.08),
                "--acc-glow": hexToRgba(p.color, 0.20),
                "--acc-tint": hexToRgba(p.color, 0.09),
              } as React.CSSProperties;

              return (
                <article
                  key={p.slug}
                  ref={(el) => registerCard(p.slug, el)}
                  className={styles.card}
                  style={vars}
                >

                  <div className={styles.cardHead}>
                    <Image
                      src={imgSrc}
                      alt={p.title}
                      fill
                      sizes="(max-width: 600px) 90vw, 340px"
                      style={{ objectFit: "cover" }}
                      className={styles.cardImg}
                    />

                    <div className={styles.chOrb}  aria-hidden />
                    <div className={styles.chOrb2} aria-hidden />
                    <div className={styles.chGrid} aria-hidden />
                    <div className={styles.chStripes} aria-hidden />
                    <div className={styles.chNum} aria-hidden>{num}</div>

                    <div
                      className={styles.chFade}
                      style={{
                        background: `linear-gradient(180deg,
                          transparent 0%,
                          transparent 52%,
                          rgba(4,4,14,0.55) 78%,
                          rgba(4,4,14,0.93) 100%
                        )`,
                      }}
                      aria-hidden
                    />

                    <span className={styles.chBadge}>Coming Soon</span>
                    <div className={styles.chStripe} aria-hidden />
                  </div>

                  <div className={`${styles.brkt} ${styles.brktTL}`} aria-hidden />
                  <div className={`${styles.brkt} ${styles.brktBR}`} aria-hidden />

                  <div className={styles.body}>
                    <div className={styles.bMeta}>
                      <span className={styles.bAcc}>{p.format[0]}</span>
                      <span className={styles.bDot}>·</span>
                      <span>{p.duration}</span>
                    </div>

                    <h3 className={styles.bTitle}>{p.title}</h3>
                    <p className={styles.bDesc}>{p.shortDesc}</p>

                    {tags.length > 0 && (
                      <div className={styles.bTags} aria-label="Topics covered">
                        {tags.map((t) => (
                          <span key={t} className={styles.bTag}>{t}</span>
                        ))}
                      </div>
                    )}

                    <span
                      className={styles.bCta}
                      aria-disabled="true"
                      style={{ opacity: 0.5, cursor: "not-allowed", pointerEvents: "none" }}
                    >
                      <span className={styles.ctaT}>Coming Soon</span>
                    </span>
                  </div>

                  <div className={styles.botGlow} aria-hidden />
                </article>
              );
            })}
          </div>
        </>
      )}

    </section>
  );
}