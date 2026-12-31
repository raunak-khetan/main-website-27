import Hero from "@/components/home/hero";
import { CardSection } from "@/components/cards/CardSection";
import Faq from "@/components/faq/Faq";
export default function Home() {
  return (
    <main>
      <Hero />
      <CardSection />
      <Faq/>
    </main>
  );
}
