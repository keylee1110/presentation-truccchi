import { projects } from "@/data/content";
import ProjectCard from "./ProjectCard";

const IMAGES = [
  { image: "/img/a0mq5Bg2RvezpMSXhSxucu7YY.png", thumb: "/img/MnbHyQw4vsUG4yZNFuACH3DQ.png" },
  { image: "/img/unTxWCyyi1YnyzW9BMeZnF31NPw.png", thumb: "/img/7Yf0FN5qhzMtqxLwebSnlYSgXQ.jpg" },
  { image: "/img/s2oIuwzzwkoGyWQIiXbIm7UocY.png", thumb: "/img/dvMnYhLPoNW1ErCUhdfXimCYvWc.png" },
  { image: "/img/RLcv3sgMDdwdLP38xfgFHhlZOJU.png", thumb: "/img/tlmcrnhQbRWTF5DB4rDExIJP3RE.png" },
];
const ROTATIONS = [-1.5, 1, -1.5, 1];

export default function SelectedWork() {
  return (
    <section
      id="work"
      data-clone="selected-work"
      className="relative z-[1] flex w-full flex-col items-center gap-[40px] bg-bg px-[20px] pb-[120px] pt-[20px] md:px-[32px] md:pb-[140px] xl:gap-[64px] xl:pb-[180px] xl:pt-[40px]"
    >
      <div className="relative flex w-full max-w-[1360px] flex-col items-start gap-[20px] border-b border-[#11111124] pb-[28px] xl:flex-row xl:items-end xl:justify-between">
        <h1
          data-clone="work-title"
          className="m-0 font-display text-[58px] font-bold leading-[0.92em] tracking-[-0.05em] text-ink md:text-[88px] xl:text-[120px]"
          style={{ lineHeight: "0.92em" }}
        >
          Selected work
        </h1>
        <div className="flex flex-col items-start gap-[16px] p-0 md:flex-row md:items-center md:gap-[28px] md:pb-[14px]">
          <p data-clone="work-sub" className="m-0 w-[220px] font-text text-[16px] font-normal leading-[1.5] text-muted [text-wrap:balance]">
            Four of our favourite twists from the last two years.
          </p>
          <a
            href="#"
            data-clone="all-projects"
            className="flex w-min cursor-pointer items-center gap-[10px] whitespace-nowrap rounded-full border border-[#1113] px-[22px] py-[14px] font-text text-[14px] font-medium leading-[1.3] text-ink no-underline"
          >
            All projects
          </a>
        </div>
      </div>

      <div className="relative flex w-full max-w-[1360px] flex-col items-center gap-[60px] xl:gap-[120px]">
        {projects.map((p, i) => (
          <ProjectCard
            key={p.index}
            year={p.year}
            index={p.index}
            name={p.name}
            summary={p.summary}
            tag={p.tag}
            color={p.color}
            image={IMAGES[i].image}
            thumb={IMAGES[i].thumb}
            rotate={ROTATIONS[i]}
          />
        ))}
      </div>
    </section>
  );
}
