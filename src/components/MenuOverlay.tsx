"use client";
import { navLinks, email } from "@/data/content";

export default function MenuOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <div
      aria-hidden={!open}
      className={`fixed inset-3 z-50 flex flex-col justify-between rounded-[28px] bg-accent p-5 transition-[opacity,transform] duration-300 ${
        open ? "pointer-events-auto translate-y-0 opacity-100" : "pointer-events-none -translate-y-2 opacity-0"
      }`}
    >
      <div className="flex items-start justify-between">
        <span className="font-display text-[24px] font-bold leading-[24px] tracking-[-0.96px]">kringle<sup className="align-super text-[10px]">®</sup></span>
        <button aria-label="Close menu" onClick={onClose} className="flex h-[46px] w-[46px] items-center justify-center rounded-full bg-ink text-white">✕</button>
      </div>
      <ul className="font-display text-[56px] font-semibold leading-[56px] tracking-[-2.52px] text-ink">
        {navLinks.map((l) => (
          <li key={l.label}>
            <a href={l.href} onClick={onClose} className="underline decoration-2 underline-offset-4">{l.label}</a>
          </li>
        ))}
      </ul>
      <a href={`mailto:${email}`} className="w-fit font-text text-[14px] font-medium underline">{email}</a>
    </div>
  );
}
