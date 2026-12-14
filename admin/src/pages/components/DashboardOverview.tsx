import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../TSX-src/components/ui/card';
import { Briefcase, ChevronRight, Eye, Gift, Newspaper, ShoppingBasket, X } from 'lucide-react';
import { useBlogsAdmin } from '../../contexts/BlogAdminContext';
import { useKitsAdmin } from '../../contexts/KitAdminContext';
import { useGroceryItemsAdmin } from '../../contexts/GroceryItemAdminContext';
import { useJobAdminContext } from '../../contexts/JobContextAdmin';
import { useAdminUpdates } from '../../contexts/UpdatesAdminContext';
import { useAdminAuth } from '../../contexts/AdminAuthContext';
import { Button } from '../../TSX-src/components/ui/button';
import dayjs from 'dayjs';
import Loader from '../../components/common/Loader';
import toast from 'react-hot-toast';
import axiosInstance from '../../api/axiosInstance';
import { useNavigate } from 'react-router-dom';

const statusChipStyles = {
  succeeded: 'bg-[#E7F5EC] text-[#1F6B43]',
  pending: 'bg-[#FEF3C7] text-[#92400E]',
  failed: 'bg-[#FEE4E2] text-[#B42318]',
  refunded: 'bg-[#F1EBFA] text-[#5B3A8E]',
};

const activityStyles = {
  blog: { icon: Newspaper, tint: 'bg-[#E7EEF3] text-primary-blue' },
  job: { icon: Briefcase, tint: 'bg-[#E7EEF3] text-primary-blue' },
  kit: { icon: Gift, tint: 'bg-cream text-secondary-deep' },
  grocery: { icon: ShoppingBasket, tint: 'bg-cream text-secondary-deep' },
};

