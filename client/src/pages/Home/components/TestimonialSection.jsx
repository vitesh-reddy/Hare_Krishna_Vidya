import React from 'react';
import WhiteGlowDiv from '@/components/common/WhiteGlowDiv';

const TestimonialSection = () => {
  // Fictional donors written as sample copy. Swap in real testimonials, shared with consent, before launch.
  const testimonials = [
    {
      id: 1,
      text: 'I teach Class 4, so I know what a steady teacher and a full set of books can do for a child. Funding one child for a whole school year felt like passing that on.',
      name: 'Ananya Iyer',
      initials: 'AI',
      location: 'Chennai, Tamil Nadu',
      profession: 'Primary school teacher',
      cause: 'Vidya Daan',
      donation: '₹5,000 for one academic year',
    },
    {
      id: 2,
      text: 'Every year on my father’s barsi we used to serve langar at the gurdwara. Now we also feed a hundred school children through Annadaan. It feels like the same seva.',
      name: 'Harjeet Singh Sandhu',
      initials: 'HS',
      location: 'Ludhiana, Punjab',
      profession: 'Runs a textile shop',
      cause: 'Annadaan',
      donation: '₹2,700 to serve 100 children',
    },
    {
      id: 3,
      text: 'I set aside part of my first bonus to sponsor a child. The note on how she is doing in maths is the email I look forward to most.',
      name: 'Rahul Deshmukh',
      initials: 'RD',
      location: 'Pune, Maharashtra',
      profession: 'Software engineer',
      cause: 'Sponsor a Child',
      donation: '₹12,000 to sponsor 1 child',
    },
    {
      id: 4,
      text: 'My daughter asked where her old school bag would go. We ended up ordering three new school kits together, and she now checks the distribution photos with me.',
      name: 'Nazia Ansari',
      initials: 'NA',
      location: 'Lucknow, Uttar Pradesh',
      profession: 'Pharmacist',
      cause: 'Donation Kits',
      donation: '3 school kits',
    },
    {
      id: 5,
      text: 'For our 40th anniversary we skipped the party and gave meals to a thousand children instead. It is the best celebration we have had.',
      name: 'Kamla and Ramesh Agarwal',
      initials: 'KA',
      location: 'Jaipur, Rajasthan',
      profession: 'Retired bank officers',
      cause: 'Annadaan',
      donation: '₹27,000 to serve 1,000 children',
    },
  ];

  return (
    <section className="w-full py-12 sm:py-16 lg:py-20 mb-10">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12 px-10 md:px-16">
          <WhiteGlowDiv text="Testimonials" />

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-urbanist font-extrabold text-[#2c2c2c] text-center mb-5">
            Why Donors <span className="text-accent-yellow [font-style:oblique_6deg]">Give </span>
          </h2>
          <p className="text-[0.875rem] md:text-[1rem] font-inter font-medium text-[#656565] md:w-[30rem] text-center max-w-2xl mx-auto">
            A meal, a school year, a kit of essentials. Here is what moves people across India to help.
          </p>
        </div>

        <ul className="flex snap-x snap-mandatory gap-[1.25rem] overflow-x-auto px-10 pb-4 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:px-16 lg:grid-cols-3 lg:gap-8">
          {testimonials.map((testimonial, index) => {
            const isFeatured = index === 0;
            return (
              <li
                key={testimonial.id}
                className={`flex w-[85%] shrink-0 snap-center rounded-[30px] p-[1.75rem] md:w-auto lg:p-[2.25rem] ${
                  isFeatured
                    ? 'bg-[#c24b2e] text-white md:col-span-2 md:shadow-[15px_15px_38px_rgba(209,213,215,0.9)]'
                    : 'border border-border-primary bg-gradient-to-br from-[#e1e6e8] to-[#f9feff] text-[#2c2c2c]'
                }`}
              >
                <figure className="flex w-full flex-col justify-between gap-[2rem]">
                  <blockquote
                    className={`font-inter leading-relaxed ${
                      isFeatured ? 'text-[1.125rem] lg:text-[1.5rem] lg:leading-[2.25rem]' : 'text-[1rem] lg:text-[1.0625rem]'
                    }`}
                  >
                    “{testimonial.text}”
                  </blockquote>

                  <figcaption className="flex items-center gap-[1rem]">
                    <span
                      className={`flex h-[3.25rem] w-[3.25rem] shrink-0 items-center justify-center rounded-full font-urbanist text-[1.125rem] font-bold lg:h-[3.75rem] lg:w-[3.75rem] ${
                        isFeatured ? 'bg-white text-[#c24b2e]' : 'bg-[#0b3954] text-[#f4a261]'
                      }`}
                      aria-hidden="true"
                    >
                      {testimonial.initials}
                    </span>
                    <span className="flex flex-col gap-[0.125rem]">
                      <span className="font-urbanist text-[1.125rem] font-bold lg:text-[1.25rem]">{testimonial.name}</span>
                      <span className={`font-inter text-[0.8125rem] ${isFeatured ? 'text-white/85' : 'text-[#656565]'}`}>
                        {testimonial.profession}, {testimonial.location}
                      </span>
                      <span className={`mt-[0.25rem] font-inter text-[0.8125rem] font-semibold ${isFeatured ? 'text-white' : 'text-[#a63f26]'}`}>
                        {testimonial.cause}: {testimonial.donation}
                      </span>
                    </span>
                  </figcaption>
                </figure>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};

export default TestimonialSection;
