import { About } from "@/components/About";
import { Contact } from "@/components/Contact";
import { Featured } from "@/components/Featured";
import { HouseExperience } from "@/components/HouseExperience";
import { Showcase } from "@/components/Showcase";
import { Testimonials } from "@/components/Testimonials";
import { WhyUs } from "@/components/WhyUs";

export default function Home() {
  return (
    <>
      <HouseExperience />
      <Featured />
      <About />
      <WhyUs />
      <Showcase />
      <Testimonials />
      <Contact />
    </>
  );
}
