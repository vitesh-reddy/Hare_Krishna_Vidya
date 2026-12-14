import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../TSX-src/components/ui/card';
import { Button } from '../../TSX-src/components/ui/button';
import { Input } from '../../TSX-src/components/ui/input';
import { Label } from '../../TSX-src/components/ui/label';
import { Select } from '../../TSX-src/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../TSX-src/components/ui/table';
import { Download, Search, RefreshCcw, LoaderCircle } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import dayjs from 'dayjs';
import toast from 'react-hot-toast';
import axiosInstance from '../../api/axiosInstance';
import Loader from '../../components/common/Loader';

const TABLE_PAGE_SIZE = 20;
const SEARCH_DELAY_MS = 300;
const BAR_COLOR = '#e76f51';
const BAR_ACTIVE_COLOR = '#c24b2e';
const TIMEZONE = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';

const ranges = [
  { value: '7', label: '7 days', caption: 'the last 7 days', unit: 'day' },
  { value: '30', label: '30 days', caption: 'the last 30 days', unit: 'day' },
  { value: '90', label: '90 days', caption: 'the last 90 days', unit: 'week' },
  { value: 'all', label: 'All time', caption: 'all time', unit: undefined },
];

const statuses = [
  { value: 'succeeded', label: 'Succeeded', fill: 'fill-[#2e9d57]', swatch: 'bg-[#2e9d57]', chip: 'bg-[#E7F5EC] text-[#1F6B43]' },
  { value: 'refunded', label: 'Refunded', fill: 'fill-[#7c5cd0]', swatch: 'bg-[#7c5cd0]', chip: 'bg-[#F1EBFA] text-[#5B3A8E]' },
  { value: 'pending', label: 'Pending', fill: 'fill-[#dca000]', swatch: 'bg-[#dca000]', chip: 'bg-[#FEF3C7] text-[#92400E]' },
  { value: 'failed', label: 'Failed', fill: 'fill-[#d33f3f]', swatch: 'bg-[#d33f3f]', chip: 'bg-[#FEE4E2] text-[#B42318]' },
];

const causeOptions = [
  { value: 'all', label: 'All causes' },
  { value: 'Annadaan', label: 'Annadaan' },
  { value: 'Vidyadaan', label: 'Vidyadaan' },
  { value: 'Sponsor a Child', label: 'Sponsor a Child' },
  { value: 'items', label: 'Kits & groceries' },
  { value: 'unspecified', label: 'Not specified' },
];

const statusOptions = [{ value: 'all', label: 'All statuses' }, ...statuses.map(({ value, label }) => ({ value, label }))];

const formatRupees = (value) => `₹${Math.round(value).toLocaleString('en-IN')}`;
const formatCompactRupees = (value) => {
  if (value >= 100000) return `₹${Number((value / 100000).toFixed(1))}L`;
  if (value >= 1000) return `₹${Number((value / 1000).toFixed(1))}K`;
  return `₹${value}`;
};
const donorName = (donation) =>
  [donation.donorInfo?.firstName, donation.donorInfo?.lastName].filter(Boolean).join(' ') || 'Donor';
const causeLabel = (cause) => (cause === 'items' ? 'Kits & groceries' : cause || 'Not specified');
const causeOf = (donation) => causeLabel(donation.donationType === 'items' ? 'items' : donation.donatedFor);
const percent = (part, whole) => (whole ? Math.round((part / whole) * 100) : 0);
const rangeStart = (range) => (range === 'all' ? undefined : dayjs().subtract(Number(range) - 1, 'day').startOf('day').toISOString());

