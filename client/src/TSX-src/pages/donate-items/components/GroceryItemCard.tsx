import React, { useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import BlurImage from '../../../../components/common/BlurImage';
import QuantityStepper from '../../../components/QuantityStepper';
import { useCart } from '../../../contexts/CartContext';
import { ShoppingCart, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface GroceryItem {
  _id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  unit: string;
  serves: string;
}

interface GroceryItemCardProps {
  item: GroceryItem;
}

const GroceryItemCard: React.FC<GroceryItemCardProps> = ({ item }) => {
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);

  const handleAddToCart = () => {
      addToCart({
        id: item._id,
        name: item.name,
        price: item.price,
        image: item.image,
        items: [item.serves],
        description: item.description,
        type: 'GroceryItem'
      }, quantity);
    
    console.log(`Added ${quantity} ${item.name}(s) to cart`);  
  };

  const handleDonateNow = () => {
    console.log("j", item._id);
    navigate(`/donate?kit=${item._id}`);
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
        src={item.image}
        alt={item.name}
        sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw"
        className="aspect-[4/3] bg-[#edf2f7]"
        imgClassName="object-cover"
      />

      <div className="flex flex-1 flex-col p-[1.5rem]">
        <div className="flex items-start justify-between gap-[1rem]">
          <h3 className="font-urbanist text-[1.25rem] font-bold leading-tight text-[#2c2c2c]">{item.name}</h3>
          <p className="shrink-0 font-urbanist text-[1.375rem] font-bold leading-none text-[#2c2c2c]">
            ₹{item.price.toLocaleString()}
          </p>
        </div>
        {item.description && (
          <p className="mt-[0.5rem] font-inter text-[0.875rem] leading-relaxed text-[#656565]">{item.description}</p>
        )}

        <p className="mt-[1rem] inline-flex w-fit items-center gap-[0.5rem] rounded-full bg-[#F4A261]/20 px-[0.875rem] py-[0.375rem] font-inter text-[0.875rem] font-medium text-[#7a3a12]">
          <Users className="h-[1rem] w-[1rem]" aria-hidden="true" />
          {item.serves}
        </p>

        <div className="mt-auto pt-[1.5rem]">
          <div className="flex flex-wrap items-center justify-between gap-[0.75rem] border-t border-[#e0e0e0] pt-[1.25rem]">
            <label htmlFor={`grocery-quantity-${item._id}`} className="font-inter text-[0.875rem] font-medium text-[#2c2c2c]">
              Quantity:
            </label>
            <QuantityStepper
              id={`grocery-quantity-${item._id}`}
              label="quantity"
              value={quantity}
              onDecrease={decrementQuantity}
              onIncrease={incrementQuantity}
              onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
            />
          </div>
          <p className="mt-[0.5rem] text-right font-inter text-[0.875rem] text-[#656565]">
            Total: <span className="font-semibold text-[#2c2c2c]">₹{(item.price * quantity).toLocaleString()}</span>
          </p>

          <div className="mt-[1rem] grid gap-[0.625rem]">
            <Button onClick={handleAddToCart} className="w-full">
              <ShoppingCart aria-hidden="true" />
              Add {quantity} to Cart
            </Button>
            <Button onClick={handleDonateNow} variant="outline" className="w-full">
              Donate Now
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default GroceryItemCard;