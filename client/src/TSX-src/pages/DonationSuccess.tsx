import React, { useEffect, useState, useMemo, useRef } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Check, Download, Share2, Heart, Mail, Home } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import PageBanner from '../../components/common/PageBanner';
import Loader from '../../components/common/Loader';

const DonationSuccess = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { clearCart } = useCart();

  const [serverData, setServerData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const stateData = location.state || {};
  const { kit, cartItems, amount, donorName, donationType, impact, paymentId } = stateData as any;

  const sessionId = searchParams.get('session_id');

  useEffect(() => {
    const fetchFromServer = async () => {
      if (!sessionId) {
        if (!kit && !cartItems && !donationType) {
          navigate('/donate-items');
        }
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const baseUrl = import.meta.env.VITE_BACKEND_URL as string;
        const res = await fetch(`${baseUrl}/api/payments/stripe/session/${sessionId}`);
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Failed to fetch donation details');
        }
        setServerData(data);
      } catch (err: any) {
        setError(err.message || 'Failed to load donation details');
      } finally {
        setLoading(false);
      }
    };

    fetchFromServer();
  }, [sessionId, navigate]);

  const derived = useMemo(() => {
    if (serverData?.donation) {
      const d = serverData.donation;
      const donationKind = d.donationType;
      const derivedDonationType = donationKind === 'amount' ? d.donatedFor : null;
      const derivedCartItems = donationKind === 'items'
        ? d.items.map((item: any) => ({
            type: item.itemType,
            name: item.itemName,
            quantity: item.quantity,
          }))
        : null;

      return {
        donationKind,
        donationType: derivedDonationType || donationType,
        cartItems: derivedCartItems || cartItems,
        kit: donationKind === 'items' ? null : kit,
        amount: d.amount ?? amount,
        donorName: `${d.donorInfo.firstName} ${d.donorInfo.lastName}`.trim() || donorName,
        paymentId: d.stripePaymentIntentId || paymentId,
      };
    }

    return {
      donationKind: donationType ? 'amount' : cartItems || kit ? 'items' : null,
      donationType,
      cartItems,
      kit,
      amount,
      donorName,
      paymentId,
    };
  }, [serverData, donationType, cartItems, kit, amount, donorName, paymentId]);

  const hasClearedCartRef = useRef(false);

  useEffect(() => {
    if (
      !hasClearedCartRef.current &&
      serverData?.donation?.donationType === 'items' &&
      serverData.status === 'succeeded'
    ) {
      hasClearedCartRef.current = true;
      clearCart();
    }
  }, [serverData, clearCart]);

  const handleDownloadReceipt = () => {
    console.log('Downloading receipt...');
    alert('Receipt download started! Check your downloads folder.');
  };

  const handleShare = () => {
    const shareText = derived.donationType
      ? `I donated ₹${(derived.amount || 0).toLocaleString()} for ${derived.donationType} to Hare Krishna Vidya! Join me in making a difference.`
      : `I donated ₹${(derived.amount || 0).toLocaleString()} for ${derived.kit?.name || derived.cartItems?.map((item: any) => item.name).join(', ')} to Hare Krishna Vidya! Join me in making a difference.`;

    if (navigator.share) {
      navigator.share({
        title: 'I just donated to Hare Krishna Vidya!',
        text: shareText,
        url: window.location.origin,
      });
    } else {
      const text = `${shareText} ${window.location.origin}`;
      navigator.clipboard.writeText(text);
      alert('Share text copied to clipboard!');
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-neutral-background px-[1.5rem]">
        <Loader size="inline" label="Loading your donation details" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-neutral-background px-[1.5rem] py-[3rem]">
        <Card className="max-w-[28rem] p-[2rem] text-center">
          <h2 className="font-urbanist text-[1.5rem] font-bold text-[#2c2c2c]">Unable to load donation details</h2>
          <p className="mt-[0.75rem] font-inter text-[#656565]">{error}</p>
          <Button onClick={() => navigate('/')} className="mt-[1.5rem]">Back to Home</Button>
        </Card>
      </div>
    );
  }

  if (!derived.kit && !derived.cartItems && !derived.donationType) {
    return null;
  }

  const nextSteps = [
    {
      icon: Mail,
      title: 'Email Confirmation',
      text: "You'll receive a receipt via email within 24 hours",
    },
    {
      icon: Heart,
      title: donationType ? 'Support Initiated' : 'Kit Assembly',
      text: donationType ? 'Your support will be initiated within 3-5 days' : 'Your kit will be assembled within 3-5 days',
    },
    {
      icon: Check,
      title: 'Impact Updates',
      text: `You'll receive ${donationType ? 'updates on your impact' : 'photos and updates on distribution'}`,
    },
  ];

  return (
    <div className="min-h-screen bg-neutral-background pb-[4rem]">
      <PageBanner
        image={derived.donationType ? '/assets/Home Hero Image.png' : '/assets/img_image_14.png'}
        breadcrumb={[{ label: 'Home', onClick: () => navigate('/') }, { label: 'Donation Success' }]}
        title="Thank You for Your Donation!"
        subtitle="Your generosity will make a real difference in someone's life."
        className="pb-[6rem] md:pb-[7.5rem]"
      />

      <div className="relative z-10 mx-auto -mt-[4rem] grid max-w-[72rem] grid-cols-1 gap-[1.5rem] px-[1.5rem] md:-mt-[5rem] md:px-[2.5rem] lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-[2rem]">
        <Card className="p-[1.5rem] md:p-[2.5rem]">
          <h2 className="font-urbanist text-[1.5rem] font-bold text-[#2c2c2c] md:text-[1.75rem]">Donation Details</h2>
          <dl className="mt-[1.25rem] divide-y divide-[#e0e0e0] rounded-[1.25rem] border border-[#e0e0e0] px-[1.25rem] font-inter text-[0.9375rem]">
            {derived.donationType ? (
              <div className="flex flex-wrap justify-between gap-[0.5rem] py-[0.875rem]">
                <dt className="text-[#656565]">Donation Type</dt>
                <dd className="font-semibold text-[#2c2c2c]">{derived.donationType}</dd>
              </div>
            ) : derived.cartItems ? (
              derived.cartItems.map((item: any, index: number) => (
                <div key={index} className="flex flex-wrap justify-between gap-[0.5rem] py-[0.875rem]">
                  <dt className="text-[#656565]">{item.type === 'Kit' ? 'Kit' : 'Grocery Item'}</dt>
                  <dd className="font-semibold text-[#2c2c2c]">{item.name} (x{item.quantity})</dd>
                </div>
              ))
            ) : (
              <div className="flex flex-wrap justify-between gap-[0.5rem] py-[0.875rem]">
                <dt className="text-[#656565]">{kit?.type === 'Kit' ? 'Kit' : 'Grocery Item'}</dt>
                <dd className="font-semibold text-[#2c2c2c]">{derived.kit?.name}</dd>
              </div>
            )}
            <div className="flex flex-wrap justify-between gap-[0.5rem] py-[0.875rem]">
              <dt className="text-[#656565]">Amount</dt>
              <dd className="font-semibold text-[#2c2c2c]">₹{(derived.amount || 0).toLocaleString()}</dd>
            </div>
            <div className="flex flex-wrap justify-between gap-[0.5rem] py-[0.875rem]">
              <dt className="text-[#656565]">Donor</dt>
              <dd className="font-semibold text-[#2c2c2c]">{derived.donorName}</dd>
            </div>
            <div className="flex flex-wrap justify-between gap-[0.5rem] py-[0.875rem]">
              <dt className="text-[#656565]">Transaction ID</dt>
              <dd className="break-all font-semibold text-[0.8125rem] text-[#2c2c2c]">{derived.paymentId}</dd>
            </div>
            <div className="flex flex-wrap justify-between gap-[0.5rem] py-[0.875rem]">
              <dt className="text-[#656565]">Date</dt>
              <dd className="font-semibold text-[#2c2c2c]">{new Date().toLocaleDateString()}</dd>
            </div>
          </dl>

          {donationType && impact && (
            <div className="mt-[1.5rem] rounded-[1.25rem] border border-[#f4a261] bg-gradient-to-b from-white to-[#F4A261]/20 p-[1.25rem]">
              <p className="flex items-center gap-[0.5rem] font-inter font-semibold text-[#2c2c2c]">
                <Heart className="h-[1.25rem] w-[1.25rem] text-[#c24b2e]" aria-hidden="true" />
                Donation Impact
              </p>
              <p className="mt-[0.5rem] font-urbanist text-[1.25rem] font-bold text-[#2c2c2c]">
                {impact.label}: {typeof impact.value === 'number' ? impact.value.toLocaleString() : impact.value}
              </p>
              <p className="mt-[0.375rem] font-inter text-[0.875rem] text-[#656565]">
                Your generosity is making a real difference in the lives of those in need.
              </p>
            </div>
          )}

          <h3 className="mt-[2rem] font-urbanist text-[1.25rem] font-bold text-[#2c2c2c]">What happens next?</h3>
          <ul className="mt-[1rem] grid gap-[1rem] md:grid-cols-3">
            {nextSteps.map(({ icon: Icon, title, text }) => (
              <li
                key={title}
                className="rounded-[1.25rem] border border-border-primary bg-gradient-to-br from-[#e1e6e8] to-[#f9feff] p-[1.25rem]"
              >
                <span className="flex h-[2.75rem] w-[2.75rem] items-center justify-center rounded-full bg-[#F4A261]/40">
                  <Icon className="h-[1.25rem] w-[1.25rem] text-[#0b3954]" aria-hidden="true" />
                </span>
                <p className="mt-[0.875rem] font-urbanist text-[1.0625rem] font-bold text-[#2c2c2c]">{title}</p>
                <p className="mt-[0.25rem] font-inter text-[0.875rem] leading-relaxed text-[#656565]">{text}</p>
              </li>
            ))}
          </ul>

          <div className="mt-[2rem] flex flex-col gap-[0.75rem] border-t border-[#e0e0e0] pt-[1.5rem] sm:flex-row">
            <Button onClick={handleDownloadReceipt} variant="outline">
              <Download aria-hidden="true" />
              Download Receipt
            </Button>
            <Button onClick={handleShare} variant="outline">
              <Share2 aria-hidden="true" />
              Share Your Impact
            </Button>
          </div>
        </Card>

        <aside className="h-fit rounded-[1.5rem] bg-[#edf2f7] p-[1.5rem] shadow-custom-mission-vision lg:sticky lg:top-[7rem]">
          <div className="inline-flex items-center gap-[0.5rem] rounded-[24px] bg-gradient-to-r from-[#e8e8e8] to-white px-[1rem] py-[0.625rem] shadow-custom-numKeys">
            <img src="/assets/img_shines.png" alt="" className="h-[1rem] w-[1rem]" />
            <span className="font-inter text-[0.9375rem] font-semibold text-black">Your gift</span>
          </div>
          <p className="mt-[1.25rem] font-urbanist text-[2.75rem] font-bold leading-none text-[#2c2c2c]">
            ₹{(derived.amount || 0).toLocaleString()}
          </p>
          <p className="mt-[0.5rem] font-inter text-[0.9375rem] font-semibold text-[#656565]">
            {derived.donationType || 'Item donation'}
          </p>

          <div className="mt-[1.25rem] border-t border-[#cfcfcf] pt-[1.25rem]">
            <h4 className="font-inter text-[0.9375rem] font-semibold text-[#2c2c2c]">Tax Benefits</h4>
            <p className="mt-[0.375rem] font-inter text-[0.875rem] leading-relaxed text-[#656565]">
              Your donation is eligible for tax deduction under Section 80G.
              You can claim up to 50% of your donation amount as tax deduction.
            </p>
          </div>

          <Button
            size="lg"
            onClick={() => navigate(donationType ? '/donate-amount' : '/donate-items/?scrollTo=kits')}
            className="mt-[1.5rem] w-full"
          >
            Donate Again
          </Button>
          <Button onClick={() => navigate('/')} variant="outline" className="mt-[0.75rem] w-full">
            <Home aria-hidden="true" />
            Back to Home
          </Button>
        </aside>
      </div>
    </div>
  );
};

export default DonationSuccess;
