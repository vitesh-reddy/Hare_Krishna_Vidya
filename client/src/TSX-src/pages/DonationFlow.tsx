import React, { useState } from 'react';
import { useSearchParams, useNavigate, useLocation, Link } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card } from '../components/ui/card';
import { AlertCircle, ArrowLeft, BadgeCheck, CreditCard, Lock, Mail, Package, Users } from 'lucide-react';
import { useData } from '../../contexts/DataContext';
import { toast } from 'react-hot-toast';
import PageBanner from '../../components/common/PageBanner';
import BlurImage from '../../components/common/BlurImage';

const DonationFlow = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { cartItems } = useCart();
  const { getKitById, getGroceryItemById } = useData();
  const [isProcessing, setIsProcessing] = useState(false);
  const kitId = searchParams.get('kit');
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState(() => {
    const storedData = JSON.parse(localStorage.getItem('donorData')) || {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      address: '',
      city: '',
      state: '',
      pincode: '',
    };
    return storedData;
  });
  const [paymentError, setPaymentError] = useState(null);

  const isCartMode = location.state?.cartItems && location.state.cartItems.length > 0;
  const selectedCartItems = location.state?.cartItems || [];
  const selectedKit = getKitById(kitId);
  const selectedGroceryItem = getGroceryItemById(kitId);

  const totalAmount = isCartMode
    ? selectedCartItems.reduce((total, item) => total + item.price * item.quantity, 0)
    : selectedKit?.price || selectedGroceryItem?.price || 0;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const updatedFormData = {
        ...prev,
        [name]: value,
      };
      localStorage.setItem('donorData', JSON.stringify(updatedFormData));
      return updatedFormData;
    });
  };

  const handleContinue = async () => {
    if (step < 3) {
      setStep(step + 1);
    } else {
      try {
        setIsProcessing(true);
        toast.loading('Payment Processing');
        const baseUrl = import.meta.env.VITE_BACKEND_URL;
        const items = isCartMode
          ? selectedCartItems.map((item) => ({
              itemId: item.id,
              itemType: item.type,
              quantity: item.quantity,
            }))
          : [
              {
                itemId: kitId,
                itemType: selectedKit ? 'Kit' : 'GroceryItem',
                quantity: 1,
              },
            ];

        const response = await fetch(`${baseUrl}/api/payments/stripe/create-checkout-session`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            donationType: 'items',
            items,
            donorInfo: {
              firstName: formData.firstName,
              lastName: formData.lastName,
              email: formData.email,
              phone: formData.phone,
              address: formData.address,
              city: formData.city,
              state: formData.state,
              pincode: formData.pincode,
            },
          }),
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || 'Failed to initiate payment');
        }

        toast.dismiss();
        window.location.href = data.url;
      } catch (error) {
        toast.dismiss();
        setIsProcessing(false);
        setPaymentError(error.message);
        toast.error(error.message || 'An error occurred during payment.');
      }
    }
  };

  const handleBackNavigation = () => {
    if (step === 1) {
      if (isCartMode) {
        navigate('/cart');
      } else {
        navigate('../donate-items/?scrollTo=kits');
      }
    } else {
      setStep(step - 1);
    }
  };

  const steps = [isCartMode ? 'Your items' : 'Your item', 'Your details', 'Review & pay'];
  const itemCount = isCartMode
    ? selectedCartItems.reduce((total, item) => total + item.quantity, 0)
    : 1;

  const renderSummary = () => (
    <aside className="h-fit rounded-[1.5rem] bg-[#edf2f7] p-[1.5rem] shadow-custom-mission-vision lg:sticky lg:top-[7rem]">
      <div className="inline-flex items-center gap-[0.5rem] rounded-[24px] bg-gradient-to-r from-[#e8e8e8] to-white px-[1rem] py-[0.625rem] shadow-custom-numKeys">
        <img src="/assets/img_shines.png" alt="" className="h-[1rem] w-[1rem]" />
        <span className="font-inter text-[0.9375rem] font-semibold text-black">Your gift</span>
      </div>
      <p className="mt-[1.25rem] font-urbanist text-[2.75rem] font-bold leading-none text-[#2c2c2c]">
        ₹{totalAmount.toLocaleString()}
      </p>
      <p className="mt-[0.5rem] font-inter text-[0.9375rem] font-semibold text-[#656565]">
        Total Donation Amount
      </p>
      <div className="mt-[1.25rem] border-t border-[#cfcfcf] pt-[1.25rem]">
        <p className="font-urbanist text-[2rem] font-bold leading-none text-[#2c2c2c]">{itemCount}</p>
        <p className="mt-[0.375rem] font-inter text-[0.875rem] font-semibold text-[#656565]">
          {itemCount === 1 ? 'Item' : 'Items'} to deliver
        </p>
      </div>
      <ul className="mt-[1.5rem] space-y-[0.625rem] border-t border-[#cfcfcf] pt-[1.25rem] font-inter text-[0.875rem] text-[#2c2c2c]">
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
    </aside>
  );

  const renderItemDetails = (item, isKit) => (
    <div className="flex flex-col gap-[1.25rem] sm:flex-row sm:items-start">
      <BlurImage
        src={item.image}
        alt={item.name}
        sizes="(min-width: 640px) 128px, 100vw"
        className="h-[8rem] w-full shrink-0 rounded-[1.25rem] bg-[#edf2f7] sm:w-[8rem]"
        imgClassName="object-cover"
      />
      <div className="flex-1">
        <h3 className="font-urbanist text-[1.375rem] font-bold text-[#2c2c2c]">{item.name}</h3>
        <p className="mt-[0.375rem] font-inter text-[0.9375rem] leading-relaxed text-[#656565]">{item.description}</p>
        {!isKit && (
          <p className="mt-[0.375rem] flex items-center gap-[0.375rem] font-inter text-[0.875rem] text-[#656565]">
            <Users className="h-[1rem] w-[1rem]" aria-hidden="true" />
            Serves: {item.serves}
          </p>
        )}
        <p className="mt-[0.75rem] flex items-center gap-[0.5rem] font-inter text-[0.9375rem] font-semibold text-[#c24b2e]">
          <Package className="h-[1.125rem] w-[1.125rem]" aria-hidden="true" />
          Suggested: ₹{item.price.toLocaleString()}
        </p>
      </div>
    </div>
  );

  const renderStep1 = () => (
    <div>
      <h2 className="font-urbanist text-[1.5rem] font-bold text-[#2c2c2c] md:text-[1.75rem]">
        {isCartMode ? 'Your Selected Items' : 'Kit Details & Donation Amount'}
      </h2>
      {isCartMode ? (
        <ul className="mt-[1.5rem] divide-y divide-[#e0e0e0]">
          {selectedCartItems.map((item) => (
            <li key={item.id} className="flex items-center gap-[1rem] py-[1rem] first:pt-0">
              <BlurImage
                src={item.image}
                alt={item.name}
                sizes="72px"
                className="h-[4.5rem] w-[4.5rem] shrink-0 rounded-[1rem] bg-[#edf2f7]"
                imgClassName="object-cover"
              />
              <div className="min-w-0 flex-1">
                <h3 className="font-urbanist text-[1.125rem] font-bold text-[#2c2c2c]">{item.name}</h3>
                <p className="truncate font-inter text-[0.875rem] text-[#656565]">{item.description}</p>
                <p className="mt-[0.25rem] font-inter text-[0.875rem] font-semibold text-[#c24b2e]">
                  ₹{item.price.toLocaleString()} × {item.quantity}
                </p>
              </div>
              <span className="font-urbanist text-[1.25rem] font-bold text-[#2c2c2c]">
                ₹{(item.price * item.quantity).toLocaleString()}
              </span>
            </li>
          ))}
        </ul>
      ) : selectedKit ? (
        <div className="mt-[1.5rem]">
          {renderItemDetails(selectedKit, true)}
          <div className="mt-[1.75rem] rounded-[1.25rem] border border-[#f4a261] bg-gradient-to-b from-white to-[#F4A261]/20 p-[1.25rem] md:p-[1.5rem]">
            <h3 className="flex items-center gap-[0.5rem] font-urbanist text-[1.125rem] font-bold text-[#2c2c2c]">
              <Package className="h-[1.25rem] w-[1.25rem] text-[#c24b2e]" aria-hidden="true" />
              What's Included in This Kit
            </h3>
            <ul className="mt-[1rem] grid gap-[0.625rem] md:grid-cols-2">
              {selectedKit.items.map((item, index) => (
                <li key={index} className="flex items-center gap-[0.75rem] rounded-[0.875rem] bg-white px-[0.875rem] py-[0.625rem] font-inter text-[0.9375rem] font-medium text-[#2c2c2c]">
                  <span className="h-[0.5rem] w-[0.5rem] shrink-0 rounded-full bg-[#e76f51]" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
            <p className="mt-[1rem] font-inter text-[0.875rem] text-[#656565]">
              Each kit is carefully assembled with quality items and delivered directly to beneficiaries in underserved communities.
            </p>
          </div>
        </div>
      ) : (
        selectedGroceryItem && <div className="mt-[1.5rem]">{renderItemDetails(selectedGroceryItem, false)}</div>
      )}
    </div>
  );

  const renderStep2 = () => (
    <div>
      <h2 className="font-urbanist text-[1.5rem] font-bold text-[#2c2c2c] md:text-[1.75rem]">Your details</h2>
      <p className="mt-[0.5rem] font-inter text-[0.9375rem] text-[#656565]">
        Your receipt goes to this email address. Fields marked <span className="text-[#c24b2e]">*</span> are required.
      </p>
      <div className="mt-[1.5rem] grid grid-cols-1 gap-[1.25rem] md:grid-cols-2">
        <div className="space-y-[0.5rem]">
          <Label htmlFor="firstName">First name <span className="text-[#c24b2e]" aria-hidden="true">*</span></Label>
          <Input
            id="firstName"
            name="firstName"
            autoComplete="given-name"
            value={formData.firstName}
            onChange={handleInputChange}
            required
          />
        </div>
        <div className="space-y-[0.5rem]">
          <Label htmlFor="lastName">Last name <span className="text-[#c24b2e]" aria-hidden="true">*</span></Label>
          <Input
            id="lastName"
            name="lastName"
            autoComplete="family-name"
            value={formData.lastName}
            onChange={handleInputChange}
            required
          />
        </div>
        <div className="space-y-[0.5rem]">
          <Label htmlFor="email">Email address <span className="text-[#c24b2e]" aria-hidden="true">*</span></Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={formData.email}
            onChange={handleInputChange}
            required
          />
        </div>
        <div className="space-y-[0.5rem]">
          <Label htmlFor="phone">Phone number <span className="text-[#c24b2e]" aria-hidden="true">*</span></Label>
          <Input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            value={formData.phone}
            onChange={handleInputChange}
            required
          />
        </div>
        <div className="space-y-[0.5rem] md:col-span-2">
          <Label htmlFor="address">Address</Label>
          <Input
            id="address"
            name="address"
            autoComplete="street-address"
            value={formData.address}
            onChange={handleInputChange}
          />
        </div>
      </div>
      <div className="mt-[1.25rem] grid grid-cols-1 gap-[1.25rem] md:grid-cols-3">
        <div className="space-y-[0.5rem]">
          <Label htmlFor="city">City</Label>
          <Input
            id="city"
            name="city"
            autoComplete="address-level2"
            value={formData.city}
            onChange={handleInputChange}
          />
        </div>
        <div className="space-y-[0.5rem]">
          <Label htmlFor="state">State</Label>
          <Input
            id="state"
            name="state"
            autoComplete="address-level1"
            value={formData.state}
            onChange={handleInputChange}
          />
        </div>
        <div className="space-y-[0.5rem]">
          <Label htmlFor="pincode">Pincode</Label>
          <Input
            id="pincode"
            name="pincode"
            inputMode="numeric"
            autoComplete="postal-code"
            value={formData.pincode}
            onChange={handleInputChange}
          />
        </div>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div>
      <h2 className="font-urbanist text-[1.5rem] font-bold text-[#2c2c2c] md:text-[1.75rem]">Review and pay</h2>
      <dl className="mt-[1.5rem] divide-y divide-[#e0e0e0] rounded-[1.25rem] border border-[#e0e0e0] px-[1.25rem] font-inter text-[0.9375rem]">
        {isCartMode ? (
          selectedCartItems.map((item) => (
            <div key={item.id} className="flex flex-wrap justify-between gap-[0.5rem] py-[0.875rem]">
              <dt className="text-[#656565]">
                {item.name} × {item.quantity}
              </dt>
              <dd className="font-semibold text-[#2c2c2c]">₹{(item.price * item.quantity).toLocaleString()}</dd>
            </div>
          ))
        ) : selectedKit ? (
          <div className="flex flex-wrap justify-between gap-[0.5rem] py-[0.875rem]">
            <dt className="text-[#656565]">Kit</dt>
            <dd className="font-semibold text-[#2c2c2c]">{selectedKit.name}</dd>
          </div>
        ) : (
          selectedGroceryItem && (
            <div className="flex flex-wrap justify-between gap-[0.5rem] py-[0.875rem]">
              <dt className="text-[#656565]">Grocery Item</dt>
              <dd className="font-semibold text-[#2c2c2c]">{selectedGroceryItem.name}</dd>
            </div>
          )
        )}
        <div className="flex flex-wrap justify-between gap-[0.5rem] py-[0.875rem]">
          <dt className="text-[#656565]">Donor</dt>
          <dd className="font-semibold text-[#2c2c2c]">
            {formData.firstName} {formData.lastName}
          </dd>
        </div>
        <div className="flex flex-wrap justify-between gap-[0.5rem] py-[0.875rem]">
          <dt className="text-[#656565]">Email</dt>
          <dd className="break-all font-semibold text-[#2c2c2c]">{formData.email}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-[0.5rem] py-[1rem]">
          <dt className="font-semibold text-[#2c2c2c]">Total amount</dt>
          <dd className="font-urbanist text-[1.75rem] font-bold text-[#2c2c2c]">₹{totalAmount.toLocaleString()}</dd>
        </div>
      </dl>
      <div className="mt-[1.25rem] flex items-start gap-[0.75rem] rounded-[1.25rem] bg-[#0b3954]/5 p-[1rem]">
        <CreditCard className="mt-[0.125rem] h-[1.25rem] w-[1.25rem] shrink-0 text-[#0b3954]" aria-hidden="true" />
        <div className="font-inter text-[0.875rem] text-[#0b3954]">
          <p className="font-semibold">Payment method: Credit/Debit Card</p>
          <p className="mt-[0.25rem]">
            Your payment is secured with 256-bit SSL encryption. You'll be redirected to our secure payment gateway.
          </p>
        </div>
      </div>
      <p className="mt-[1rem] font-inter text-[0.8125rem] leading-relaxed text-[#656565]">
        By proceeding, you agree to our{' '}
        <Link to="/terms&conditions" className="font-medium text-[#0b3954] underline underline-offset-2">
          Terms of Service
        </Link>{' '}
        and{' '}
        <Link to="/privacy-policy" className="font-medium text-[#0b3954] underline underline-offset-2">
          Privacy Policy
        </Link>
        . Your donation is eligible for 80G tax exemption.
      </p>
      {paymentError && (
        <div
          role="alert"
          className="mt-[1.25rem] flex items-start gap-[0.625rem] rounded-[1rem] border border-[#b42318]/30 bg-[#fef3f2] p-[1rem] font-inter text-[0.875rem] text-[#b42318]"
        >
          <AlertCircle className="mt-[0.0625rem] h-[1.125rem] w-[1.125rem] shrink-0" aria-hidden="true" />
          <p>{paymentError}</p>
        </div>
      )}
    </div>
  );

  if (!isCartMode && !selectedKit && !selectedGroceryItem) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-neutral-background px-[1.5rem] py-[3rem]">
        <Card className="max-w-[28rem] p-[2rem] text-center">
          <h2 className="font-urbanist text-[1.5rem] font-bold text-[#2c2c2c]">Choose a kit first</h2>
          <p className="mt-[0.75rem] font-inter text-[#656565]">
            Please select a valid kit or add items to cart to proceed with donation.
          </p>
          <Button onClick={() => navigate('/donate-items')} className="mt-[1.5rem]">
            <ArrowLeft aria-hidden="true" />
            Back to Donate Items
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-background pb-[4rem]">
      <PageBanner
        image="/assets/img_image_14.png"
        breadcrumb={[
          { label: 'Home', onClick: () => navigate('/') },
          isCartMode
            ? { label: 'Cart', onClick: () => navigate('/cart') }
            : { label: 'Kits', onClick: () => navigate('/donate-items/?scrollTo=kits') },
          { label: 'Checkout' },
        ]}
        title={isCartMode ? 'Donate your cart' : selectedKit?.name || selectedGroceryItem?.name}
        subtitle="Check your items, add your details, then pay on our secure payment gateway."
        steps={steps}
        currentStep={step}
        className="pb-[6rem] md:pb-[7.5rem]"
      />
      <div className="relative z-10 mx-auto -mt-[4rem] grid max-w-[72rem] grid-cols-1 gap-[1.5rem] px-[1.5rem] md:-mt-[5rem] md:px-[2.5rem] lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-[2rem]">
        <Card className="p-[1.5rem] md:p-[2.5rem]">
          {step === 1 && renderStep1()}
          {step === 2 && renderStep2()}
          {step === 3 && renderStep3()}
          <div className="mt-[2rem] flex flex-col-reverse gap-[0.75rem] border-t border-[#e0e0e0] pt-[1.5rem] sm:flex-row sm:items-center sm:justify-between">
            <Button variant="ghost" onClick={handleBackNavigation} className="sm:-ml-[1rem]">
              <ArrowLeft aria-hidden="true" />
              {step === 1 ? (isCartMode ? 'Back to Cart' : 'Back to Kits') : 'Previous Step'}
            </Button>
            <Button
              onClick={handleContinue}
              size="lg"
              disabled={
                isProcessing || step === 2 && (!formData.firstName || !formData.lastName || !formData.email || !formData.phone)
              }
            >
              {step === 3 ? (isProcessing ? 'Payment Processing' : 'Complete Donation') : 'Continue'}
            </Button>
          </div>
        </Card>
        {renderSummary()}
      </div>
    </div>
  );
};

export default DonationFlow;
