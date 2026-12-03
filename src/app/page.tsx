import Hero from "@/components/Hero";
import InternshipReview from "@/components/InternshipReview";

export default function Home() {
  return (
    <>
      <main id="top" className="relative z-[1] bg-bg">
        <Hero />
        <InternshipReview />
      </main>
    </>
  );
}
