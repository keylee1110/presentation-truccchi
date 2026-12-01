type Palette = { bg: string; fg: string; chipBg: string; chipFg: string };

const PALETTES: Record<string, Palette> = {
  lime: { bg: "rgb(207, 243, 94)", fg: "rgb(17, 17, 17)", chipBg: "rgb(17, 17, 17)", chipFg: "rgb(207, 243, 94)" },
  pink: { bg: "rgb(244, 185, 196)", fg: "rgb(17, 17, 17)", chipBg: "rgb(17, 17, 17)", chipFg: "rgb(244, 185, 196)" },
  accent: { bg: "rgb(255, 77, 26)", fg: "rgb(17, 17, 17)", chipBg: "rgb(17, 17, 17)", chipFg: "rgb(255, 77, 26)" },
  blue: { bg: "rgb(33, 64, 232)", fg: "rgb(255, 255, 255)", chipBg: "rgb(255, 255, 255)", chipFg: "rgb(33, 64, 232)" },
};

export type ProjectCardProps = {
  year: string;
  index: string;
  name: string;
  summary: string;
  tag: string;
  color: string;
  image: string;
  thumb: string;
  rotate: number;
};

export default function ProjectCard({ year, index, name, summary, tag, color, image, thumb, rotate }: ProjectCardProps) {
  const p = PALETTES[color] ?? PALETTES.lime;
  return (
    <a
      href="#"
      data-clone="project-card"
      className="sticky top-[86px] flex w-full flex-col gap-[10px] overflow-hidden rounded-[24px] p-[10px] no-underline md:top-[120px] md:h-[520px] md:flex-row md:items-center md:gap-[14px] md:rounded-[32px] md:p-[14px] xl:h-[74vh] xl:min-h-[480px] xl:max-h-[640px]"
      style={{
        backgroundColor: p.bg,
        color: p.fg,
        transform: `rotate(${rotate}deg)`,
        boxShadow: "0 2px 4px #0000000f, 0 24px 48px -12px #0000002e",
      }}
    >
      <div
        data-clone="project-image"
        className="relative h-[300px] w-full flex-none overflow-hidden rounded-[16px] md:h-full md:w-px md:flex-[1_0_0] md:rounded-[22px]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image} alt="" className="absolute inset-0 block h-full w-full object-cover" />
        <div
          data-clone="project-year"
          className="absolute left-[18px] top-[18px] rounded-full px-[14px] py-[8px]"
          style={{ backgroundColor: "rgba(255, 255, 255, 0.78)", backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)" }}
        >
          <p className="m-0 font-text text-[14px] font-medium leading-[1.3] text-ink">{year}</p>
        </div>
      </div>

      <div className="relative flex w-full flex-none flex-col items-start justify-start gap-[28px] px-[8px] pb-[8px] pt-[10px] md:h-full md:w-[320px] md:justify-between md:gap-0 md:px-[18px] md:pb-[18px] md:pt-[22px] xl:w-[420px]">
        <div className="relative flex w-full items-start justify-between">
          <h4 className="m-0 whitespace-pre font-display text-[24px] font-semibold leading-[1.15] tracking-[-0.02em]" style={{ color: p.fg }}>
            {index}
          </h4>
          <div
            data-clone="project-thumb"
            className="relative h-[80px] w-[64px] flex-none rounded-[14px] md:h-[116px] md:w-[92px]"
            style={{ transform: "rotate(6deg)", boxShadow: "rgba(0, 0, 0, 0.25) 0px 12px 24px -6px" }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={thumb} alt="" className="absolute inset-0 block h-full w-full rounded-[inherit] object-cover" />
          </div>
        </div>

        <div className="flex w-full flex-col items-start gap-[18px]">
          <h2
            data-clone="project-title"
            className="m-0 w-full break-words font-display text-[40px] font-semibold leading-[1em] tracking-[-0.045em] md:text-[56px] xl:text-[72px]"
            style={{ color: p.fg }}
          >
            {name}
          </h2>
          <p
            data-clone="project-summary"
            className="m-0 w-full font-text text-[16px] font-normal leading-[1.5] opacity-[0.82]"
            style={{ color: p.fg }}
          >
            {summary}
          </p>
        </div>

        <div className="flex w-full items-end justify-between">
          <div className="flex flex-1 flex-wrap items-start gap-[6px]">
            <div className="rounded-full px-[12px] py-[7px]" style={{ backgroundColor: p.chipBg }}>
              <p data-clone="project-tag-chip" className="m-0 whitespace-pre font-text text-[13px] font-medium leading-[1.3]" style={{ color: p.chipFg }}>
                {tag}
              </p>
            </div>
          </div>
          <div className="relative flex h-[56px] w-[56px] flex-none items-center justify-center rounded-full" style={{ backgroundColor: p.chipBg }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={p.chipFg} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M6 17.5 17.5 6" />
              <path d="M8.25 6H18v9.75" />
            </svg>
          </div>
        </div>
      </div>
    </a>
  );
}
