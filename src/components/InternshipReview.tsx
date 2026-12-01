"use client";

import { useEffect, useRef } from "react";
import sections from "@/data/review-sections.json";
import "./internship-review.css";

/** Trusted, static artboard markup from the supplied local design export. */
export default function InternshipReview() {
  const review = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = review.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      element.style.setProperty("--slide-scale", String(entry.contentRect.width / 1600));
    });
    observer.observe(element);

    const studio = element.querySelector(".next-studio");
    const studioObserver = new IntersectionObserver(([entry]) => {
      entry.target.classList.toggle("in-view", entry.isIntersecting);
    });
    if (studio) studioObserver.observe(studio);

    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12 });

    element.querySelectorAll<HTMLElement>(".reference-artboard").forEach((artboard) => {
      const cards = [...artboard.querySelectorAll<HTMLElement>('div[style*="border-radius"]')]
        .filter((card) => !card.matches('[aria-hidden="true"], [role="img"]') && !card.closest('[role="img"]'));
      cards.forEach((card) => {
        // Animate each outer card once; leave its internal content together.
        if (card.parentElement?.closest(".review-card")) return;
        card.classList.add("review-card", "review-reveal");
        if (getComputedStyle(card).position === "static") card.classList.add("review-card-static");
      });
      artboard.querySelectorAll<HTMLElement>("h2, .review-card").forEach((item, index) => {
        item.classList.add("review-reveal");
        item.style.setProperty("--reveal-delay", `${Math.min(index % 4, 3) * 65}ms`);
        revealObserver.observe(item);
      });
      const diagram = artboard.querySelector<SVGElement>('svg[width="1456"]');
      if (diagram) {
        diagram.classList.add("review-diagram");
        revealObserver.observe(diagram);
      }
    });

    const syncMotionPreference = () => {
      element.classList.toggle("review-motion", !motionPreference.matches);
    };
    syncMotionPreference();
    motionPreference.addEventListener("change", syncMotionPreference);

    return () => {
      observer.disconnect();
      studioObserver.disconnect();
      revealObserver.disconnect();
      motionPreference.removeEventListener("change", syncMotionPreference);
    };
  }, []);

  return (
    <div ref={review} className="internship-review">
      {sections.map((section) => (
        <section key={section.id} id={section.id} aria-label={section.title} className={`reference-section reference-${section.id}`}>
          <div className="reference-frame" dangerouslySetInnerHTML={{ __html: section.html }} />
        </section>
      ))}
    </div>
  );
}
