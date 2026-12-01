"use client";
import { useEffect, useState } from "react";
import MenuOverlay from "./MenuOverlay";

export default function Nav() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <header className="fixed left-0 right-0 top-4 z-40 flex justify-center px-4 md:px-4">
        <nav
          data-clone="nav-bar"
          className="flex h-[66px] w-full max-w-[1360px] items-center justify-between rounded-full py-[10px] pl-[22px] pr-[10px] backdrop-blur-[18px]"
          style={{ backgroundColor: "rgba(239, 237, 232, 0.72)", borderRadius: 999, backdropFilter: "blur(18px)" }}
        >
          <a href="#top" data-clone="nav-logo" className="font-display text-[24px] font-bold leading-[24px] tracking-[-0.96px] text-ink">
            kringle<sup className="align-super text-[10px]">®</sup>
          </a>
          <div className="flex items-center gap-2">
            <a href="#" data-clone="cta-button" className="flex h-[46px] items-center rounded-full bg-ink pl-[18px] pr-[8px]">
              <span data-clone="cta-label" className="font-text text-[14px] font-medium leading-[18.2px] text-white">Start a project</span>
              <span className="ml-3 flex h-[30px] w-[30px] items-center justify-center rounded-full bg-accent text-[12px] text-white">↗</span>
            </a>
            <button
              data-clone="menu-button"
              aria-label="Open menu"
              onClick={() => setOpen(true)}
              className="flex h-[46px] w-[46px] flex-col items-center justify-center gap-[5px] rounded-full bg-accent"
            >
              <span className="h-[1.5px] w-[16px] bg-ink" />
              <span className="h-[1.5px] w-[16px] bg-ink" />
              <span className="h-[1.5px] w-[16px] bg-ink" />
            </button>
          </div>
        </nav>
      </header>
      <MenuOverlay open={open} onClose={() => setOpen(false)} />
    </>
  );
}
