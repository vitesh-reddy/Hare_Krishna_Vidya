import HeroSection from './components/HeroSection';
import KitsShowcase from './components/KitsShowcase';
import GrocerySection from './components/GrocerySection';
import ImpactSection from './components/ImpactSection';
import HowItWorks from './components/HowItWorks';
import TransparencySection from './components/TransparencySection';
import { useData } from '../../../contexts/DataContext';
import { useEffect } from 'react';

const DonateItemsPage = () => {
  const { kits, groceryItems, fetchKits, fetchGroceryItems, error } = useData();
  useEffect(() => {
    if (!kits.length) fetchKits();
    if (!groceryItems.length) fetchGroceryItems();
  }, []);
  if (error.kits || error.groceryItems) return (
    <div role="alert" className="flex min-h-[60vh] items-center justify-center bg-neutral-background px-[1.5rem] text-center font-inter text-[#b42318]">
      Error: {error.kits || error.groceryItems}
    </div>
  );
  return (
    <div className="min-h-screen bg-neutral-background">
      <HeroSection />
      <KitsShowcase />
      <GrocerySection />
      <ImpactSection />
      <HowItWorks />
      <TransparencySection />
    </div>
  );
};

export default DonateItemsPage;
