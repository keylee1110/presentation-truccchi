"use client";

import { useEffect, useRef } from "react";
import { introText, statementWords } from "@/data/content";

type Token = { type: "word"; text: string } | { type: "pill"; src: string };

// Pill placement follows home.body.html: after "We", after "brands", after "stop".
const PILLS: Record<number, string> = {
  0: "/img/6Kg7G3ZJ3cXNExksCofjVkxdHGA.png",
  4: "/img/7Yf0FN5qhzMtqxLwebSnlYSgXQ.jpg",
  8: "/img/Gt6wEuWG3qctCGlFwxkW198YByc.png",
};

const tokens: Token[] = [];
statementWords.forEach((text, i) => {
  tokens.push({ type: "word", text });
  if (PILLS[i]) tokens.push({ type: "pill", src: PILLS[i] });
});

const pillClass =
  "relative inline-block h-10 w-[82px] flex-none overflow-hidden rounded-full md:h-[58px] md:w-[118px] xl:h-[72px] xl:w-[150px]";

export default function Manifesto() {
  const stmtRef = useRef<HTMLHeadingElement>(null);
  const introRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stmt = stmtRef.current;
    const intro = introRef.current;
    if (!stmt || !intro) return;
    const items = Array.from(stmt.querySelectorAll<HTMLElement>("[data-reveal]"));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const apply = (el: HTMLElement, p: number, pill: boolean) => {
      if (pill) {
        el.style.opacity = String(p);
        el.style.transform = `scale(${0.4 + 0.6 * p}) rotate(${-12 * (1 - p)}deg)`;
      } else {
        el.style.opacity = String(0.001 + 0.999 * p);
        el.style.filter = p >= 1 ? "none" : `blur(${8 * (1 - p)}px)`;
        el.style.transform = `translateY(${40 * (1 - p)}px)`;
      }
    };

    const update = () => {
      const vh = window.innerHeight;
      const r = stmt.getBoundingClientRect();
      const span = Math.max(r.height + vh * 0.1, 1);
      const prog = reduce ? 1.5 : Math.min(Math.max((vh * 0.92 - r.top) / span, 0), 1.5);
      const n = items.length;
      items.forEach((el, i) => {
        const a = (i / n) * 0.8;
        const p = Math.min(Math.max((prog - a) / 0.25, 0), 1);
        apply(el, p, el.dataset.reveal === "pill");
      });
      const ip = reduce ? 1 : Math.min(Math.max((vh * 0.95 - intro.getBoundingClientRect().top) / (vh * 0.2), 0), 1);
      intro.style.opacity = String(ip);
      intro.style.transform = `translateY(${24 * (1 - ip)}px)`;
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <section
      id="studio"
      data-framer-name="Manifesto"
      className="relative z-[1] flex w-full flex-col items-center gap-[44px] bg-[var(--bg)] px-5 pb-[100px] pt-[110px] md:gap-14 md:px-8 md:pb-[120px] md:pt-[140px] xl:gap-[72px] xl:pb-[160px] xl:pt-[180px]"
      style={{ overflow: "clip" }}
    >
      <h2
        ref={stmtRef}
        data-clone="statement"
        className="m-0 flex w-full max-w-[1180px] flex-wrap content-center items-center justify-center gap-x-[10px] gap-y-2 font-display text-[40px] font-semibold leading-none tracking-[-0.045em] text-[var(--ink)] md:gap-x-[18px] md:gap-y-[10px] md:text-[56px] xl:text-[72px]"
      >
        {tokens.map((t, i) =>
          t.type === "word" ? (
            <span key={i} data-reveal="word" className="inline-block whitespace-nowrap" style={{ willChange: "transform, filter, opacity" }}>
              {t.text}
            </span>
          ) : (
            <span key={i} data-reveal="pill" aria-hidden="true" className={pillClass} style={{ willChange: "transform" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={t.src} alt="" className="absolute inset-0 block h-full w-full rounded-[inherit] object-cover" />
            </span>
          )
        )}
      </h2>

      <div
        ref={introRef}
        className="flex w-full max-w-[1180px] flex-col items-start gap-7 md:flex-row md:items-end md:justify-between"
        style={{ willChange: "transform" }}
      >
        <p
          data-clone="intro-text"
          className="m-0 w-full font-text text-[17px] leading-[1.45] tracking-[-0.01em] text-[var(--muted)] md:w-[420px] md:text-[18px] xl:w-[520px] xl:text-[20px]"
          style={{ textWrap: "pretty" }}
        >
          {introText}
        </p>
        <a href="#" className="flex w-min cursor-pointer items-center gap-3 whitespace-nowrap text-[var(--ink)] no-underline">
          <h4
            data-clone="studio-link-title"
            className="m-0 font-display text-[24px] font-semibold leading-[1.15] tracking-[-0.02em]"
          >
            Meet the studio
          </h4>
          <span className="flex h-12 w-12 flex-none items-center justify-center rounded-full bg-[var(--ink)] text-[var(--bg)]">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M7 17L17 7M8 7h9v9" />
            </svg>
          </span>
        </a>
      </div>
    </section>
  );
}
