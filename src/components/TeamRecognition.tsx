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
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.setAttribute("data-revealed", "");
        revealObserver.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    const floatObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        entry.target.toggleAttribute("data-floating", entry.isIntersecting);
      });
    });
    element.querySelectorAll("[data-loreal-reveal]").forEach((item) => revealObserver.observe(item));
    element.querySelectorAll(".loreal-float").forEach((item) => floatObserver.observe(item));
    recognition?.setAttribute("data-reveal-ready", "");

    return () => {
      revealObserver.disconnect();
      floatObserver.disconnect();
    };
  }, []);

  return (
    <div ref={root}>
      <div className="recognition-transition" aria-hidden="true" />
      <div dangerouslySetInnerHTML={{ __html: section }} />
    </div>
  );
}
