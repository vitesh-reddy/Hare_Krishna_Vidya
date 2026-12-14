import React, { useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import BlurImage from '../../../../components/common/BlurImage';
import QuantityStepper from '../../../components/QuantityStepper';
import { useCart } from '../../../contexts/CartContext';
import { ShoppingCart, Eye } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast, { Toaster } from 'react-hot-toast';

interface Kit {
  _id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  items: string[];
}

interface KitCardProps {
  kit: Kit;
}

const KitCard: React.FC<KitCardProps> = ({ kit }) => {
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);
  const [showDetails, setShowDetails] = useState(false);

  const handleAddToCart = () => {
      addToCart({
        id: kit._id,
        name: kit.name,
        price: kit.price,
        image: kit.image,
        items: kit.items,
        description: kit.description,
        type: 'Kit'
      }, quantity);
    console.log(`Added ${quantity} ${kit.name}(s) to cart`);  
  };

  const handleViewDetails = () => {
    navigate(`/donate?kit=${kit._id}`);
  };

  const incrementQuantity = () => {
    setQuantity(prev => prev + 1);
  };

  const decrementQuantity = () => {
    setQuantity(prev => Math.max(1, prev - 1));
  };

  return (
    <Card className="flex flex-col overflow-hidden">
      <BlurImage
        src={kit.image}
        alt={kit.name}
        sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw"
        className="aspect-[4/3] bg-[#edf2f7]"
        imgClassName="object-cover"
      />

      <div className="flex flex-1 flex-col p-[1.5rem]">
        <div className="flex items-start justify-between gap-[1rem]">
          <h3 className="font-urbanist text-[1.5rem] font-bold leading-tight text-[#2c2c2c]">{kit.name}</h3>
          <p className="shrink-0 text-right">
            <span className="block font-urbanist text-[1.5rem] font-bold leading-none text-[#2c2c2c]">
              ₹{kit.price.toLocaleString()}
            </span>
            <span className="font-inter text-[0.75rem] font-semibold text-[#656565]">per kit</span>
          </p>
        </div>
        <p className="mt-[0.5rem] font-inter text-[0.9375rem] leading-relaxed text-[#656565]">{kit.description}</p>

        <div className="mt-[1.25rem]">
          <div className="flex items-center justify-between">
            <h4 className="font-inter text-[0.875rem] font-semibold text-[#2c2c2c]">What's included:</h4>
            <Button
              variant="link"
              size="sm"
              onClick={() => setShowDetails(!showDetails)}
              aria-expanded={showDetails}
              className="h-auto px-0 text-[#a63f26]"
            >
              <Eye aria-hidden="true" />
              {showDetails ? 'Hide' : 'View All'}
            </Button>
          </div>

          <ul className="mt-[0.5rem] space-y-[0.375rem] font-inter text-[0.875rem] text-[#656565]">
            {(showDetails ? kit.items : kit.items.slice(0, 3)).map((item, index) => (
              <li key={index} className="flex items-center gap-[0.625rem]">
                <span className="h-[0.4375rem] w-[0.4375rem] shrink-0 rounded-full bg-[#e76f51]" aria-hidden="true" />
                {item}
              </li>
            ))}
            {!showDetails && kit.items.length > 3 && (
              <li className="font-medium text-[#a63f26]">+ {kit.items.length - 3} more items</li>
            )}
          </ul>
        </div>

        <div className="mt-auto pt-[1.5rem]">
          <div className="flex flex-wrap items-center justify-between gap-[0.75rem] border-t border-[#e0e0e0] pt-[1.25rem]">
            <label htmlFor={`kit-quantity-${kit._id}`} className="font-inter text-[0.875rem] font-medium text-[#2c2c2c]">
              Number of kits:
            </label>
            <QuantityStepper
              id={`kit-quantity-${kit._id}`}
              label="number of kits"
              value={quantity}
              onDecrease={decrementQuantity}
              onIncrease={incrementQuantity}
              onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
            />
          </div>
          <p className="mt-[0.5rem] text-right font-inter text-[0.875rem] text-[#656565]">
            Total: <span className="font-semibold text-[#2c2c2c]">₹{(kit.price * quantity).toLocaleString()}</span>
          </p>

          <div className="mt-[1rem] grid gap-[0.625rem]">
            <Button onClick={handleAddToCart} className="w-full">
              <ShoppingCart aria-hidden="true" />
              Add {quantity} to Cart
            </Button>
            <Button onClick={handleViewDetails} variant="outline" className="w-full">
              <Eye aria-hidden="true" />
              View Details & Donate
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default KitCard;