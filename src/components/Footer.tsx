import { email, footerNav, socials } from "@/data/content";
import ImageTrail from "./ImageTrail";
import LoopText from "./LoopText";

const navHrefs: Record<string, string> = {
  Work: "#work",
  Services: "#services",
  About: "#",
  Contact: "#",
};

export default function Footer() {
  return (
    <>
      {/* Footer reveal space */}
      <div
        aria-hidden="true"
        data-clone="footer-reveal-space"
        className="pointer-events-none relative order-[1002] h-screen min-h-[720px] w-full max-md:min-h-[680px]"
      />
      <footer
        data-clone="footer"
        className="fixed inset-x-0 bottom-0 z-0 flex h-screen min-h-[680px] flex-col items-center justify-start overflow-hidden bg-ink px-5 pb-6 pt-24 md:min-h-[720px] md:px-8 md:pb-7 md:pt-28"
      >
        <ImageTrail />

        <div className="relative z-[2] flex w-full max-w-[1360px] flex-col items-center gap-4 md:flex-row md:items-start md:justify-between md:gap-0">
          <div className="flex w-min flex-col items-center gap-1.5 md:items-start">
            <p data-clone="footer-label" className="whitespace-nowrap font-text text-[13px] font-medium leading-[1.3] text-[rgba(255,255,255,0.5)]">
              Got an idea?
            </p>
            <h4 className="m-0 whitespace-nowrap font-display text-[24px] font-semibold leading-[1.15] tracking-[-0.02em]">
              <a
                data-clone="footer-email"
                href={"mailto:" + email}
                className="text-[rgba(255,255,255,0.72)] no-underline transition-colors hover:text-accent"
                style={{ fontSize: 24 }}
              >
                {email}
              </a>
            </h4>
          </div>
          <div className="flex w-min items-center gap-5 md:gap-[26px] md:pt-1.5">
            {socials.map((s) => (
              <a
                key={s.label}
                data-clone="footer-social"
                href={s.href}
                target="_blank"
                rel="noreferrer"
                className="font-text text-[14px] font-medium leading-[1.3] text-[rgba(255,255,255,0.72)] no-underline transition-colors hover:text-accent"
              >
                {s.label}
              </a>
            ))}
          </div>
        </div>

        <div className="relative z-[2] flex h-px w-full max-w-[1360px] flex-1 flex-col items-center justify-center py-3 md:py-6">
          <LoopText />
          <a
            href="#contact"
            data-clone="start-project"
            className="relative z-[2] flex h-[118px] w-[118px] flex-col items-center justify-center gap-1.5 rounded-full bg-bg text-ink no-underline shadow-[0_0_0_10px_#111] md:h-[150px] md:w-[150px]"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M7 17 17 7M9 7h8v8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="text-center font-text text-[14px] font-medium leading-[1.3]">Start a project</span>
          </a>
        </div>

        <div className="relative z-[2] flex w-full max-w-[1360px] flex-col items-center gap-3.5 md:flex-row md:justify-between md:gap-0">
          <p className="font-text text-[13px] font-medium leading-[1.3] text-[rgba(255,255,255,0.72)]">© 2026 Kringle Studio</p>
          <nav className="flex w-min items-center gap-5 md:gap-[26px]">
            {footerNav.map((n) => (
              <a
                key={n}
                href={navHrefs[n] ?? "#"}
                className="font-text text-[14px] font-medium leading-[1.3] text-[rgba(255,255,255,0.72)] no-underline transition-colors hover:text-accent"
              >
                {n}
              </a>
            ))}
          </nav>
          <a
            href="#top"
            className="font-text text-[13px] font-medium leading-[1.3] text-[rgba(255,255,255,0.5)] no-underline transition-colors hover:text-accent"
          >
            Back to top ↑
          </a>
        </div>
      </footer>
    </>
  );
}
