
import React from 'react';
import { Button } from './ui/button';
import { useCart } from '../contexts/CartContext';
import { useNavigate } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';

const CartButton = () => {
  const { getTotalItems } = useCart();
  const navigate = useNavigate();
  const itemCount = getTotalItems();

  return (
    <Button
      variant="ghost"
      onClick={() => navigate('/cart')}
      aria-label={itemCount > 0 ? `Cart, ${itemCount} ${itemCount === 1 ? 'item' : 'items'}` : 'Cart'}
      className="relative px-[0.75rem] font-medium [&_svg]:size-[1rem]"
    >
      <ShoppingCart aria-hidden="true" />
      {itemCount > 0 && (
        <span className="absolute -top-[0.25rem] right-[0.125rem] flex h-[1.125rem] min-w-[1.125rem] items-center justify-center rounded-full bg-[#c24b2e] px-[0.25rem] text-[0.6875rem] font-semibold text-white" aria-hidden="true">
          {itemCount}
        </span>
      )}
      <span className="hidden md:inline text-[0.8rem] text-neutral-dark">Cart</span>
    </Button>
  );
};

export default CartButton;
