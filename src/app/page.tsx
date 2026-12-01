import Hero from "@/components/Hero";
import InternshipReview from "@/components/InternshipReview";
import TeamRecognition from "@/components/TeamRecognition";

export default function Home() {
  return (
    <>
      <main id="top" className="relative z-[1] bg-bg">
        <Hero />
        <InternshipReview />
        <TeamRecognition />
      </main>
    </>
  );
}