const ChartTooltip = ({ active = false, payload = [] }: { active?: boolean; payload?: any[] }) => {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;
  return (
    <div className="rounded-[14px] border border-[#F1ECE4] bg-white px-[0.875rem] py-[0.625rem] font-inter shadow-[0_8px_24px_rgba(0,27,44,0.12)]">
      <p className="font-urbanist text-[1.125rem] font-bold text-neutral-foreground">{formatRupees(point.amount)}</p>
      <p className="text-[0.75rem] text-muted">{point.label}, {point.gifts} {point.gifts === 1 ? 'gift' : 'gifts'}</p>
    </div>
  );
};

const RankedBars = ({ rows, valueLabel, emptyText, label }) => {
  const max = Math.max(...rows.map((row) => row.value), 0);
  if (!rows.length) {
    return <p className="py-[1.5rem] text-center text-[0.875rem] text-muted">{emptyText}</p>;
  }
  return (
    <ul aria-label={label} className="space-y-[0.875rem]">
      {rows.map((row) => (
        <li key={row.key}>
          <div className="mb-[0.375rem] flex items-baseline justify-between gap-[0.75rem] text-[0.875rem]">
            <span className="min-w-0 truncate font-medium text-neutral-foreground">
              {row.name}
              {row.note && <span className="ml-[0.375rem] font-normal text-muted">{row.note}</span>}
            </span>
            <span className="shrink-0 font-semibold tabular-nums text-neutral-foreground">{valueLabel(row.value)}</span>
          </div>
          <svg aria-hidden="true" className="block h-[0.625rem] w-full overflow-visible">
            <rect x="0" y="0" height="10" rx="4" width={`${max ? Math.max((row.value / max) * 100, 2) : 0}%`} className="fill-secondary-background" />
            <rect x="0" y="0" height="10" width="4" className="fill-secondary-background" />
          </svg>
        </li>
      ))}
    </ul>
  );
};

