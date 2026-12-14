import { useRef } from 'react';
import KitCard from './KitCard';
import WhiteGlowDiv from '../../../../components/common/WhiteGlowDiv';
import { useData } from '../../../../contexts/DataContext';
import { Card } from '../../../components/ui/card';
import { Skeleton } from '../../../components/ui/skeleton';

const KitCardSkeleton = () => (
  <Card className="flex flex-col overflow-hidden">
    <Skeleton className="aspect-[4/3] rounded-none" />
    <div className="flex flex-1 flex-col p-[1.5rem]">
      <div className="flex items-start justify-between gap-[1rem]">
        <div className="w-[60%] space-y-[0.375rem]">
          <Skeleton className="h-[1.75rem] w-full" />
          <Skeleton className="h-[1.75rem] w-[65%]" />
        </div>
        <Skeleton className="h-[1.75rem] w-[4.5rem]" />
      </div>
      <Skeleton className="mt-[0.75rem] h-[1rem] w-[85%]" />
      <Skeleton className="mt-[1.5rem] h-[1rem] w-[40%]" />
      <div className="mt-[0.75rem] space-y-[0.625rem]">
        <Skeleton className="h-[0.875rem] w-[55%]" />
        <Skeleton className="h-[0.875rem] w-[45%]" />
        <Skeleton className="h-[0.875rem] w-[50%]" />
      </div>
      <div className="mt-auto pt-[1.5rem]">
        <div className="flex items-center justify-between gap-[0.75rem] border-t border-[#e0e0e0] pt-[1.25rem]">
          <Skeleton className="h-[1rem] w-[6rem]" />
          <Skeleton className="h-[2.875rem] w-[8.5rem] rounded-full" />
        </div>
        <Skeleton className="ml-auto mt-[0.75rem] h-[0.875rem] w-[6rem]" />
        <div className="mt-[1rem] grid gap-[0.625rem]">
          <Skeleton className="h-[2.75rem] w-full rounded-full" />
          <Skeleton className="h-[2.75rem] w-full rounded-full" />
        </div>
      </div>
    </div>
  </Card>
);

const KitsShowcase = () => {
  const { kits, isLoading, error } = useData();
  const loadStarted = useRef(false);
  if (isLoading.kits) loadStarted.current = true;
  // Before the first fetch starts there is one render with no kits yet; treat it as loading so nothing flashes or jumps.
  const showSkeleton = isLoading.kits || (!loadStarted.current && kits.length === 0 && !error.kits);

  return (
    <section id="kits-showcase" className="scroll-mt-[6rem] py-[4rem] md:py-[5rem]">
      <div className="mx-auto max-w-[80rem] px-[1.5rem] md:px-[2.5rem]">
        <div className="mb-[3rem] text-center">
          <WhiteGlowDiv text="Donation Kits" />
          <h2 className="font-urbanist text-[2rem] font-extrabold text-[#2c2c2c] md:text-[2.75rem]">
            Choose Your <span className="text-accent-yellow [font-style:oblique_6deg]">Impact</span>
          </h2>
          <p className="mx-auto mt-[1rem] max-w-[36rem] font-inter text-[1rem] font-medium text-[#656565]">
            Each kit is carefully curated to address specific needs in underserved communities
          </p>
        </div>
        
        {showSkeleton ? (
          <div role="status" className="grid animate-appear gap-[2rem] md:grid-cols-2 lg:grid-cols-3">
            <span className="sr-only">Loading kits</span>
            {[0, 1, 2].map((i) => (
              <KitCardSkeleton key={i} />
            ))}
          </div>
        ) : (
          <div className="grid gap-[2rem] md:grid-cols-2 lg:grid-cols-3">
            {kits.map((kit) => (
              <KitCard key={kit._id} kit={kit} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default KitsShowcase;
