
import React from 'react';

const ImpactSection = () => {
  const stats = [
    { number: '5,000+', label: 'Kits Donated' },
    { number: '50+', label: 'Villages Reached' },
    { number: '10+', label: 'Centers Supported' },
    { number: '15,000+', label: 'Lives Impacted' }
  ];

  return (
    <section className="py-[4rem] md:py-[5rem]">
      <div className="mx-auto max-w-[80rem] px-[1.5rem] md:px-[2.5rem]">
        <div className="mb-[2.5rem] text-center">
          <h2 className="font-urbanist text-[2rem] font-extrabold text-[#2c2c2c] md:text-[2.75rem]">
            Your Kindness in <span className="text-accent-yellow [font-style:oblique_6deg]">Action</span>
          </h2>
        </div>

        <div className="rounded-[40px] bg-[#edf2f7cc] p-[1.5rem] shadow-[0px_4px_12px_rgba(136,136,136,0.35)] md:p-[2rem]">
          <div className="inline-flex items-center gap-[0.75rem] rounded-[24px] bg-gradient-to-r from-[#e8e8e8] to-white px-[1rem] py-[0.75rem] shadow-custom-numKeys">
            <img loading="lazy" src="/assets/img_shines.png" alt="" className="h-[1.125rem] w-[1.125rem]" />
            <span className="font-inter text-[1rem] font-semibold text-black">Karma Insights</span>
          </div>
          <dl className="mt-[1.75rem] grid grid-cols-2 gap-[1.5rem] md:grid-cols-4">
            {stats.map((stat, index) => (
              <div key={index} className="flex flex-col-reverse">
                <dt className="mt-[0.375rem] font-inter text-[0.9375rem] font-semibold text-[#505051]">{stat.label}</dt>
                <dd className="font-urbanist text-[2rem] font-bold leading-none text-[#2c2c2c] md:text-[2.5rem]">{stat.number}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="mt-[2rem] grid gap-[1.5rem] lg:grid-cols-3">
          <figure className="flex flex-col gap-[1.5rem] rounded-[2rem] bg-[#0b3954] p-[1.75rem] md:flex-row md:items-center md:p-[2.5rem] lg:col-span-2">
            <span
              className="flex h-[4.5rem] w-[4.5rem] shrink-0 items-center justify-center rounded-full bg-[#f4a261] font-urbanist text-[1.75rem] font-bold text-[#0b3954]"
              aria-hidden="true"
            >
              P
            </span>
            <div>
              <blockquote className="font-inter text-[1.0625rem] leading-relaxed text-white md:text-[1.25rem]">
                "The education kit helped my daughter continue her studies during difficult times.
                Now she dreams of becoming a teacher to help other children like her."
              </blockquote>
              <figcaption className="mt-[1rem] font-inter text-[0.9375rem] font-semibold text-[#f4a261]">
                Priya, Mother of Kit Recipient
              </figcaption>
            </div>
          </figure>

          <div className="flex flex-col justify-center rounded-[2rem] bg-white p-[1.75rem] shadow-custom-mission-vision">
            <p className="font-urbanist text-[2.75rem] font-bold leading-none text-[#2c2c2c]">75%</p>
            <p className="mt-[0.375rem] font-inter text-[0.9375rem] font-semibold text-[#656565]">Monthly Goal Progress</p>
            <div
              role="progressbar"
              aria-label="Monthly Goal Progress"
              aria-valuenow={75}
              aria-valuemin={0}
              aria-valuemax={100}
              className="mt-[1.25rem] h-[0.75rem] rounded-full bg-[#e0e0e0]"
            >
              <div className="h-full w-3/4 rounded-full bg-[#e76f51]" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ImpactSection;
