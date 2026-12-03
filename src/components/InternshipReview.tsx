"use client";

import { useEffect, useRef, useState } from "react";
import sections from "@/data/review-sections.json";
import appendix from "@/data/appendix-numbers.json";
import TeamRecognition from "./TeamRecognition";
import "./internship-review.css";
import "./review-reference-updates.css";

function ReferenceSection({ section }: { section: (typeof sections)[number] }) {
  return (
    <section id={section.id} aria-label={section.title} className={`reference-section reference-${section.id}`}>
      <div className="reference-frame" dangerouslySetInnerHTML={{ __html: section.html }} />
    </section>
  );
}

/** Trusted, static artboard markup from the supplied local design export. */
export default function InternshipReview() {
  const review = useRef<HTMLDivElement>(null);
  const videoDialog = useRef<HTMLDialogElement>(null);
  const videoTrigger = useRef<HTMLElement | null>(null);
  const [videoOpen, setVideoOpen] = useState(false);

  const closeVideo = () => {
    setVideoOpen(false);
    videoDialog.current?.close();
  };

  useEffect(() => {
    if (!videoOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [videoOpen]);

  useEffect(() => {
    const element = review.current;
    if (!element) return;
    const phoneArt = element.querySelector<HTMLElement>(".overview-phone");
    let previousWidth = 0;
    const observer = new ResizeObserver((entries) => {
      for (const { target, contentRect } of entries) {
        if (target === phoneArt) {
          phoneArt.style.setProperty("--phone-scale", String(contentRect.width / 1472));
        } else if (contentRect.width !== previousWidth) {
          previousWidth = contentRect.width;
          element.style.setProperty("--slide-scale", String(contentRect.width / 1600));
        }
      }
    });
    observer.observe(element);
    if (phoneArt) observer.observe(phoneArt);

    const studio = element.querySelector(".next-studio");
    const dashboardConnectors = element.querySelector(".dashboard-connectors");
    const phone = element.querySelector<HTMLVideoElement>(".overview-phone-video");
    if (phone) phone.muted = true;
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let studioVisible = false;
    let dashboardVisible = false;
    let phoneVisible = false;
    let disposed = false;
    const syncMedia = () => {
      const canAnimate = !document.hidden && !motionPreference.matches;
      studio?.classList.toggle("in-view", studioVisible && canAnimate);
      dashboardConnectors?.classList.toggle("in-view", dashboardVisible && canAnimate);
      if (!phone) return;
      if (phoneVisible && canAnimate) {
        void phone.play().then(() => {
          if (disposed || !phoneVisible || document.hidden || motionPreference.matches) phone.pause();
          else phone.setAttribute("data-has-frame", "");
        }).catch(() => {});
      } else phone.pause();
    };
    // Observe the fixed wrapper so movement inside it cannot toggle visibility.
    const mediaObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.target === studio) studioVisible = entry.isIntersecting;
        else if (entry.target === dashboardConnectors) dashboardVisible = entry.isIntersecting;
        else phoneVisible = entry.isIntersecting;
      });
      syncMedia();
    });
    if (studio) mediaObserver.observe(studio);
    if (dashboardConnectors) mediaObserver.observe(dashboardConnectors);
    if (phoneArt) mediaObserver.observe(phoneArt);
    document.addEventListener("visibilitychange", syncMedia);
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
      syncMedia();
    };
    syncMotionPreference();
    motionPreference.addEventListener("change", syncMotionPreference);

    return () => {
      observer.disconnect();
      disposed = true;
      mediaObserver.disconnect();
      phone?.pause();
      document.removeEventListener("visibilitychange", syncMedia);
      revealObserver.disconnect();
      motionPreference.removeEventListener("change", syncMotionPreference);
    };
  }, []);

  return (
    <div ref={review} className="internship-review" onClick={(event) => {
      if (!(event.target instanceof Element)) return;
      const trigger = event.target.closest<HTMLElement>("[data-open-walkthrough]");
      if (!trigger) return;
      event.preventDefault();
      videoTrigger.current = trigger;
      setVideoOpen(true);
      videoDialog.current?.showModal();
    }}>
      <dialog ref={videoDialog} className="walkthrough-dialog" aria-labelledby="walkthrough-title"
        onCancel={(event) => { event.preventDefault(); closeVideo(); }}
        onClose={() => { setVideoOpen(false); videoTrigger.current?.focus(); }}
        onClick={(event) => { if (event.target === event.currentTarget) closeVideo(); }}>
        <div className="walkthrough-panel">
          <header className="walkthrough-header">
            <h2 id="walkthrough-title">See how it works</h2>
            <button type="button" onClick={closeVideo} className="walkthrough-close" aria-label="Close video">×</button>
          </header>
          {videoOpen && <iframe className="walkthrough-player"
            src="https://www.youtube-nocookie.com/embed/N0cc5522ryc?autoplay=1&rel=0&playsinline=1"
            title="Product performance tracker walkthrough"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />}
        </div>
      </dialog>
      {sections.map((section) => <ReferenceSection key={section.id} section={section} />)}
      <TeamRecognition />
      <ReferenceSection section={appendix} />
    </div>
  );
}
