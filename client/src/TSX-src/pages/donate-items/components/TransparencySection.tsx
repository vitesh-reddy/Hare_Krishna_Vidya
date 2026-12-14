
import React from 'react';
import { Button } from '../../../components/ui/button';

const TransparencySection = () => {
  return (
    <section className="py-[4rem] md:py-[5rem]">
      <div className="mx-auto max-w-[80rem] px-[1.5rem] md:px-[2.5rem]">
        <div className="mb-[3rem] text-center">
          <h2 className="font-urbanist text-[2rem] font-extrabold text-[#2c2c2c] md:text-[2.75rem]">
            Where Your <span className="text-accent-yellow [font-style:oblique_6deg]">Money Goes</span>
          </h2>
          <p className="mx-auto mt-[1rem] max-w-[36rem] font-inter text-[1rem] font-medium text-[#656565]">
            Complete transparency in how we use your donations
          </p>
        </div>

        <div className="grid items-center gap-[2.5rem] rounded-[40px] bg-white p-[1.5rem] shadow-custom-mission-vision md:p-[3rem] lg:grid-cols-2">
          <div className="relative mx-auto h-[16rem] w-[16rem] md:h-[20rem] md:w-[20rem]">
            <svg className="h-full w-full -rotate-90 transform" viewBox="0 0 100 100" aria-hidden="true">
              <circle cx="50" cy="50" r="45" fill="none" stroke="#edf2f7" strokeWidth="10"/>
              <circle cx="50" cy="50" r="45" fill="none" stroke="#0b3954" strokeWidth="10"
                      strokeDasharray="226.19 282.74" strokeDashoffset="0" className="transition-all duration-1000"/>
              <circle cx="50" cy="50" r="45" fill="none" stroke="#e76f51" strokeWidth="10"
                      strokeDasharray="42.41 282.74" strokeDashoffset="-226.19" className="transition-all duration-1000"/>
              <circle cx="50" cy="50" r="45" fill="none" stroke="#f4a261" strokeWidth="10"
                      strokeDasharray="14.14 282.74" strokeDashoffset="-268.6" className="transition-all duration-1000"/>
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="font-urbanist text-[2.5rem] font-bold leading-none text-[#2c2c2c]">100%</div>
                <div className="mt-[0.25rem] font-inter text-[0.875rem] font-semibold text-[#656565]">Transparency</div>
              </div>
            </div>
          </div>

          <div>
            <ul className="space-y-[1.25rem]">
              <li className="flex items-start gap-[1rem]">
                <span className="mt-[0.25rem] h-[1.25rem] w-[1.25rem] shrink-0 rounded-full bg-[#0b3954]" aria-hidden="true"></span>
                <div>
                  <div className="font-urbanist text-[1.125rem] font-bold text-[#2c2c2c]">80% - Direct Kit Distribution</div>
                  <div className="font-inter text-[0.9375rem] text-[#656565]">Purchasing and assembling kits for beneficiaries</div>
                </div>
              </li>
              <li className="flex items-start gap-[1rem]">
                <span className="mt-[0.25rem] h-[1.25rem] w-[1.25rem] shrink-0 rounded-full bg-[#e76f51]" aria-hidden="true"></span>
                <div>
                  <div className="font-urbanist text-[1.125rem] font-bold text-[#2c2c2c]">15% - Logistics & Distribution</div>
                  <div className="font-inter text-[0.9375rem] text-[#656565]">Transportation and delivery to remote areas</div>
                </div>
              </li>
              <li className="flex items-start gap-[1rem]">
                <span className="mt-[0.25rem] h-[1.25rem] w-[1.25rem] shrink-0 rounded-full bg-[#f4a261]" aria-hidden="true"></span>
                <div>
                  <div className="font-urbanist text-[1.125rem] font-bold text-[#2c2c2c]">5% - Administration</div>
                  <div className="font-inter text-[0.9375rem] text-[#656565]">Platform maintenance and operational costs</div>
                </div>
              </li>
            </ul>

            <div className="mt-[2rem] rounded-[1.5rem] bg-[#edf2f7] p-[1.5rem]">
              <h4 className="font-urbanist text-[1.125rem] font-bold text-[#2c2c2c]">Our Certifications</h4>
              <div className="mt-[1rem] flex flex-wrap gap-[0.625rem]">
                <div className="rounded-full bg-white px-[1rem] py-[0.5rem] font-inter text-[0.875rem] font-medium text-[#0b3954]">
                  FCRA Registered
                </div>
                <div className="rounded-full bg-white px-[1rem] py-[0.5rem] font-inter text-[0.875rem] font-medium text-[#0b3954]">
                  NGO Darpan Verified
                </div>
                <div className="rounded-full bg-white px-[1rem] py-[0.5rem] font-inter text-[0.875rem] font-medium text-[#0b3954]">
                  80G Certified
                </div>
              </div>

              <Button variant="outline" className="mt-[1.5rem]">
                Download Financial Reports
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TransparencySection;
