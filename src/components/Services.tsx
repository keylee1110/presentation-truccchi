import { servicesIntro } from "@/data/content";
import ServiceAccordion from "./ServiceAccordion";
import ServiceStack from "./ServiceStack";

export default function Services() {
  return (
    <section
      id="services"
      data-clone="services"
      className="relative z-[1] flex w-full flex-col items-center gap-10 bg-[var(--ink)] px-5 pb-[120px] pt-10 md:px-8 md:pb-[140px] xl:gap-14 xl:pb-[180px] xl:pt-[60px]"
    >
      <div className="flex w-full max-w-[1360px] flex-col items-start gap-5 xl:flex-row xl:items-end xl:justify-between">
        <h1 className="m-0 whitespace-nowrap font-display text-[58px] font-bold leading-[0.92] tracking-[-0.05em] text-white md:text-[88px] xl:text-[120px]">
          Things we twist
        </h1>
        <p className="m-0 w-full max-w-[320px] font-text text-[16px] font-normal leading-6 text-[rgba(255,255,255,0.85)] [text-wrap:balance] xl:w-[320px]">
          {servicesIntro}
        </p>
      </div>
      <ServiceAccordion />
      <ServiceStack />
    </section>
  );
}
