import HeroRibbon from "@/components/HeroRibbon";

const hero = {
  org: "L’ORÉAL VIETNAM · CPD",
  tag: "FINAL INTERNSHIP REVIEW",
  title: "Online Commercial – Livestream Intern",
  meta: "5 brands · Aug – Nov 2026",
  presenter: "Presented by Elys Lu",
  footnote: "BEAUTY TECH × LIVE COMMERCE",
};

export default function Hero() {
  return (
    <header
      data-framer-name="Hero"
      className="relative z-[1] flex h-screen min-h-[640px] w-full flex-col items-center justify-end px-5 pb-6 text-white md:px-8 md:pb-7"
      style={{ overflow: "clip", background: "radial-gradient(120% 90% at 50% 45%, #0e0a1c 0%, #08060f 55%, #05040a 100%)" }}
    >
      {/* soft coloured glow behind the ribbon: cool on the left lobe, warm on the right */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute left-[0%] top-[8%] h-[84%] w-[48%]" style={{ background: "radial-gradient(closest-side, rgba(70, 160, 255, 0.34), rgba(70, 160, 255, 0) 100%)" }} />
        <div className="absolute right-[-2%] top-[4%] h-[90%] w-[52%]" style={{ background: "radial-gradient(closest-side, rgba(236, 110, 200, 0.32), rgba(236, 110, 200, 0) 100%)" }} />
        <div className="absolute left-[28%] top-[20%] h-[60%] w-[44%]" style={{ background: "radial-gradient(closest-side, rgba(150, 110, 255, 0.18), rgba(150, 110, 255, 0) 100%)" }} />
      </div>

      <div className="absolute inset-x-0 bottom-[96px] top-[96px] md:bottom-[84px] md:top-[84px]">
        <HeroRibbon />
      </div>

      {/* top corners */}
      <div className="pointer-events-none absolute inset-x-0 top-6 z-[2] mx-auto flex w-full max-w-[1360px] items-center justify-between px-5 md:top-8 md:px-8">
        <div className="flex items-center gap-3">
          <span className="h-[2px] w-7 rounded-full" style={{ background: "linear-gradient(90deg, #5cc8ff, #ff7ac8)" }} />
          <p className="m-0 font-text text-[12px] font-medium tracking-[0.18em] text-white/85 md:text-[13px]">{hero.org}</p>
        </div>
        <p className="m-0 hidden font-text text-[12px] font-medium tracking-[0.18em] text-white/60 md:block md:text-[13px]">{hero.tag}</p>
      </div>

      {/* bottom row */}
      <div className="pointer-events-none relative z-[2] flex w-full max-w-[1360px] flex-col items-start gap-4 md:flex-row md:items-end md:justify-between md:gap-0">
        <div className="w-full md:w-[460px]">
          <p
            data-clone="hero-positioning"
            className="m-0 font-text text-[17px] font-medium leading-[1.45] tracking-[-0.01em] text-white md:text-[18px] xl:text-[20px]"
          >
            {hero.title}
          </p>
          <p className="m-0 font-text text-[15px] leading-[1.5] text-white/60 md:text-[16px] xl:text-[18px]">{hero.meta}</p>
        </div>
        <div className="flex items-center rounded-full border border-white/15 bg-white/[0.06] px-5 py-2.5 backdrop-blur-[12px]">
          <p className="m-0 font-text text-[14px] font-medium leading-[1.3] text-white">{hero.presenter}</p>
        </div>
        <div className="hidden items-center justify-end md:flex md:w-[460px]">
          <p data-clone="scroll-cue" className="m-0 font-text text-[12px] font-medium tracking-[0.16em] text-white/55 md:text-[13px]">
            {hero.footnote}
          </p>
        </div>
      </div>
    </header>
  );
}