const DashboardOverview = () => {
  const { publishedBlogsCount } = useBlogsAdmin();
  const { activeGroceryItemsCount } = useGroceryItemsAdmin();
  const { activeJobsCount } = useJobAdminContext();
  const {activeKitsCount} = useKitsAdmin();
  const { adminInfo } = useAdminAuth();
  const { recentActivity, loadMore, isLoading, hasMore, recentDonations, loadMoreDonations, isDonationLoading, hasMoreDonations, updateDonationInList } = useAdminUpdates();
  const [selectedDonation, setSelectedDonation] = useState(null);
  const [isRefunding, setIsRefunding] = useState(false);
  const [showRefundDialog, setShowRefundDialog] = useState(false);
  const navigate = useNavigate();

  const handleViewDonation = (donation) => setSelectedDonation(donation);
  const closeDialog = () => setSelectedDonation(null);

  const openRefundDialog = () => {
    setShowRefundDialog(true);
  };

  const cancelRefund = () => {
    if (isRefunding) return;
    setShowRefundDialog(false);
  };

  const confirmRefund = async () => {
    if (!selectedDonation) return;
    try {
      setIsRefunding(true);
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000';
      const response = await axiosInstance.post(
        `${backendUrl}/api/payments/stripe/refund/${selectedDonation._id}`
      );

      toast.success('Donation refunded successfully');

      const newRefundEntry = {
        refundId: response.data.refundId,
        refundedAt: new Date().toISOString(),
        refundedBy: 'You',
      };

      setSelectedDonation((prev) => {
        if (!prev) return prev;
        const updated = {
          ...prev,
          status: 'refunded',
          refundHistory: [...(prev.refundHistory || []), newRefundEntry],
        };
        updateDonationInList({
          _id: updated._id,
          status: updated.status,
          refundHistory: updated.refundHistory,
        });
        return updated;
      });
    } catch (error) {
      console.error('Failed to refund donation:', error);
      toast.error(error?.response?.data?.error || 'Failed to refund donation');
    } finally {
      setIsRefunding(false);
      setShowRefundDialog(false);
    }
  };

  const stats = [
    { title: 'Published Blogs', value: publishedBlogsCount },
    { title: 'Active Jobs', value: activeJobsCount },
    { title: 'Active Kits', value: activeKitsCount },
    { title: 'Active Grocery Items', value: activeGroceryItemsCount },
  ];

  const firstName = (adminInfo?.name || '').split(' ')[0];
  const donorName = (donation) =>
    [donation.donorInfo?.firstName, donation.donorInfo?.lastName].filter(Boolean).join(' ') || 'Donor';
  const formatStatus = (status) => status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Unknown';

  return (
    <div className="flex flex-col gap-[1.5rem]">
      {showRefundDialog && selectedDonation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#001b2c]/60 px-[1rem]">
          <div role="alertdialog" aria-modal="true" aria-labelledby="refund-title" className="w-full max-w-[26rem] rounded-[24px] bg-white p-[1.75rem] shadow-[0_24px_60px_rgba(0,27,44,0.25)]">
            <h3 id="refund-title" className="font-urbanist text-[1.375rem] font-bold text-neutral-foreground">
              Refund ₹{Number(selectedDonation.amount).toLocaleString('en-IN')} to {donorName(selectedDonation)}?
            </h3>
            <p className="mt-[0.5rem] text-[0.9375rem] text-muted">
              The money goes back to the donor through Stripe. This cannot be undone.
            </p>
            <div className="mt-[1.5rem] flex justify-end gap-[0.5rem]">
              <Button
                variant="outline"
                onClick={cancelRefund}
                disabled={isRefunding}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={confirmRefund}
                disabled={isRefunding}
              >
                {isRefunding ? 'Refunding...' : 'Refund Donation'}
              </Button>
            </div>
          </div>
        </div>
      )}

      <section className="relative overflow-hidden rounded-[40px] bg-[#001b2c] text-white">
        <img
          src="/assets/Home Hero Image.png"
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-[60%_30%] opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#001b2c]/90 via-[#001b2c]/50 to-[#001b2c]/0" />
        <div className="relative flex min-h-[24rem] flex-col justify-between gap-[2.5rem] p-[1.5rem] sm:p-[2.5rem] lg:min-h-[26rem]">
          <div className="max-w-[32rem]">
            <h1 className="font-urbanist text-[2.25rem] font-bold leading-[1.1] sm:text-[3rem]">
              Hare Krishna{firstName ? `, ${firstName}` : ''}
            </h1>
            <p className="mt-[0.75rem] max-w-[26rem] text-[1rem] font-[350] leading-relaxed text-white/90 sm:text-[1.125rem]">
              Here is what donors can find on the site today, and who has given recently.
            </p>
          </div>

          <div className="w-full max-w-[44rem] rounded-[32px] bg-[#edf2f7cc] p-[1rem] text-neutral-foreground shadow-[0px_4px_12px_rgba(0,0,0,0.25)] backdrop-blur-md sm:p-[1.25rem]">
            <div className="inline-flex items-center gap-[0.625rem] rounded-[24px] bg-gradient-to-r from-[#e8e8e8] to-white px-[1rem] py-[0.625rem] shadow-custom-numKeys">
              <img src="/assets/img_shines.png" alt="" className="h-[1rem] w-[1rem]" />
              <span className="text-[0.875rem] font-semibold text-black">Live on the donor site</span>
            </div>
            <dl className="mt-[1.25rem] grid grid-cols-2 gap-x-[1.5rem] gap-y-[1.25rem] px-[0.5rem] pb-[0.25rem] sm:grid-cols-4">
              {stats.map((stat) => (
                <div key={stat.title} className="flex flex-col-reverse justify-end">
                  <dt className="mt-[0.375rem] text-[0.875rem] font-semibold leading-snug text-[#3f3f40]">
                    {stat.title}
                  </dt>
                  <dd className="flex h-[2.5rem] items-end font-urbanist text-[2.25rem] font-bold leading-none text-[#2c2c2c]">
                    {stat.value != -1 ? stat.value : (
                      <>
                        <span aria-hidden="true" className="h-[2rem] w-[2.25rem] animate-pulse rounded-[10px] bg-[#cfd5dc]" />
                        <span className="sr-only">Loading</span>
                      </>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-[1.5rem] lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-[0.5rem]">
            <CardTitle>Received Donations</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate('/?section=insights')} className="-mr-[0.5rem]">
              See All
              <ChevronRight />
            </Button>
          </CardHeader>
          <CardContent>
            {!recentDonations.length && isDonationLoading && (
              <Loader size="inline" label="Loading donations" />
            )}
            {!recentDonations.length && !isDonationLoading && (
              <p className="py-[2rem] text-center text-[0.9375rem] text-muted">
                No donations yet. Each one shows up here as soon as a donor gives.
              </p>
            )}
            <ul className="divide-y divide-[#F1ECE4]">
              {recentDonations.map((donation, index) => (
                <li
                  key={`${donation._id}-${index}`}
                  className="flex items-center gap-[0.875rem] py-[0.875rem]"
                >
                  <div className="hidden h-[2.75rem] w-[2.75rem] shrink-0 items-center justify-center rounded-full bg-cream font-urbanist text-[1.125rem] font-bold text-primary-blue sm:flex">
                    {donorName(donation).charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-[0.5rem] gap-y-[0.25rem]">
                      <p className="truncate text-[0.9375rem] font-semibold text-neutral-foreground">
                        {donorName(donation)}
                      </p>
                      {donation.status !== 'succeeded' && (
                        <span className={`rounded-full px-[0.5rem] py-[0.125rem] text-[0.75rem] font-semibold ${statusChipStyles[donation.status] || statusChipStyles.refunded}`}>
                          {formatStatus(donation.status)}
                        </span>
                      )}
                    </div>
                    <p className="line-clamp-2 text-[0.8125rem] leading-snug text-muted sm:line-clamp-1">{donation.action}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-urbanist text-[1.125rem] font-bold leading-tight text-neutral-foreground">
                      ₹{Number(donation.amount).toLocaleString('en-IN')}
                    </p>
                    <p className="text-[0.75rem] text-muted">{donation.time}</p>
                  </div>
                  <Button
                    size="icon"
                    variant="outline"
                    onClick={() => handleViewDonation(donation)}
                    aria-label={`View donation from ${donorName(donation)}`}
                  >
                    <Eye />
                  </Button>
                </li>
              ))}
            </ul>
            {hasMoreDonations && recentDonations.length > 0 && (
              <div className="flex justify-center pt-[1rem]">
                <Button
                  variant="outline"
                  onClick={loadMoreDonations}
                  disabled={isDonationLoading}
                >
                  {isDonationLoading ? 'Loading...' : 'Load More'}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader className="pb-[0.5rem]">
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            {!recentActivity.length && isLoading && (
              <Loader size="inline" label="Loading activity" />
            )}
            {!recentActivity.length && !isLoading && (
              <p className="py-[2rem] text-center text-[0.9375rem] text-muted">
                Nothing has changed yet. Edits to blogs, jobs, kits and grocery items appear here.
              </p>
            )}
            <ol className="space-y-[0.125rem]">
              {recentActivity.map((activity, index) => {
                const { icon: Icon, tint } = activityStyles[activity.type] || activityStyles.grocery;
                return (
                  <li
                    key={`${activity._id}-${index}`}
                    className="flex items-start gap-[0.875rem] py-[0.625rem]"
                  >
                    <div className={`flex h-[2.25rem] w-[2.25rem] shrink-0 items-center justify-center rounded-full ${tint}`}>
                      <Icon className="h-[1rem] w-[1rem]" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1 pt-[0.125rem]">
                      <p className="line-clamp-2 text-[0.875rem] font-medium leading-snug text-neutral-foreground">
                        {activity.action}
                      </p>
                      <p className="mt-[0.125rem] text-[0.75rem] text-muted">
                        {activity.time}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
            {hasMore && recentActivity.length > 0 && (
              <div className="flex justify-center pt-[1rem]">
                <Button
                  variant="outline"
                  onClick={loadMore}
                  disabled={isLoading}
                >
                  {isLoading ? 'Loading...' : 'Load More'}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {selectedDonation && (
          <div
            className="fixed inset-0 z-40 flex items-center justify-center bg-[#001b2c]/60 px-[1rem] backdrop-blur-sm"
            onClick={closeDialog}
            role="dialog"
            aria-modal="true"
            aria-labelledby="donation-title"
            tabIndex={-1}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90vh] w-full max-w-[40rem] overflow-y-auto rounded-[28px] bg-neutral-background p-[1.25rem] shadow-[0_24px_60px_rgba(0,27,44,0.3)] sm:p-[1.75rem]"
            >
              <Button
                variant="outline"
                size="icon"
                onClick={closeDialog}
                className="absolute right-[1rem] top-[1rem]"
                aria-label="Close dialog"
              >
                <X />
              </Button>

              <div className="mb-[1.25rem] pr-[3rem]">
                <p className="font-urbanist text-[2.25rem] font-bold leading-none text-neutral-foreground">
                  ₹{Number(selectedDonation.amount).toLocaleString('en-IN')}
                </p>
                <h2 id="donation-title" className="mt-[0.5rem] text-[1rem] font-semibold text-neutral-foreground">
                  Donation from {donorName(selectedDonation)}
                </h2>
                <p className="mt-[0.25rem] text-[0.875rem] text-muted">
                  {dayjs(selectedDonation.donatedAt).format('MMMM D, YYYY h:mm A')}
                </p>
              </div>

              <div className="space-y-[1rem]">
                <section className="rounded-[20px] bg-white p-[1.25rem] shadow-custom-mission-vision">
                  <h3 className="mb-[1rem] font-urbanist text-[1.125rem] font-bold text-neutral-foreground">Donor</h3>
                  <dl className="grid grid-cols-1 gap-[1rem] text-[0.875rem] md:grid-cols-2">
                    <div>
                      <dt className="text-[0.8125rem] text-muted">Name</dt>
                      <dd className="mt-[0.125rem] font-medium text-neutral-foreground">{selectedDonation.donorInfo.firstName} {selectedDonation.donorInfo.lastName}</dd>
                    </div>
                    <div>
                      <dt className="text-[0.8125rem] text-muted">Email</dt>
                      <dd className="mt-[0.125rem] break-all font-medium text-neutral-foreground">{selectedDonation.donorInfo.email}</dd>
                    </div>
                    <div>
                      <dt className="text-[0.8125rem] text-muted">Phone</dt>
                      <dd className="mt-[0.125rem] font-medium text-neutral-foreground">{selectedDonation.donorInfo.phone}</dd>
                    </div>
                    {selectedDonation.donorInfo.address && (
                      <div className="md:col-span-2">
                        <dt className="text-[0.8125rem] text-muted">Address</dt>
                        <dd className="mt-[0.125rem] font-medium text-neutral-foreground">
                          {selectedDonation.donorInfo.address}, {selectedDonation.donorInfo.city}, {selectedDonation.donorInfo.state} - {selectedDonation.donorInfo.pincode}
                        </dd>
                      </div>
                    )}
                  </dl>
                </section>

                <section className="rounded-[20px] bg-white p-[1.25rem] shadow-custom-mission-vision">
                  <h3 className="mb-[1rem] font-urbanist text-[1.125rem] font-bold text-neutral-foreground">Donation</h3>
                  <dl className="space-y-[0.75rem] text-[0.875rem]">
                    <div className="flex items-center justify-between gap-[1rem]">
                      <dt className="text-muted">Status</dt>
                      <dd>
                        <span className={`rounded-full px-[0.75rem] py-[0.25rem] text-[0.75rem] font-semibold ${statusChipStyles[selectedDonation.status] || statusChipStyles.refunded}`}>
                          {formatStatus(selectedDonation.status)}
                        </span>
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-[1rem]">
                      <dt className="text-muted">Type</dt>
                      <dd>
                        <span className={`rounded-full px-[0.75rem] py-[0.25rem] text-[0.75rem] font-semibold ${
                          selectedDonation.donationType === 'amount'
                            ? 'bg-cream text-secondary-deep'
                            : 'bg-[#E7EEF3] text-primary-blue'
                        }`}>
                          {selectedDonation.donationType.charAt(0).toUpperCase() + selectedDonation.donationType.slice(1)}
                        </span>
                      </dd>
                    </div>

                    {selectedDonation.donationType === 'amount' && (
                      <div className="flex justify-between gap-[1rem]">
                        <dt className="text-muted">Purpose</dt>
                        <dd className="text-right font-medium text-neutral-foreground">{selectedDonation.donatedFor}</dd>
                      </div>
                    )}

                    {selectedDonation.donationType === 'items' && (
                      <div>
                        <dt className="mb-[0.5rem] text-muted">Items Donated</dt>
                        <dd className="rounded-[14px] bg-neutral-background p-[0.875rem]">
                          <ul className="space-y-[0.5rem]">
                            {selectedDonation.items.map((item, idx) => (
                              <li key={idx} className="flex justify-between gap-[1rem]">
                                <span className="text-neutral-foreground">{item.itemName}</span>
                                <span className="text-muted">{item.quantity} × ₹{Number(item.price).toLocaleString('en-IN')}</span>
                              </li>
                            ))}
                          </ul>
                        </dd>
                      </div>
                    )}

                    <div className="flex justify-between gap-[1rem] border-t border-[#F1ECE4] pt-[0.75rem]">
                      <dt className="font-medium text-neutral-foreground">Total Amount</dt>
                      <dd className="font-urbanist text-[1.125rem] font-bold text-neutral-foreground">₹{Number(selectedDonation.amount).toLocaleString('en-IN')}</dd>
                    </div>
                  </dl>
                </section>

                <section className="rounded-[20px] bg-white p-[1.25rem] shadow-custom-mission-vision">
                  <h3 className="mb-[1rem] font-urbanist text-[1.125rem] font-bold text-neutral-foreground">Payment</h3>
                  <dl className="grid grid-cols-1 gap-[1rem] text-[0.8125rem] md:grid-cols-2">
                    <div>
                      <dt className="text-muted">Provider</dt>
                      <dd className="mt-[0.125rem] font-medium capitalize text-neutral-foreground">{selectedDonation.paymentProvider || 'stripe'}</dd>
                    </div>
                    <div>
                      <dt className="text-muted">Session ID</dt>
                      <dd className="mt-[0.125rem] break-all font-medium text-neutral-foreground">{selectedDonation.stripeCheckoutSessionId || 'N/A'}</dd>
                    </div>
                    <div>
                      <dt className="text-muted">Payment Intent ID</dt>
                      <dd className="mt-[0.125rem] break-all font-medium text-neutral-foreground">{selectedDonation.stripePaymentIntentId || 'N/A'}</dd>
                    </div>
                  </dl>

                  {selectedDonation.refundHistory && selectedDonation.refundHistory.length > 0 && (
                    <div className="mt-[1rem] border-t border-[#F1ECE4] pt-[1rem] text-[0.8125rem]">
                      <p className="mb-[0.5rem] text-muted">Refunds</p>
                      {selectedDonation.refundHistory.map((refund, idx) => (
                        <div key={idx} className="mb-[0.25rem] flex flex-wrap justify-between gap-x-[1rem]">
                          <span className="break-all font-medium text-neutral-foreground">{refund.refundId}</span>
                          <span className="text-muted">
                            {dayjs(refund.refundedAt).format('MMM D, YYYY h:mm A')}, by {refund.refundedBy}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {selectedDonation.status === 'succeeded' &&
                    (!selectedDonation.refundHistory || selectedDonation.refundHistory.length === 0) && (
                      <div className="mt-[1.5rem] flex justify-end">
                        <Button
                          variant="danger"
                          disabled={isRefunding}
                          onClick={openRefundDialog}
                        >
                          Refund Donation
                        </Button>
                      </div>
                    )}
                </section>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardOverview;
