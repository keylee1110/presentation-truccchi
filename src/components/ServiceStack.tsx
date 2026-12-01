import { services } from "@/data/content";

const images = [
  "/img/Nip0aZ0TFTNzMyYDmOhFJoiac.png",
  "/img/5VVrqDkW4j5PMCft8XoMCvODQ.png",
  "/img/REgmPdixTrfudDdGcG4tPhP9U.png",
  "/img/KYJClHtNHcfRBwILWf2PkXSWNUU.png",
];
const bgs = ["#111111", "#2140e8", "#ff4d1a", "#0f6b4c"];
const tops = [96, 110, 124, 138];

export default function ServiceStack() {
  return (
    <div className="flex w-full flex-col items-start gap-6 md:grid md:grid-cols-2 md:items-start md:gap-3 xl:hidden">
      {services.map((s, i) => (
        <div
          key={s.index}
          data-clone="service-card"
          className="relative flex h-[440px] w-full flex-none flex-col items-start justify-between overflow-hidden rounded-[24px] p-5 md:self-start"
          style={{ position: "sticky", top: tops[i], backgroundColor: bgs[i] }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={images[i]} alt="" className="absolute left-0 top-0 block h-full w-full object-cover" />
          <div className="absolute inset-0" style={{ background: "linear-gradient(#0000 30%, #000000bf 100%)" }} />
          <h4 className="relative z-[1] m-0 whitespace-pre font-display text-[24px] font-semibold leading-[1.15] tracking-[-0.02em] text-white">
            {s.index}
          </h4>
          <div className="relative z-[1] flex w-full flex-col items-start gap-3">
            <h3
              data-clone="service-title"
              className="m-0 w-full font-display text-[36px] font-semibold leading-[1.05] tracking-[-0.035em] text-white"
            >
              {s.title}
            </h3>
            <p
              data-clone="service-desc"
              className="m-0 w-full font-text text-[16px] font-normal leading-6 text-[rgba(255,255,255,0.85)] [text-wrap:pretty]"
            >
              {s.desc}
            </p>
            <div className="flex w-full flex-wrap items-start gap-[6px]">
              {s.tags.map((t) => (
                <span
                  key={t}
                  data-clone="service-tag"
                  className="inline-flex w-min whitespace-nowrap rounded-full border border-[#ffffff47] px-3 py-[7px] font-text text-[13px] font-medium leading-[1.3] text-white"
                  style={{ backgroundColor: "rgba(255,255,255,0.16)", WebkitBackdropFilter: "blur(10px)", backdropFilter: "blur(10px)" }}
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
