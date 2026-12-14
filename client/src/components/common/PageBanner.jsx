import React from 'react';
import { Check, ChevronRight } from 'lucide-react';
import BlurImage from './BlurImage';

const PageBanner = ({
  image,
  imageClassName = 'object-center',
  breadcrumb = [],
  title,
  subtitle,
  steps,
  currentStep,
  align = 'left',
  className = '',
  children,
}) => {
  const centered = align === 'center';

  return (
    <section className="relative mx-auto w-[95%] max-w-[120rem] overflow-hidden rounded-[40px] bg-[#001b2c]">
      <BlurImage
        src={image}
        alt=""
        priority
        className="absolute inset-0 opacity-60"
        imgClassName={`object-cover ${imageClassName}`}
      />
      <div className="absolute inset-0 bg-black/30" aria-hidden="true" />

      <div
        className={`relative z-10 mx-auto flex max-w-[72rem] flex-col px-[1.5rem] py-[2.5rem] md:px-[2.5rem] md:py-[3.5rem] ${
          centered ? 'items-center text-center' : 'items-start text-left'
        } ${className}`}
      >
        {breadcrumb.length > 0 && (
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-[0.375rem] font-inter text-[0.875rem] text-white/85">
              {breadcrumb.map((crumb, index) => (
                <li key={crumb.label} className="flex items-center gap-[0.375rem]">
                  {index > 0 && <ChevronRight className="h-[0.875rem] w-[0.875rem] text-white/60" aria-hidden="true" />}
                  {crumb.onClick ? (
                    <button
                      type="button"
                      onClick={crumb.onClick}
                      className="rounded-full underline-offset-4 hover:text-white hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      {crumb.label}
                    </button>
                  ) : (
                    <span aria-current="page" className="font-semibold text-white">
                      {crumb.label}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}

        <h1 className="mt-[1rem] max-w-[48rem] font-urbanist text-[1.875rem] font-bold leading-[1.15] text-white md:text-[2.5rem] lg:text-[3rem]">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-[0.75rem] max-w-[40rem] font-inter text-[1rem] font-[350] leading-relaxed text-white/90 md:text-[1.125rem]">
            {subtitle}
          </p>
        )}

        {steps && (
          <ol
            aria-label="Donation steps"
            className="mt-[1.75rem] inline-flex flex-wrap items-center gap-[0.25rem] rounded-full bg-white/15 p-[0.375rem] backdrop-blur-md"
          >
            {steps.map((label, index) => {
              const stepNumber = index + 1;
              const isDone = stepNumber < currentStep;
              const isCurrent = stepNumber === currentStep;
              return (
                <li
                  key={label}
                  aria-current={isCurrent ? 'step' : undefined}
                  className={`flex items-center gap-[0.5rem] rounded-full py-[0.375rem] pl-[0.375rem] pr-[0.875rem] font-inter text-[0.875rem] font-medium ${
                    isCurrent ? 'bg-white text-[#0b3954]' : 'text-white/90'
                  }`}
                >
                  <span
                    className={`flex h-[1.75rem] w-[1.75rem] items-center justify-center rounded-full font-urbanist text-[0.875rem] font-bold ${
                      isCurrent
                        ? 'bg-[#0b3954] text-white'
                        : isDone
                        ? 'bg-[#f4a261] text-[#0b3954]'
                        : 'border border-white/60'
                    }`}
                  >
                    {isDone ? <Check className="h-[0.875rem] w-[0.875rem]" aria-hidden="true" /> : stepNumber}
                  </span>
                  <span className={isCurrent ? '' : 'sr-only sm:not-sr-only'}>
                    {isDone && <span className="sr-only">Done: </span>}
                    {label}
                  </span>
                </li>
              );
            })}
          </ol>
        )}

        {children}
      </div>
    </section>
  );
};

export default PageBanner;
