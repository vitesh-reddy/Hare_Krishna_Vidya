
import React from 'react';
import { Camera, CreditCard, Package } from 'lucide-react';

const HowItWorks = () => {
  const steps = [
    {
      step: '1',
      title: 'Select a Kit',
      description: 'Choose from Education, Grocery, or Center kits based on the impact you want to create.',
      icon: Package
    },
    {
      step: '2',
      title: 'Donate Online',
      description: 'Make a secure donation through our trusted payment gateway with complete transparency.',
      icon: CreditCard
    },
    {
      step: '3',
      title: 'See the Impact',
      description: 'Receive updates and photos showing exactly how your donation is making a difference.',
      icon: Camera
    }
  ];

  return (
    <section className="py-[4rem] md:py-[5rem]">
      <div className="mx-auto max-w-[80rem] px-[1.5rem] md:px-[2.5rem]">
        <div className="mb-[3rem] text-center">
          <h2 className="font-urbanist text-[2rem] font-extrabold text-[#2c2c2c] md:text-[2.75rem]">
            How It <span className="text-accent-yellow [font-style:oblique_6deg]">Works</span>
          </h2>
          <p className="mx-auto mt-[1rem] max-w-[36rem] font-inter text-[1rem] font-medium text-[#656565]">
            Making a difference is simple and transparent
          </p>
        </div>

        <ol className="grid gap-[1.5rem] md:grid-cols-3 lg:gap-[2rem]">
          {steps.map(({ step, title, description, icon: Icon }) => (
            <li
              key={step}
              className="rounded-[30px] border border-border-primary bg-gradient-to-br from-[#e1e6e8] to-[#f9feff] p-[1.75rem] lg:p-[2rem]"
            >
              <div className="flex items-start justify-between">
                <span className="flex h-[3.25rem] w-[3.25rem] items-center justify-center rounded-full bg-[#F4A261]/40">
                  <Icon className="h-[1.5rem] w-[1.5rem] text-[#0b3954]" aria-hidden="true" />
                </span>
                <span className="font-urbanist text-[2.5rem] font-extrabold leading-none text-[#0b3954]/20" aria-hidden="true">
                  {step}
                </span>
              </div>
              <h3 className="mt-[1.5rem] font-urbanist text-[1.35rem] font-semibold text-black">{title}</h3>
              <p className="mt-[0.75rem] font-inter text-[1rem] leading-relaxed text-[#656565]">{description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default HowItWorks;
