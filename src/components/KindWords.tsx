"use client";

import { useEffect, useRef, useState } from "react";
import { kindWordsSub, kindWordsTitle, testimonials } from "@/data/content";

const PORTRAITS = [
  "/img/nce3eVsHKDspqTIw5AzzkVcxIQ.png",
  "/img/suOOrzzBqNLfbkUxTOdwkxerAw.png",
  "/img/oNQ7Z9z0xzahVKX4vuei8TtCRM.png",
  "/img/VhQEaclSqZH9fZ6CeTpWE0xPZs.png",
  "/img/rhZkUQTK5NDeuR4IhAHJF5XODU.png",
];

// Per-slot transforms copied from the source (slot 0 = top of the deck).
const SLOTS = [
  { t: "translate(0px, 0px) rotate(-1.6deg)", z: 5 },
  { t: "translate(26px, 14px) rotate(5.9deg) scale(0.965)", z: 4 },
  { t: "translate(-24px, 26px) rotate(-6.5deg) scale(0.93)", z: 3 },
  { t: "translate(40px, 36px) rotate(9.8deg) scale(0.895)", z: 2 },
  { t: "translate(-36px, 44px) rotate(-10.2deg) scale(0.86)", z: 1 },
];

const SHADOW_TOP = "0 30px 60px -20px rgba(17,17,17,0.35), 0 8px 18px -6px rgba(17,17,17,0.18)";
const SHADOW_LOW = "0 14px 30px -14px rgba(17,17,17,0.25)";
const DECK_W = 660;
const DECK_H = 450;

const pad = (n: number) => String(n).padStart(2, "0");

function Arrow({ flip }: { flip?: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true" style={flip ? { transform: "scaleX(-1)" } : undefined}>
      <path d="M3 10h13M11 4.5 16.5 10 11 15.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function KindWords() {
  const n = testimonials.length;
  const [current, setCurrent] = useState(0);
  const [scale, setScale] = useState(1);
  const wrapRef = useRef<HTMLDivElement>(null);
  const dragX = useRef<number | null>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => setScale(Math.min(1, el.clientWidth / (DECK_W + 90)));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const next = () => setCurrent((c) => (c + 1) % n);
  const prev = () => setCurrent((c) => (c - 1 + n) % n);

  return (
    <section
      data-clone="testimonials-section"
      id="testimonials"
      className="relative z-[1] flex w-full flex-col items-center px-5 pb-[150px] pt-[110px] xl:px-8 xl:py-[120px]"
      style={{ backgroundColor: "rgb(230, 227, 220)" }}
    >
      <div className="relative z-[1] flex w-full max-w-[1280px] flex-col items-center gap-12 xl:flex-row xl:items-center xl:justify-start xl:gap-16">
        <div className="flex w-full max-w-[620px] flex-col items-center gap-[22px] text-center xl:w-px xl:max-w-[420px] xl:flex-[1_0_0] xl:items-start xl:text-left">
          <h2 className="m-0 w-full font-display text-[40px] font-semibold leading-none tracking-[-0.045em] text-ink md:text-[56px] xl:text-[72px]">
            {kindWordsTitle}
          </h2>
          <p className="m-0 w-full font-text text-[17px] font-normal leading-[1.45] tracking-[-0.01em] text-muted md:text-[18px] xl:text-[20px]">
            {kindWordsSub}
          </p>
        </div>

        <div className="h-[560px] w-full xl:w-px xl:flex-[1_0_0]">
          <div className="flex h-full w-full flex-col items-center">
            <div ref={wrapRef} className="relative w-full flex-none" style={{ height: DECK_H * scale }}>
              <div
                aria-live="polite"
                className="absolute left-1/2 top-0"
                style={{ width: DECK_W, height: DECK_H, marginLeft: -DECK_W / 2, transform: `scale(${scale})`, transformOrigin: "50% 0" }}
              >
                {testimonials.map((t, i) => {
                  const slot = (i - current + n) % n;
                  const s = SLOTS[slot];
                  const white = t.bg === "rgb(45, 70, 240)";
                  const top = slot === 0;
                  return (
                    <figure
                      key={t.name}
                      data-clone={i === 0 ? "quote-card-1" : undefined}
                      aria-hidden={!top}
                      onPointerDown={(e) => {
                        if (top) dragX.current = e.clientX;
                      }}
                      onPointerUp={(e) => {
                        if (top && dragX.current !== null) {
                          const dx = e.clientX - dragX.current;
                          if (dx < -60) next();
                          else if (dx > 60) prev();
                        }
                        dragX.current = null;
                      }}
                      className="absolute left-1/2 top-0 m-0 flex select-none flex-row overflow-hidden"
                      style={{
                        width: DECK_W,
                        height: 380,
                        marginLeft: -DECK_W / 2,
                        padding: 14,
                        gap: 26,
                        transform: s.t,
                        transformOrigin: "50% 80%",
                        transition: "transform 0.7s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.5s ease",
                        zIndex: s.z,
                        borderRadius: 26,
                        backgroundColor: t.bg,
                        color: white ? "rgb(255, 255, 255)" : "rgb(17, 17, 17)",
                        boxShadow: top ? SHADOW_TOP : SHADOW_LOW,
                        boxSizing: "border-box",
                        cursor: top ? "grab" : "default",
                        touchAction: top ? "pan-y" : "auto",
                        pointerEvents: top ? "auto" : "none",
                      }}
                    >
                      <div className="h-full overflow-hidden" style={{ flex: "0 0 38%", borderRadius: 16, background: "rgba(0,0,0,0.08)" }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={PORTRAITS[i]} alt={t.name} draggable={false} className="block h-full w-full" style={{ objectFit: "cover", objectPosition: "50% 22%" }} />
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col justify-between" style={{ padding: "18px 18px 14px 0" }}>
                        <blockquote className="m-0 font-display font-semibold" style={{ letterSpacing: "-0.02em", fontSize: 30, lineHeight: 1.12, textWrap: "pretty" }}>
                          <span aria-hidden="true" className="block" style={{ fontSize: 66, lineHeight: "46.2px", height: 31.5, opacity: 0.9 }}>
                            “
                          </span>
                          {t.quote}
                        </blockquote>
                        <figcaption className="flex flex-col font-text font-normal" style={{ gap: 2, marginTop: 14 }}>
                          <span data-clone="quote-author" style={{ fontSize: 16, fontWeight: 600 }}>
                            {t.name}
                          </span>
                          <span data-clone="quote-role" style={{ fontSize: 14, opacity: 0.72 }}>
                            {t.role}
                          </span>
                        </figcaption>
                      </div>
                    </figure>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center font-text font-normal text-ink" style={{ gap: 22, marginTop: 26 }}>
              <button
                type="button"
                data-clone="quote-prev"
                aria-label="Previous testimonial"
                onClick={prev}
                className="flex h-[54px] w-[54px] cursor-pointer items-center justify-center bg-transparent p-0 text-ink"
                style={{ border: "1.33px solid rgba(17, 17, 17, 0.18)", borderRadius: 999 }}
              >
                <Arrow flip />
              </button>
              <span className="min-w-16 text-center text-[15px] tabular-nums">
                {pad(current + 1)} / {pad(n)}
              </span>
              <button
                type="button"
                data-clone="quote-next"
                aria-label="Next testimonial"
                onClick={next}
                className="flex h-[54px] w-[54px] cursor-pointer items-center justify-center border-0 p-0 text-ink"
                style={{ backgroundColor: "rgb(255, 77, 26)", borderRadius: 999 }}
              >
                <Arrow />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
