
import React from 'react';
import { useCart } from '../contexts/CartContext';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import QuantityStepper from '../components/QuantityStepper';
import PageBanner from '../../components/common/PageBanner';
import BlurImage from '../../components/common/BlurImage';
import { Trash2, ArrowLeft, BadgeCheck, Lock, Mail } from 'lucide-react';

const Cart = () => {
  const { cartItems, removeFromCart, updateQuantity, getTotalItems, getTotalPrice, clearCart } = useCart();
  const navigate = useNavigate();

  const handleCheckout = () => {
    if (cartItems.length === 0) return;
    navigate('/donate', { state: { cartItems } });
  };

  const breadcrumb = [
    { label: 'Donate Items', onClick: () => navigate('/donate-items') },
    { label: 'Kits', onClick: () => navigate('/donate-items/?scrollTo=kits') },
    { label: 'Cart' },
  ];

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-neutral-background pb-[4rem]">
        <PageBanner
          image="/assets/img_image_14.png"
          breadcrumb={breadcrumb}
          title="Your Cart is Empty"
          subtitle="Add some kits to your cart to make a difference!"
        >
          <Button size="lg" onClick={() => navigate('/donate-items/?scrollTo=kits')} className="mt-[1.75rem]">
            <ArrowLeft aria-hidden="true" />
            Browse Kits
          </Button>
        </PageBanner>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-background pb-[4rem]">
      <PageBanner
        image="/assets/img_image_14.png"
        breadcrumb={breadcrumb}
        title="Your Donation Cart"
        subtitle={`${getTotalItems()} ${getTotalItems() === 1 ? 'item' : 'items'} selected for donation`}
        className="pb-[6rem] md:pb-[7.5rem]"
      />

      <div className="relative z-10 mx-auto -mt-[4rem] grid max-w-[72rem] grid-cols-1 gap-[1.5rem] px-[1.5rem] md:-mt-[5rem] md:px-[2.5rem] lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-[2rem]">
        <Card className="p-[1.25rem] md:p-[2rem]">
          <div className="flex flex-wrap items-center justify-between gap-[0.75rem]">
            <h2 className="font-urbanist text-[1.5rem] font-bold text-[#2c2c2c]">Items in your cart</h2>
            <Button variant="ghost" size="sm" onClick={() => navigate('/donate-items/?scrollTo=kits')}>
              <ArrowLeft aria-hidden="true" />
              Continue Shopping
            </Button>
          </div>

          <ul className="mt-[0.5rem] divide-y divide-[#e0e0e0]">
            {cartItems.map((item) => (
              <li
                key={item.id}
                className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-[1rem] gap-y-[1rem] py-[1.25rem] sm:grid-cols-[6rem_minmax(0,1fr)_auto] sm:items-center"
              >
                <BlurImage
                  src={item.image}
                  alt={item.name}
                  sizes="96px"
                  className="h-[4.5rem] w-[4.5rem] rounded-[1rem] bg-[#edf2f7] sm:h-[6rem] sm:w-[6rem]"
                  imgClassName="object-cover"
                />
                <div className="min-w-0">
                  <h3 className="font-urbanist text-[1.125rem] font-bold text-[#2c2c2c] md:text-[1.25rem]">{item.name}</h3>
                  <p className="mt-[0.25rem] line-clamp-2 font-inter text-[0.875rem] text-[#656565]">{item.description}</p>
                  <p className="mt-[0.375rem] font-inter text-[0.875rem] font-semibold text-[#c24b2e]">
                    ₹{item.price.toLocaleString()} each
                  </p>
                </div>

                <div className="col-span-2 flex flex-wrap items-center justify-between gap-[0.75rem] sm:col-span-1 sm:flex-col sm:items-end">
                  <QuantityStepper
                    label={`quantity of ${item.name}`}
                    value={item.quantity}
                    onDecrease={() => updateQuantity(item.id, item.quantity - 1)}
                    onIncrease={() => updateQuantity(item.id, item.quantity + 1)}
                    onChange={(e) => updateQuantity(item.id, parseInt(e.target.value) || 1)}
                  />
                  <p className="font-urbanist text-[1.375rem] font-bold text-[#2c2c2c]">
                    ₹{(item.price * item.quantity).toLocaleString()}
                  </p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeFromCart(item.id)}
                    className="text-[#b42318] hover:bg-[#fef3f2] hover:text-[#912018]"
                  >
                    <Trash2 aria-hidden="true" />
                    Remove
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </Card>

        <aside className="h-fit rounded-[1.5rem] bg-[#edf2f7] p-[1.5rem] shadow-custom-mission-vision lg:sticky lg:top-[7rem]">
          <div className="inline-flex items-center gap-[0.5rem] rounded-[24px] bg-gradient-to-r from-[#e8e8e8] to-white px-[1rem] py-[0.625rem] shadow-custom-numKeys">
            <img src="/assets/img_shines.png" alt="" className="h-[1rem] w-[1rem]" />
            <h2 className="font-inter text-[0.9375rem] font-semibold text-black">Donation Summary</h2>
          </div>

          <ul className="mt-[1.25rem] space-y-[0.5rem] font-inter text-[0.875rem] text-[#2c2c2c]">
            {cartItems.map((item) => (
              <li key={item.id} className="flex justify-between gap-[1rem]">
                <span className="text-[#656565]">{item.name} × {item.quantity}</span>
                <span className="font-semibold">₹{(item.price * item.quantity).toLocaleString()}</span>
              </li>
            ))}
          </ul>

          <div className="mt-[1.25rem] border-t border-[#cfcfcf] pt-[1.25rem]">
            <p className="font-urbanist text-[2.75rem] font-bold leading-none text-[#2c2c2c]">
              ₹{getTotalPrice().toLocaleString()}
            </p>
            <p className="mt-[0.5rem] font-inter text-[0.9375rem] font-semibold text-[#656565]">Total</p>
          </div>

          <ul className="mt-[1.25rem] space-y-[0.625rem] border-t border-[#cfcfcf] pt-[1.25rem] font-inter text-[0.875rem] text-[#2c2c2c]">
            <li className="flex items-center gap-[0.625rem]">
              <BadgeCheck className="h-[1.125rem] w-[1.125rem] shrink-0 text-[#c24b2e]" aria-hidden="true" />
              80G Tax Exemption Available
            </li>
            <li className="flex items-center gap-[0.625rem]">
              <Lock className="h-[1.125rem] w-[1.125rem] shrink-0 text-[#c24b2e]" aria-hidden="true" />
              Secure Payment Gateway
            </li>
            <li className="flex items-center gap-[0.625rem]">
              <Mail className="h-[1.125rem] w-[1.125rem] shrink-0 text-[#c24b2e]" aria-hidden="true" />
              Instant Receipt & Updates
            </li>
          </ul>

          <Button size="lg" onClick={handleCheckout} className="mt-[1.5rem] w-full">
            Proceed to Donation
          </Button>
          <Button variant="outline" onClick={clearCart} className="mt-[0.75rem] w-full">
            Clear Cart
          </Button>
        </aside>
      </div>
    </div>
  );
};

export default Cart;
