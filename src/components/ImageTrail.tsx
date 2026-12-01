"use client";

import { useEffect, useRef } from "react";

const IMAGES = [
  "5VVrqDkW4j5PMCft8XoMCvODQ.png",
  "6Kg7G3ZJ3cXNExksCofjVkxdHGA.png",
  "7Yf0FN5qhzMtqxLwebSnlYSgXQ.jpg",
  "Gt6wEuWG3qctCGlFwxkW198YByc.png",
  "KYJClHtNHcfRBwILWf2PkXSWNUU.png",
  "MnbHyQw4vsUG4yZNFuACH3DQ.png",
  "Nip0aZ0TFTNzMyYDmOhFJoiac.png",
  "REgmPdixTrfudDdGcG4tPhP9U.png",
  "RLcv3sgMDdwdLP38xfgFHhlZOJU.png",
  "a0mq5Bg2RvezpMSXhSxucu7YY.png",
  "dvMnYhLPoNW1ErCUhdfXimCYvWc.png",
  "lJNp6f1RlchvrIRNqL7doVf0yE.png",
  "s2oIuwzzwkoGyWQIiXbIm7UocY.png",
  "tlmcrnhQbRWTF5DB4rDExIJP3RE.png",
  "unTxWCyyi1YnyzW9BMeZnF31NPw.png",
];

const MAX_ACTIVE = 10;
const MIN_DIST = 70;
const LIFETIME = 900;
const W = 110;
const H = 138;

export default function ImageTrail() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let last: { x: number; y: number } | null = null;
    let idx = 0;
    let active = 0;
    const timers = new Set<number>();

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = box.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
        last = null;
        return;
      }
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      if (last && Math.hypot(x - last.x, y - last.y) < MIN_DIST) return;
      last = { x, y };
      if (active >= MAX_ACTIVE) return;
      const img = document.createElement("img");
      img.src = "/img/" + IMAGES[idx++ % IMAGES.length];
      img.alt = "";
      img.draggable = false;
      const rot = (Math.random() - 0.5) * 16;
      Object.assign(img.style, {
        position: "absolute",
        left: x - W / 2 + "px",
        top: y - H / 2 + "px",
        width: W + "px",
        height: H + "px",
        objectFit: "cover",
        borderRadius: "14px",
        pointerEvents: "none",
        opacity: "0",
        transform: `scale(0.7) rotate(${rot}deg)`,
        transition: `opacity ${LIFETIME * 0.5}ms ease, transform ${LIFETIME}ms cubic-bezier(0.22, 1, 0.36, 1)`,
      });
      box.appendChild(img);
      active++;
      requestAnimationFrame(() => {
        img.style.opacity = "0.9";
        img.style.transform = `scale(1) rotate(${rot}deg)`;
      });
      const t1 = window.setTimeout(() => {
        img.style.opacity = "0";
      }, LIFETIME * 0.5);
      const t2 = window.setTimeout(() => {
        img.remove();
        active--;
        timers.delete(t1);
        timers.delete(t2);
      }, LIFETIME * 1.1);
      timers.add(t1);
      timers.add(t2);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      timers.forEach((t) => clearTimeout(t));
      box.replaceChildren();
    };
  }, []);

  return (
    <div
      ref={ref}
      data-clone="image-trail"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      style={{ isolation: "isolate" }}
    />
  );
}
