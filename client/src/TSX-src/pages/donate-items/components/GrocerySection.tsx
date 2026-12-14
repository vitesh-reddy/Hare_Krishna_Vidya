
import React, { useRef } from 'react';
import GroceryItemCard from './GroceryItemCard';
import WhiteGlowDiv from '../../../../components/common/WhiteGlowDiv';
import { ShoppingCart } from 'lucide-react';
import { useData } from '../../../../contexts/DataContext';
import { Card } from '../../../components/ui/card';
import { Skeleton } from '../../../components/ui/skeleton';

const GroceryItemCardSkeleton = () => (
  <Card className="flex flex-col overflow-hidden">
    <Skeleton className="aspect-[4/3] rounded-none" />
    <div className="flex flex-1 flex-col p-[1.5rem]">
      <div className="flex items-start justify-between gap-[1rem]">
        <Skeleton className="h-[1.5rem] w-[55%]" />
        <Skeleton className="h-[1.5rem] w-[3.5rem]" />
      </div>
      <Skeleton className="mt-[1rem] h-[2rem] w-[7rem] rounded-full" />
      <div className="mt-auto pt-[1.5rem]">
        <div className="flex items-center justify-between gap-[0.75rem] border-t border-[#e0e0e0] pt-[1.25rem]">
          <Skeleton className="h-[1rem] w-[4.5rem]" />
          <Skeleton className="h-[2.875rem] w-[8.5rem] rounded-full" />
        </div>
        <Skeleton className="ml-auto mt-[0.75rem] h-[0.875rem] w-[5rem]" />
        <div className="mt-[1rem] grid gap-[0.625rem]">
          <Skeleton className="h-[2.75rem] w-full rounded-full" />
          <Skeleton className="h-[2.75rem] w-full rounded-full" />
        </div>
      </div>
    </div>
  </Card>
);

const GrocerySection = () => {
  const { groceryItems, isLoading, error } = useData();
  const loadStarted = useRef(false);
  if (isLoading.groceryItems) loadStarted.current = true;
  // Before the first fetch starts there is one render with no items yet; treat it as loading so nothing flashes or jumps.
  const showSkeleton = isLoading.groceryItems || (!loadStarted.current && groceryItems.length === 0 && !error.groceryItems);

  return (
    <section id="grocery-section" className="scroll-mt-[6rem] py-[4rem] md:py-[5rem]">
      <div className="mx-auto max-w-[80rem] px-[1.5rem] md:px-[2.5rem]">
        <div className="mb-[3rem] text-center">
          <WhiteGlowDiv text="Grocery Items" />
          <h2 className="font-urbanist text-[2rem] font-extrabold text-[#2c2c2c] md:text-[2.75rem]">
            Individual <span className="text-accent-yellow [font-style:oblique_6deg]">Grocery Items</span>
          </h2>
          <p className="mx-auto mt-[1rem] max-w-[36rem] font-inter text-[1rem] font-medium text-[#656565]">
            Choose specific grocery items to donate and help families with their daily nutrition needs
          </p>
        </div>
        
        {showSkeleton ? (
          <div role="status" className="grid animate-appear gap-[2rem] md:grid-cols-2 lg:grid-cols-3">
            <span className="sr-only">Loading grocery items</span>
            {[0, 1, 2].map((i) => (
              <GroceryItemCardSkeleton key={i} />
            ))}
          </div>
        ) : (
          <div className="grid gap-[2rem] md:grid-cols-2 lg:grid-cols-3">
            {groceryItems.map((item) => (
              <GroceryItemCard key={item._id} item={item} />
            ))}
          </div>
        )}

        <div className="mx-auto mt-[3rem] flex max-w-[36rem] items-start gap-[1rem] rounded-[1.5rem] bg-[#edf2f7] p-[1.25rem] md:items-center">
          <span className="flex h-[2.75rem] w-[2.75rem] shrink-0 items-center justify-center rounded-full bg-[#F4A261]/40">
            <ShoppingCart className="h-[1.25rem] w-[1.25rem] text-[#0b3954]" aria-hidden="true" />
          </span>
          <p className="font-inter text-[0.9375rem] text-[#2c2c2c]">
            <span className="font-semibold">Pro Tip: </span>
            Add multiple items to your cart for a complete grocery donation package!
          </p>
        </div>
      </div>
    </section>
  );
};

export default GrocerySection;