const DonationInsights = () => {
  const [range, setRange] = useState('30');
  const [summary, setSummary] = useState(null);
  const [isSummaryLoading, setIsSummaryLoading] = useState(true);
  const [summaryFailed, setSummaryFailed] = useState(false);
  const [summaryAttempt, setSummaryAttempt] = useState(0);

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [causeFilter, setCauseFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [rows, setRows] = useState([]);
  const [tableTotal, setTableTotal] = useState(0);
  const [tableHasMore, setTableHasMore] = useState(false);
  const [tablePage, setTablePage] = useState(1);
  const [isTableLoading, setIsTableLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const summaryRequest = useRef(0);
  const tableRequest = useRef(0);
  const rangeInfo = ranges.find((option) => option.value === range);

  const tableParams = useMemo(() => ({
    from: rangeStart(range),
    timezone: TIMEZONE,
    search: debouncedSearch || undefined,
    cause: causeFilter,
    status: statusFilter,
  }), [range, debouncedSearch, causeFilter, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const requestId = ++summaryRequest.current;
    const fetchSummary = async () => {
      setIsSummaryLoading(true);
      setSummaryFailed(false);
      try {
        const res = await axiosInstance.get('/updates/donation-summary', {
          params: { from: rangeStart(range), unit: rangeInfo.unit, timezone: TIMEZONE },
        });
        if (requestId === summaryRequest.current) setSummary(res.data);
      } catch (error) {
        console.error('Failed to fetch donation summary:', error);
        if (requestId === summaryRequest.current) {
          setSummaryFailed(true);
          toast.error('Failed to fetch donation summary');
        }
      } finally {
        if (requestId === summaryRequest.current) setIsSummaryLoading(false);
      }
    };
    fetchSummary();
  }, [range, summaryAttempt]);

  const fetchDonationsPage = async (page) => {
    const requestId = ++tableRequest.current;
    if (page === 1) setIsTableLoading(true);
    else setIsLoadingMore(true);
    try {
      const res = await axiosInstance.get('/updates/donations', {
        params: { ...tableParams, page, limit: TABLE_PAGE_SIZE },
      });
      if (requestId !== tableRequest.current) return;
      setRows((prev) => (page === 1 ? res.data.donations : [...prev, ...res.data.donations]));
      setTableTotal(res.data.total);
      setTableHasMore(res.data.hasMore);
      setTablePage(page);
    } catch (error) {
      console.error('Failed to fetch donations:', error);
      if (requestId === tableRequest.current) toast.error('Failed to fetch donations');
    } finally {
      if (requestId === tableRequest.current) {
        setIsTableLoading(false);
        setIsLoadingMore(false);
      }
    }
  };

  useEffect(() => {
    fetchDonationsPage(1);
  }, [tableParams]);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const res = await axiosInstance.get('/updates/donations/export', { params: tableParams, responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const link = document.createElement('a');
      link.href = url;
      link.download = `hkv-donations-${range === 'all' ? 'all-time' : `last-${range}-days`}-${dayjs().format('YYYY-MM-DD')}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      toast.success(`Exported ${tableTotal} ${tableTotal === 1 ? 'donation' : 'donations'}`);
    } catch (error) {
      console.error('Failed to export donations:', error);
      toast.error('Failed to export donations');
    } finally {
      setIsExporting(false);
    }
  };

  const insights = useMemo(() => {
    if (!summary) return null;
    const { range: summaryRange } = summary;
    const unit = summaryRange.unit;
    const buckets = [];
    if (summaryRange.from) {
      const byStart = new Map<string, any>(summary.timeline.map((bucket) => [dayjs(bucket.start).format('YYYY-MM-DD'), bucket]));
      const end = dayjs(summaryRange.to);
      for (let cursor = dayjs(summaryRange.from).startOf(unit); !cursor.isAfter(end, unit); cursor = cursor.add(1, unit)) {
        const bucket = byStart.get(cursor.format('YYYY-MM-DD'));
        buckets.push({
          key: cursor.format('YYYY-MM-DD'),
          label: unit === 'month' ? cursor.format('MMM YYYY') : unit === 'week' ? `Week of ${cursor.format('D MMM')}` : cursor.format('D MMM'),
          tick: unit === 'month' ? cursor.format('MMM') : cursor.format('D MMM'),
          amount: bucket?.total || 0,
          gifts: bucket?.count || 0,
        });
      }
    }

    const topCities = summary.cities.top.map((entry) => ({
      key: entry.city || 'no-city',
      name: entry.city || 'City not given',
      value: entry.total,
    }));
    if (summary.cities.other.cities) {
      topCities.push({
        key: 'other-cities',
        name: `${summary.cities.other.cities} other ${summary.cities.other.cities === 1 ? 'city' : 'cities'}`,
        value: summary.cities.other.total,
      });
    }

    return {
      unit,
      raised: summary.succeeded.total,
      gifts: summary.succeeded.count,
      average: summary.succeeded.average,
      donors: summary.succeeded.donors,
      totalDonations: summary.totalDonations,
      statusCounts: statuses.map((status) => ({ ...status, count: summary.statusCounts[status.value] || 0 })),
      byCause: summary.byCause.map((entry) => ({
        key: String(entry.cause),
        name: causeLabel(entry.cause),
        value: entry.total,
        note: `${entry.count} ${entry.count === 1 ? 'gift' : 'gifts'}`,
      })),
      topItems: summary.topItems.map((entry) => ({
        key: `${entry.itemType}-${entry.itemName}`,
        name: entry.itemName || 'Unnamed item',
        note: entry.itemType === 'Kit' ? 'Kit' : 'Grocery',
        value: entry.quantity,
      })),
      topCities,
      timeline: buckets,
    };
  }, [summary]);

  const showSummaryLoader = isSummaryLoading && !insights;
  const summaryFrame = isSummaryLoading && insights ? 'opacity-60 transition-opacity' : 'transition-opacity';
  const succeededCount = insights?.statusCounts.find((status) => status.value === 'succeeded')?.count || 0;

  return (
    <div className="flex flex-col gap-[1.5rem]">
      <header className="flex flex-col gap-[1rem] lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-urbanist text-[1.875rem] font-bold leading-tight text-neutral-foreground sm:text-[2.25rem]">Donations</h1>
          <p className="mt-[0.375rem] max-w-[38rem] text-[0.9375rem] text-muted">
            Every donation made on the donor site. Money raised counts succeeded donations only.
          </p>
        </div>
        <div role="group" aria-label="Date range" className="flex w-fit rounded-full bg-white p-[0.25rem] shadow-custom-mission-vision">
          {ranges.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={range === option.value}
              onClick={() => setRange(option.value)}
              className={`h-[2.25rem] rounded-full px-[0.875rem] text-[0.8125rem] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-background sm:px-[1rem] ${
                range === option.value ? 'bg-primary-background text-white' : 'text-primary-blue hover:bg-cream'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </header>

      {summaryFailed && !isSummaryLoading && (
        <Card>
          <CardContent className="flex flex-col items-start gap-[1rem] p-[1.5rem] sm:flex-row sm:items-center sm:justify-between">
            <p role="alert" className="text-[0.9375rem] text-neutral-foreground">
              The donation summary could not be loaded. Check the connection and try again.
            </p>
            <Button variant="outline" onClick={() => setSummaryAttempt((attempt) => attempt + 1)}>
              <RefreshCcw />
              Try Again
            </Button>
          </CardContent>
        </Card>
      )}

      <div aria-busy={isSummaryLoading} className={`flex flex-col gap-[1.5rem] ${summaryFrame}`}>
        <Card>
          <CardContent className="p-[1.5rem] sm:p-[1.75rem]">
            {showSummaryLoader || !insights ? (
              <Loader size="inline" label="Loading donations" />
            ) : (
              <>
                <dl className="grid grid-cols-2 gap-x-[1.5rem] gap-y-[1.5rem] lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
                  <div className="col-span-2 flex flex-col-reverse justify-end lg:col-span-1">
                    <dt className="mt-[0.375rem] text-[0.875rem] font-semibold text-[#3f3f40]">Raised</dt>
                    <dd className="font-urbanist text-[2.75rem] font-bold leading-none text-neutral-foreground sm:text-[3.25rem]">{formatRupees(insights.raised)}</dd>
                  </div>
                  <div className="flex flex-col-reverse justify-end">
                    <dt className="mt-[0.375rem] text-[0.875rem] font-semibold text-[#3f3f40]">Gifts</dt>
                    <dd className="font-urbanist text-[2rem] font-bold leading-none text-neutral-foreground">{insights.gifts.toLocaleString('en-IN')}</dd>
                  </div>
                  <div className="flex flex-col-reverse justify-end">
                    <dt className="mt-[0.375rem] text-[0.875rem] font-semibold text-[#3f3f40]">Average gift</dt>
                    <dd className="font-urbanist text-[2rem] font-bold leading-none text-neutral-foreground">{insights.gifts ? formatRupees(insights.average) : '–'}</dd>
                  </div>
                  <div className="flex flex-col-reverse justify-end">
                    <dt className="mt-[0.375rem] text-[0.875rem] font-semibold text-[#3f3f40]">Donors</dt>
                    <dd className="font-urbanist text-[2rem] font-bold leading-none text-neutral-foreground">{insights.donors.toLocaleString('en-IN')}</dd>
                  </div>
                </dl>
                <p className="mt-[1.25rem] border-t border-[#F1ECE4] pt-[0.875rem] text-[0.8125rem] text-muted">
                  Succeeded donations from {rangeInfo.caption}. Donors are counted once per email address.
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-[1.5rem] lg:grid-cols-12">
          <Card className="lg:col-span-8">
            <CardHeader className="pb-[0.5rem]">
              <CardTitle>Money Raised</CardTitle>
              <p className="text-[0.8125rem] text-muted">
                Succeeded donations per {insights?.unit || rangeInfo.unit || 'week'}, {rangeInfo.caption}
              </p>
            </CardHeader>
            <CardContent>
              {showSummaryLoader || !insights ? (
                <Loader size="inline" label="Loading chart" />
              ) : insights.gifts === 0 ? (
                <p className="py-[3rem] text-center text-[0.9375rem] text-muted">No succeeded donations in {rangeInfo.caption}.</p>
              ) : (
                <figure>
                  <div
                    role="img"
                    aria-label={`Bar chart of money raised per ${insights.unit} in ${rangeInfo.caption}. Total ${formatRupees(insights.raised)}. The table below lists every bar.`}
                    className="h-[16rem] w-full sm:h-[18rem]"
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={insights.timeline} margin={{ top: 8, right: 4, bottom: 0, left: 0 }} barCategoryGap={insights.timeline.length > 20 ? 2 : '20%'}>
                        <CartesianGrid vertical={false} stroke="#EFEAE3" />
                        <XAxis
                          dataKey="tick"
                          tickLine={false}
                          axisLine={{ stroke: '#E4DED5' }}
                          tick={{ fill: '#656565', fontSize: 12 }}
                          interval="preserveStartEnd"
                          minTickGap={16}
                        />
                        <YAxis
                          tickFormatter={formatCompactRupees}
                          tickLine={false}
                          axisLine={false}
                          tick={{ fill: '#656565', fontSize: 12 }}
                          width={56}
                          allowDecimals={false}
                        />
                        <Tooltip content={<ChartTooltip />} cursor={{ fill: '#FFF7ED' }} />
                        <Bar dataKey="amount" fill={BAR_COLOR} activeBar={{ fill: BAR_ACTIVE_COLOR }} radius={[4, 4, 0, 0]} maxBarSize={24} isAnimationActive={false} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <details className="mt-[1rem] rounded-[16px] bg-neutral-background px-[1rem] py-[0.75rem] text-[0.875rem]">
                    <summary className="cursor-pointer font-semibold text-primary-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-background">
                      Show the numbers as a table
                    </summary>
                    <div className="mt-[0.75rem] max-h-[16rem] overflow-y-auto">
                      <table className="w-full text-left">
                        <caption className="sr-only">Money raised per {insights.unit}</caption>
                        <thead>
                          <tr className="text-[0.8125rem] text-muted">
                            <th scope="col" className="py-[0.375rem] font-medium">Period</th>
                            <th scope="col" className="py-[0.375rem] text-right font-medium">Gifts</th>
                            <th scope="col" className="py-[0.375rem] text-right font-medium">Raised</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F1ECE4]">
                          {insights.timeline.map((bucket) => (
                            <tr key={bucket.key}>
                              <td className="py-[0.375rem]">{bucket.label}</td>
                              <td className="py-[0.375rem] text-right tabular-nums">{bucket.gifts}</td>
                              <td className="py-[0.375rem] text-right tabular-nums">{formatRupees(bucket.amount)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </details>
                </figure>
              )}
            </CardContent>
          </Card>

          <Card className="lg:col-span-4">
            <CardHeader className="pb-[0.5rem]">
              <CardTitle>By Cause</CardTitle>
              <p className="text-[0.8125rem] text-muted">Succeeded donations, {rangeInfo.caption}</p>
            </CardHeader>
            <CardContent>
              {showSummaryLoader || !insights ? (
                <Loader size="inline" label="Loading causes" />
              ) : (
                <RankedBars
                  rows={insights.byCause}
                  valueLabel={formatRupees}
                  emptyText={`No succeeded donations in ${rangeInfo.caption}.`}
                  label="Money raised by cause"
                />
              )}
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 gap-[1.5rem] lg:grid-cols-3">
          <Card>
            <CardHeader className="pb-[0.5rem]">
              <CardTitle>Payment Status</CardTitle>
              <p className="text-[0.8125rem] text-muted">All donations started, {rangeInfo.caption}</p>
            </CardHeader>
            <CardContent>
              {showSummaryLoader || !insights ? (
                <Loader size="inline" label="Loading payment status" />
              ) : insights.totalDonations === 0 ? (
                <p className="py-[1.5rem] text-center text-[0.875rem] text-muted">No donations in {rangeInfo.caption}.</p>
              ) : (
                <>
                  <p className="font-urbanist text-[2rem] font-bold leading-none text-neutral-foreground">{percent(succeededCount, insights.totalDonations)}%</p>
                  <p className="mt-[0.25rem] text-[0.875rem] text-muted">of {insights.totalDonations} donations went through</p>
                  <svg
                    role="img"
                    aria-label={insights.statusCounts.map((status) => `${status.label} ${status.count}`).join(', ')}
                    viewBox="0 0 100 8"
                    preserveAspectRatio="none"
                    className="mt-[1rem] block h-[0.5rem] w-full overflow-hidden rounded-full"
                  >
                    {insights.statusCounts.filter((status) => status.count > 0).map((status, index, shown) => {
                      const offset = shown.slice(0, index).reduce((sum, entry) => sum + entry.count, 0);
                      const gap = index < shown.length - 1 ? 0.6 : 0;
                      return (
                        <rect
                          key={status.value}
                          x={(offset / insights.totalDonations) * 100}
                          y="0"
                          height="8"
                          width={Math.max((status.count / insights.totalDonations) * 100 - gap, 0)}
                          className={status.fill}
                        />
                      );
                    })}
                  </svg>
                  <ul className="mt-[1rem] space-y-[0.5rem] text-[0.875rem]">
                    {insights.statusCounts.map((status) => (
                      <li key={status.value} className="flex items-center justify-between gap-[0.75rem]">
                        <span className="flex items-center gap-[0.5rem] text-neutral-foreground">
                          <span aria-hidden="true" className={`h-[0.625rem] w-[0.625rem] rounded-[3px] ${status.swatch}`} />
                          {status.label}
                        </span>
                        <span className="tabular-nums text-muted">
                          <span className="font-semibold text-neutral-foreground">{status.count}</span> ({percent(status.count, insights.totalDonations)}%)
                        </span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-[0.5rem]">
              <CardTitle>Most Given Items</CardTitle>
              <p className="text-[0.8125rem] text-muted">Kits and grocery items by quantity, succeeded donations</p>
            </CardHeader>
            <CardContent>
              {showSummaryLoader || !insights ? (
                <Loader size="inline" label="Loading items" />
              ) : (
                <RankedBars
                  rows={insights.topItems}
                  valueLabel={(value) => `${value.toLocaleString('en-IN')} given`}
                  emptyText={`No kits or grocery items were given in ${rangeInfo.caption}.`}
                  label="Most given kits and grocery items"
                />
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-[0.5rem]">
              <CardTitle>Where Donors Live</CardTitle>
              <p className="text-[0.8125rem] text-muted">Money raised by donor city, succeeded donations</p>
            </CardHeader>
            <CardContent>
              {showSummaryLoader || !insights ? (
                <Loader size="inline" label="Loading cities" />
              ) : (
                <RankedBars
                  rows={insights.topCities}
                  valueLabel={formatRupees}
                  emptyText={`No succeeded donations in ${rangeInfo.caption}.`}
                  label="Money raised by donor city"
                />
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-[1rem] space-y-0 pb-[1rem] sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>All Donations</CardTitle>
            <p className="mt-[0.25rem] text-[0.8125rem] text-muted">
              Every status, {rangeInfo.caption}. Showing {rows.length} of {tableTotal}.
            </p>
          </div>
          <Button variant="outline" onClick={handleExport} disabled={isTableLoading || isExporting || tableTotal === 0}>
            {isExporting ? <LoaderCircle className="animate-spin motion-reduce:animate-none" /> : <Download />}
            {isExporting ? 'Exporting...' : 'Export CSV'}
          </Button>
        </CardHeader>
        <CardContent className="p-[0.75rem] pt-0 sm:p-[1.25rem] sm:pt-0">
          <div className="mb-[1rem] grid grid-cols-1 gap-[0.75rem] px-[0.25rem] sm:grid-cols-[1fr_12rem_11rem]">
            <div>
              <Label htmlFor="donation-search" className="sr-only">Search donations</Label>
              <div className="relative">
                <Search aria-hidden="true" className="pointer-events-none absolute left-[0.875rem] top-1/2 h-[1rem] w-[1rem] -translate-y-1/2 text-muted" />
                <Input
                  id="donation-search"
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by donor, email or city"
                  maxLength={100}
                  className="pl-[2.5rem]"
                />
              </div>
            </div>
            <Select id="donation-cause" label="Cause" value={causeFilter} options={causeOptions} onChange={setCauseFilter} />
            <Select id="donation-status" label="Status" value={statusFilter} options={statusOptions} onChange={setStatusFilter} />
          </div>

          {isTableLoading && !rows.length ? (
            <Loader size="inline" label="Loading donations" />
          ) : !rows.length ? (
            <p className="py-[2.5rem] text-center text-[0.9375rem] text-muted">
              No donations match. Try another search, cause or status, or a wider date range.
            </p>
          ) : (
            <div aria-busy={isTableLoading} className={isTableLoading ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
              <Table className="max-md:block">
                <TableHeader className="max-md:hidden">
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Donor</TableHead>
                    <TableHead>City</TableHead>
                    <TableHead>Cause</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="max-md:block">
                  {rows.map((donation) => {
                    const status = statuses.find((option) => option.value === donation.status) || statuses[1];
                    return (
                      <TableRow key={donation._id} className="max-md:grid max-md:grid-cols-[1fr_auto] max-md:gap-x-[0.75rem] max-md:gap-y-[0.375rem] max-md:px-[0.25rem] max-md:py-[0.875rem]">
                        <TableCell className="whitespace-nowrap text-muted max-md:col-start-1 max-md:row-start-2 max-md:p-0 max-md:text-[0.8125rem]">
                          {dayjs(donation.donatedAt).format('D MMM YYYY')}
                        </TableCell>
                        <TableCell className="max-md:col-start-1 max-md:row-start-1 max-md:p-0">
                          <p className="font-semibold">{donorName(donation)}</p>
                          <p className="truncate text-[0.8125rem] text-muted max-md:hidden">{donation.donorInfo?.email}</p>
                        </TableCell>
                        <TableCell className="text-muted max-md:hidden">{donation.donorInfo?.city || '–'}</TableCell>
                        <TableCell className="text-muted max-md:col-span-2 max-md:row-start-3 max-md:p-0 max-md:text-[0.8125rem]">{causeOf(donation)}</TableCell>
                        <TableCell className="text-right font-urbanist text-[1rem] font-bold tabular-nums max-md:col-start-2 max-md:row-start-1 max-md:p-0">
                          {formatRupees(donation.amount)}
                        </TableCell>
                        <TableCell className="max-md:col-start-2 max-md:row-start-2 max-md:p-0 max-md:text-right">
                          <span className={`whitespace-nowrap rounded-full px-[0.625rem] py-[0.1875rem] text-[0.75rem] font-semibold ${status.chip}`}>
                            {status.label}
                          </span>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
              {tableHasMore && (
                <div className="flex justify-center pt-[1rem]">
                  <Button variant="outline" onClick={() => fetchDonationsPage(tablePage + 1)} disabled={isLoadingMore}>
                    {isLoadingMore && <LoaderCircle className="animate-spin motion-reduce:animate-none" />}
                    {isLoadingMore ? 'Loading...' : 'Show More'}
                  </Button>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default DonationInsights;
