"use client";

import { useEffect, useRef } from "react";
import section from "@/data/team-recognition.json";
import "./team-recognition.css";

/** Original recognition section and assets from the supplied portfolio. */
export default function TeamRecognition() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const recognition = element.querySelector(".team-recognition");
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const nearby = new Set<Element>();
    const decoded = new WeakSet<Element>();
    let disposed = false;

    const syncFloating = () => {
      element.querySelectorAll(".loreal-float").forEach((item) => {
        item.toggleAttribute("data-floating", nearby.has(item) && decoded.has(item)
          && !document.hidden && !motionPreference.matches);
      });
    };
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(async (entry) => {
        if (!entry.isIntersecting) return;
        revealObserver.unobserve(entry.target);
        const image = entry.target.querySelector("img");
        // Decode before revealing or moving a lazily loaded photo.
        if (image) await image.decode().catch(() => {});
        if (disposed) return;
        decoded.add(entry.target);
        entry.target.setAttribute("data-revealed", "");
        syncFloating();
      });
    }, { rootMargin: "180px 0px" });
    const floatObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) nearby.add(entry.target);
        else nearby.delete(entry.target);
      });
      syncFloating();
    }, { rootMargin: "180px 0px" });
    element.querySelectorAll("[data-loreal-reveal]").forEach((item) => revealObserver.observe(item));
    element.querySelectorAll(".loreal-float").forEach((item) => floatObserver.observe(item));
    recognition?.setAttribute("data-reveal-ready", "");
    document.addEventListener("visibilitychange", syncFloating);
    motionPreference.addEventListener("change", syncFloating);

    return () => {
      disposed = true;
      revealObserver.disconnect();
      floatObserver.disconnect();
      document.removeEventListener("visibilitychange", syncFloating);
      motionPreference.removeEventListener("change", syncFloating);
    };
  }, []);

  return (
    <div ref={root}>
      <div className="recognition-transition" aria-hidden="true" />
      <div dangerouslySetInnerHTML={{ __html: section }} />
    </div>
  );
}
