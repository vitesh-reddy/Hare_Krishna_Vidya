
import React from 'react';
import { Button } from '../../../components/ui/button';
import BlurImage from '../../../../components/common/BlurImage';

const HeroSection = () => {
  const scrollToKits = () => {
    const kitsSection = document.getElementById('kits-showcase');
    if (kitsSection) {
      kitsSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollToGroceries = () => {
    const grocerySection = document.getElementById('grocery-section');
    if (grocerySection) {
      grocerySection.scrollIntoView({ behavior: 'smooth' });
    }
  };

return (
  <section className="relative mx-auto w-[95%] max-w-[120rem] overflow-hidden rounded-[40px] bg-[#001b2c] h-[32rem] md:h-[38rem] lg:h-[42rem]">
    <BlurImage
      src="/assets/img_image_14.png"
      alt="Children receiving food packets"
      priority
      className="absolute inset-0 opacity-60"
      imgClassName="object-cover"
    />
    <div className="absolute inset-0 bg-black/25" aria-hidden="true" />

    <div className="relative z-10 flex h-full flex-col items-center justify-center px-[1.5rem] text-center">
      <h1 className="max-w-[50rem] font-urbanist text-[2rem] font-bold leading-[1.15] text-white sm:text-[2.5rem] md:text-[3rem] lg:text-[3.35rem]">
        Support Lives with <span className="text-[#f4a261] [font-style:oblique_6deg]">Essential Kits</span>
      </h1>

      <p className="mt-[1rem] max-w-[36rem] font-inter text-[1rem] font-[350] leading-relaxed text-white md:text-[1.25rem]">
        Empower underprivileged communities through meaningful contributions.
        Every kit you donate creates lasting change in someone's life.
      </p>

      <div className="mt-[2.5rem] flex flex-col items-center gap-[1rem] rounded-[2rem] bg-white/15 p-[1rem] backdrop-blur-md md:flex-row md:p-[0.625rem] md:pl-[1.5rem]">
        <p className="font-inter text-[0.9375rem] text-white">Join thousands of donors making a difference</p>
        <div className="flex flex-col gap-[0.5rem] sm:flex-row">
          <Button size="lg" onClick={scrollToKits}>
            Donate a Kit
          </Button>
          <Button
            size="lg"
            variant="outline"
            onClick={scrollToGroceries}
            className="border-transparent bg-white text-[#2c2c2c] hover:border-transparent hover:bg-[#f9f9f9]"
          >
            Browse Grocery Items
          </Button>
        </div>
      </div>
    </div>
  </section>
)
};

export default HeroSection;
