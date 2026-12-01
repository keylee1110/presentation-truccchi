"use client";

import { useState } from "react";
import { services } from "@/data/content";

const images = [
  "/img/Nip0aZ0TFTNzMyYDmOhFJoiac.png",
  "/img/5VVrqDkW4j5PMCft8XoMCvODQ.png",
  "/img/REgmPdixTrfudDdGcG4tPhP9U.png",
  "/img/KYJClHtNHcfRBwILWf2PkXSWNUU.png",
];
const colors = ["#111111", "#2140e8", "#ff4d1a", "#0f6b4c"];

export default function ServiceAccordion() {
  const [active, setActive] = useState(0);
  return (
    <div className="hidden h-[560px] w-full max-w-[1360px] flex-none items-center gap-3 xl:flex">
      {services.map((s, i) => {
        const open = i === active;
        return (
          <div
            key={s.index}
            role="button"
            tabIndex={0}
            aria-expanded={open}
            onMouseEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
            onClick={() => setActive(i)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setActive(i);
              }
            }}
            className="relative flex h-full cursor-pointer flex-col items-start justify-between overflow-hidden rounded-[28px] p-6"
            style={{
              flex: open ? "1 1 0px" : "0 0 180px",
              minWidth: 0,
              transition: "flex 0.5s cubic-bezier(0.22,1,0.36,1)",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={images[i]} alt="" className="absolute left-0 top-0 block h-full w-full object-cover" />
            <div
              className="absolute inset-0 transition-opacity duration-500"
              style={{ backgroundColor: colors[i], opacity: open ? 0 : 1 }}
            />
            <div
              className="absolute inset-0 transition-opacity duration-500"
              style={{
                background: "linear-gradient(180deg, rgba(0,0,0,0) 35%, rgba(0,0,0,0.72) 100%)",
                opacity: open ? 1 : 0,
              }}
            />
            <div className="relative z-[1] flex w-full items-center justify-between">
              <h4 className="m-0 whitespace-pre font-display text-[24px] font-semibold leading-[1.15] tracking-[-0.02em] text-white">
                {s.index}
              </h4>
              <div
                className="relative flex h-10 w-10 flex-none items-center justify-center rounded-full border border-[rgba(255,255,255,0.5)] transition-transform duration-500"
                style={{ transform: open ? "rotate(45deg)" : "none" }}
              >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round">
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </div>
            </div>
            <div className="relative z-[1] flex w-full flex-col items-start gap-4">
              <h3
                className="m-0 w-full whitespace-pre-wrap font-display font-semibold text-white"
                style={
                  open
                    ? { fontSize: 44, lineHeight: "1.05em", letterSpacing: "-0.035em" }
                    : { fontSize: 24, lineHeight: "1.15em", letterSpacing: "-0.02em" }
                }
              >
                {s.title}
              </h3>
              {open && (
                <>
                  <p className="m-0 w-[420px] max-w-full font-text text-[16px] font-normal leading-6 text-[rgba(255,255,255,0.85)] [text-wrap:pretty]">
                    {s.desc}
                  </p>
                  <div className="flex w-full flex-wrap items-start gap-[6px]">
                    {s.tags.map((t) => (
                      <span
                        key={t}
                        className="inline-flex w-min whitespace-nowrap rounded-full border border-[rgba(255,255,255,0.28)] px-3 py-[7px] font-text text-[13px] font-medium leading-[1.3] text-white"
                        style={{ backgroundColor: "rgba(255,255,255,0.16)", WebkitBackdropFilter: "blur(10px)", backdropFilter: "blur(10px)" }}
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
