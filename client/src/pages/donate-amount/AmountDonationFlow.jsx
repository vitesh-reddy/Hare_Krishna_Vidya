import React, { useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { Button } from '../../TSX-src/components/ui/button';
import { Input } from '../../TSX-src/components/ui/input';
import { Label } from '../../TSX-src/components/ui/label';
import { Card } from '../../TSX-src/components/ui/card';
import { AlertCircle, ArrowLeft, BadgeCheck, CreditCard, Heart, Lock, Mail } from 'lucide-react';
import { toast } from 'react-hot-toast';
import PageBanner from '@/components/common/PageBanner';

const AmountDonationFlow = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const donationType = searchParams.get('type');
  const initialAmount = searchParams.get('amount') || '0';
  const isEditable = searchParams.get('editable') === 'true';
  const [step, setStep] = useState(1);
  const [amount, setAmount] = useState(parseFloat(initialAmount.replace(/[^0-9]/g, '')) || 0);
  const [customAmount, setCustomAmount] = useState(isEditable ? '' : amount.toString());
  const [isProcessing, setIsProcessing] = useState(false);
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
  const [paymentCompleted, setPaymentCompleted] = useState(false);
  const [paymentError, setPaymentError] = useState(null);

  const getAmountIntent = () => {
    const intent = {
      flow: 'amount',
      donationType: donationType || 'unknown',
      amount,
      email: formData.email,
    };

    const sortedKeys = Object.keys(intent).sort();
    const normalized = {};
    sortedKeys.forEach((key) => {
      normalized[key] = intent[key];
    });

    return JSON.stringify(normalized);
  };

  const computeFingerprint = async () => {
    const encoder = new TextEncoder();
    const data = encoder.encode(getAmountIntent());

    const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
    return hashHex;
  };

  const getOrCreateIdempotencyKey = async () => {
    const fingerprint = await computeFingerprint();
    const storageKey = `donation_idempotency_${fingerprint}`;

    try {
      const existing = localStorage.getItem(storageKey);
      if (existing) {
        return existing;
      }
    } catch (e) {}

    const newKey = window.crypto.randomUUID();

    try {
      localStorage.setItem(storageKey, newKey);
    } catch (e) {}

    return newKey;
  };

  const clearIdempotencyKeyForCurrentIntent = async () => {
    const fingerprint = await computeFingerprint();
    const storageKey = `donation_idempotency_${fingerprint}`;
    try {
      localStorage.removeItem(storageKey);
    } catch (e) {}
  };

  const formatDonationType = () => {
    switch (donationType) {
      case 'annadan':
        return 'Annadan Seva';
      case 'sponsorchild':
        return 'Sponsor a Child';
      case 'vidhyadana':
        return 'Vidhyadana Seva';
      default:
        return 'Donation';
    }
  };

  const mapDonationTypeToSchema = () => {
    switch (donationType) {
      case 'annadan':
        return 'Annadaan';
      case 'sponsorchild':
        return 'Sponsor a Child';
      case 'vidhyadana':
        return 'Vidyadaan';
      default:
        return null;
    }
  };

  const calculateImpact = () => {
    let impact = {};
    if (donationType === 'annadan') {
      const childrenFed = Math.ceil(amount / 27);
      impact = { label: 'Children Fed', value: childrenFed };
    } else if (donationType === 'sponsorchild') {
      const childrenSponsored = Math.ceil(amount / 12000);
      impact = { label: 'Children Sponsored', value: childrenSponsored };
    } else if (donationType === 'vidhyadana') {
      const childrenEducated = Math.ceil(amount / 500);
      impact = { label: 'Children Educated (1 Month)', value: childrenEducated };
    } else {
      impact = { label: 'Impact', value: 'Your donation will make a difference!' };
    }
    return impact;
  };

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

  const handleAmountChange = (e) => {
    const value = e.target.value;
    setCustomAmount(value);
    const numericValue = parseFloat(value) || 0;
    setAmount(numericValue);
  };

  const handleContinue = async () => {
    if (step < 3) {
      setStep(step + 1);
    } else {
      try {
        setIsProcessing(true);
        setPaymentError(null);
        toast.loading('Redirecting to secure payment...');
        const baseUrl = import.meta.env.VITE_BACKEND_URL;

        const idempotencyKey = await getOrCreateIdempotencyKey();

        const response = await fetch(`${baseUrl}/api/payments/stripe/create-checkout-session`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            donationType: 'amount',
            amount,
            donatedFor: mapDonationTypeToSchema(),
            idempotencyKey,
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

        await clearIdempotencyKeyForCurrentIntent();
        window.location.href = data.url;
      } catch (error) {
        toast.dismiss();
        setIsProcessing(false);
        console.error('HandleContinue Error:', error);
        setPaymentError(error.message);
        toast.error(error.message || 'An error occurred during payment.');
      }
    }
  };

  const handleBackNavigation = () => {
    if (step === 1) {
      navigate('/donate-amount');
    } else if (paymentCompleted) {
      navigate('/donate-amount');
    } else {
      setStep(step - 1);
    }
  };

  const steps = ['Amount', 'Your details', 'Review & pay'];

  const renderSummary = () => {
    const impact = calculateImpact();
    return (
      <aside className="h-fit rounded-[1.5rem] bg-[#edf2f7] p-[1.5rem] shadow-custom-mission-vision lg:sticky lg:top-[7rem]">
        <div className="inline-flex items-center gap-[0.5rem] rounded-[24px] bg-gradient-to-r from-[#e8e8e8] to-white px-[1rem] py-[0.625rem] shadow-custom-numKeys">
          <img src="/assets/img_shines.png" alt="" className="h-[1rem] w-[1rem]" />
          <span className="font-inter text-[0.9375rem] font-semibold text-black">Your gift</span>
        </div>
        <p className="mt-[1.25rem] font-urbanist text-[2.75rem] font-bold leading-none text-[#2c2c2c]">
          ₹{amount.toLocaleString()}
        </p>
        <p className="mt-[0.5rem] font-inter text-[0.9375rem] font-semibold text-[#656565]">{formatDonationType()}</p>
        {typeof impact.value === 'number' && amount > 0 && (
          <div className="mt-[1.25rem] border-t border-[#cfcfcf] pt-[1.25rem]">
            <p className="font-urbanist text-[2rem] font-bold leading-none text-[#2c2c2c]">
              {impact.value.toLocaleString()}
            </p>
            <p className="mt-[0.375rem] font-inter text-[0.875rem] font-semibold text-[#656565]">{impact.label}</p>
          </div>
        )}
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
  };

  const renderStep1 = () => (
    <div>
      <h2 className="font-urbanist text-[1.5rem] font-bold text-[#2c2c2c] md:text-[1.75rem]">Your donation amount</h2>
      <p className="mt-[0.5rem] font-inter text-[0.9375rem] text-[#656565]">
        {isEditable
          ? 'Enter the amount you would like to give.'
          : 'This is the amount you picked on the donate page. Go back to choose another.'}
      </p>
      {isEditable ? (
        <div className="mt-[1.5rem] space-y-[0.5rem]">
          <Label htmlFor="customAmount">Amount in rupees</Label>
          <div className="relative">
            <span
              className="pointer-events-none absolute left-[1.25rem] top-1/2 -translate-y-1/2 font-urbanist text-[1.75rem] font-bold text-[#656565]"
              aria-hidden="true"
            >
              ₹
            </span>
            <Input
              id="customAmount"
              type="number"
              inputMode="numeric"
              min="1"
              value={customAmount}
              onChange={handleAmountChange}
              placeholder="Enter amount"
              className="h-[4.5rem] pl-[3rem] font-urbanist text-[1.75rem] font-bold placeholder:text-[1.25rem] placeholder:font-semibold"
            />
          </div>
        </div>
      ) : (
        <div className="mt-[1.5rem] flex flex-wrap items-baseline justify-between gap-[0.75rem] rounded-[1.25rem] border border-[#f4a261] bg-gradient-to-b from-white to-[#F4A261]/20 px-[1.5rem] py-[1.25rem]">
          <span className="font-inter text-[1rem] font-semibold text-[#656565]">{formatDonationType()}</span>
          <span className="font-urbanist text-[2.25rem] font-bold leading-none text-[#2c2c2c]">
            ₹{amount.toLocaleString()}
          </span>
        </div>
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
        <div className="flex flex-wrap justify-between gap-[0.5rem] py-[0.875rem]">
          <dt className="text-[#656565]">Donation type</dt>
          <dd className="font-semibold text-[#2c2c2c]">{formatDonationType()}</dd>
        </div>
        <div className="flex flex-wrap justify-between gap-[0.5rem] py-[0.875rem]">
          <dt className="text-[#656565]">Donor</dt>
          <dd className="font-semibold text-[#2c2c2c]">{formData.firstName} {formData.lastName}</dd>
        </div>
        <div className="flex flex-wrap justify-between gap-[0.5rem] py-[0.875rem]">
          <dt className="text-[#656565]">Email</dt>
          <dd className="break-all font-semibold text-[#2c2c2c]">{formData.email}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-[0.5rem] py-[1rem]">
          <dt className="font-semibold text-[#2c2c2c]">Total amount</dt>
          <dd className="font-urbanist text-[1.75rem] font-bold text-[#2c2c2c]">₹{amount.toLocaleString()}</dd>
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

  const renderPaymentStats = () => {
    const impact = calculateImpact();
    return (
      <div className="text-center">
        <h2 className="font-urbanist text-[1.75rem] font-bold text-[#2c2c2c]">Thank You for Your Donation!</h2>
        <div className="mx-auto mt-[1.5rem] max-w-[24rem] rounded-[1.25rem] border border-[#f4a261] bg-gradient-to-b from-white to-[#F4A261]/20 p-[1.5rem]">
          <p className="flex items-center justify-center gap-[0.5rem] font-inter font-semibold text-[#2c2c2c]">
            <Heart className="h-[1.25rem] w-[1.25rem] text-[#c24b2e]" aria-hidden="true" />
            Donation Impact
          </p>
          <p className="mt-[0.75rem] font-urbanist text-[1.25rem] font-bold text-[#2c2c2c]">
            {impact.label}: {typeof impact.value === 'number' ? impact.value.toLocaleString() : impact.value}
          </p>
          <p className="mt-[0.5rem] font-inter text-[0.875rem] text-[#656565]">
            Your generosity is making a real difference in the lives of those in need.
          </p>
        </div>
        <Button onClick={() => navigate('/donate-amount')} size="lg" className="mt-[1.5rem]">
          Back to Donate Page
        </Button>
      </div>
    );
  };

  if (!donationType) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-neutral-background px-[1.5rem] py-[3rem]">
        <Card className="max-w-[28rem] p-[2rem] text-center">
          <h2 className="font-urbanist text-[1.5rem] font-bold text-[#2c2c2c]">Choose a cause first</h2>
          <p className="mt-[0.75rem] font-inter text-[#656565]">
            This donation link has no cause attached. Pick Annadaan, Sponsor a Child or Vidya Daan on the donate page to continue.
          </p>
          <Button onClick={() => navigate('/donate-amount')} className="mt-[1.5rem]">
            <ArrowLeft aria-hidden="true" />
            Back to Donate Page
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-background pb-[4rem]">
      <PageBanner
        image="/assets/Home Hero Image.png"
        breadcrumb={[
          { label: 'Home', onClick: () => navigate('/') },
          { label: 'Donate', onClick: () => navigate('/donate-amount') },
          { label: formatDonationType() },
        ]}
        title={formatDonationType()}
        subtitle="Choose your amount, add your details, then pay on our secure payment gateway."
        steps={paymentCompleted ? undefined : steps}
        currentStep={step}
        className="pb-[6rem] md:pb-[7.5rem]"
      />
      <div className="relative z-10 mx-auto -mt-[4rem] grid max-w-[72rem] grid-cols-1 gap-[1.5rem] px-[1.5rem] md:-mt-[5rem] md:px-[2.5rem] lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-[2rem]">
        <Card className="p-[1.5rem] md:p-[2.5rem]">
          {paymentCompleted
            ? renderPaymentStats()
            : step === 1
            ? renderStep1()
            : step === 2
            ? renderStep2()
            : renderStep3()}
          {!paymentCompleted && (
            <div className="mt-[2rem] flex flex-col-reverse gap-[0.75rem] border-t border-[#e0e0e0] pt-[1.5rem] sm:flex-row sm:items-center sm:justify-between">
              <Button variant="ghost" onClick={handleBackNavigation} className="sm:-ml-[1rem]">
                <ArrowLeft aria-hidden="true" />
                {paymentCompleted ? 'Back to Donate Page' : step === 1 ? 'Back to Donate Page' : 'Previous Step'}
              </Button>
              <Button
                onClick={handleContinue}
                size="lg"
                disabled={
                  isProcessing ||
                  (step === 1 && amount <= 0) ||
                  (step === 2 && (!formData.firstName || !formData.lastName || !formData.email || !formData.phone))
                }
              >
                {step === 3 ?( isProcessing ? 'Processing Payment...' : 'Complete Donation' ): 'Continue'}
              </Button>
            </div>
          )}
        </Card>
        {renderSummary()}
      </div>
    </div>
  );
};

export default AmountDonationFlow;
