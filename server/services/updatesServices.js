import Donation from "../models/Donations.js";
import RecentActivity from "../models/RecentActivity.js";

export const addRecentActivity = async ({ action, type }) => {
  try {
    await RecentActivity.create({ action, type });
    throw new Error('Activity log added successfully');
  } catch (err) {
    console.error('Activity log failed:', err.message);
  }
};

export const getRecentActivities = async (skip, limit) => {
  if (!Number.isInteger(skip) || skip < 0 || !Number.isInteger(limit) || limit <= 0) {
    throw new Error('Invalid pagination parameters');
  }
  return await RecentActivity.find()
  .sort({ date: -1, _id: -1 })
  .skip(skip)
  .limit(limit).lean();
};

export const getRecentActivitiesCount = async () => {
  return await RecentActivity.countDocuments();
}
export const getRecentDonations = async (skip, limit) => {
  if (!Number.isInteger(skip) || skip < 0 || !Number.isInteger(limit) || limit <= 0) {
    throw new Error('Invalid pagination parameters');
  }
  return await Donation.find()
  .sort({ donatedAt: -1, _id: -1 })
  .skip(skip)
  .limit(limit).lean();
};
export const getRecentDonationsCount = async () => {
  return await Donation.countDocuments();
}
export const DONATION_CAUSES = ['Annadaan', 'Vidyadaan', 'Sponsor a Child', 'items', 'unspecified'];
export const DONATION_STATUSES = ['pending', 'succeeded', 'failed', 'refunded'];
export const DONATION_CSV_HEADER = ['Date', 'Donor', 'Email', 'City', 'State', 'Cause', 'Items', 'Amount (INR)', 'Status'];

const DONATION_LIST_FIELDS = 'donorInfo.firstName donorInfo.lastName donorInfo.email donorInfo.city donorInfo.state donationType donatedFor items amount status donatedAt';

export const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const buildDonationsFilter = ({ from, to, search, cause, status }) => {
  const filter = {};
  if (from || to) {
    filter.donatedAt = {};
    if (from) filter.donatedAt.$gte = from;
    if (to) filter.donatedAt.$lte = to;
  }
  if (status) filter.status = status;
  if (cause === 'items') filter.donationType = 'items';
  else if (cause === 'unspecified') Object.assign(filter, { donationType: 'amount', donatedFor: null });
  else if (cause) filter.donatedFor = cause;
  if (search) {
    const pattern = escapeRegex(search);
    const regex = new RegExp(pattern, 'i');
    filter.$or = [
      { 'donorInfo.email': regex },
      { 'donorInfo.city': regex },
      { 'donorInfo.state': regex },
      { $expr: { $regexMatch: {
        input: { $concat: [{ $ifNull: ['$donorInfo.firstName', ''] }, ' ', { $ifNull: ['$donorInfo.lastName', ''] }] },
        regex: pattern,
        options: 'i'
      } } }
    ];
  }
  return filter;
};

export const getDonationsPage = async (filters, skip, limit) => {
  if (!Number.isInteger(skip) || skip < 0 || !Number.isInteger(limit) || limit <= 0) {
    throw new Error('Invalid pagination parameters');
  }
  const filter = buildDonationsFilter(filters);
  const [donations, total] = await Promise.all([
    Donation.find(filter)
      .sort({ donatedAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .select(DONATION_LIST_FIELDS)
      .lean(),
    Donation.countDocuments(filter)
  ]);
  return { donations, total };
};

export const getDonationsCursor = (filters) => {
  return Donation.find(buildDonationsFilter(filters))
    .sort({ donatedAt: -1, _id: -1 })
    .select(DONATION_LIST_FIELDS)
    .lean()
    .cursor();
};

const csvCell = (value) => {
  let text = value === null || value === undefined ? '' : String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
};

const causeLabel = (donation) => {
  if (donation.donationType === 'items') return 'Kits & groceries';
  return donation.donatedFor || 'Not specified';
};

const formatCsvDate = (date, timezone) => {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
    timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  }).formatToParts(new Date(date)).map((part) => [part.type, part.value]));
  return `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute}`;
};

export const toCsvLine = (values) => values.map(csvCell).join(',') + '\r\n';

export const donationToCsvValues = (donation, timezone) => [
  formatCsvDate(donation.donatedAt, timezone),
  [donation.donorInfo?.firstName, donation.donorInfo?.lastName].filter(Boolean).join(' ') || 'Donor',
  donation.donorInfo?.email,
  donation.donorInfo?.city,
  donation.donorInfo?.state,
  causeLabel(donation),
  (donation.items || []).map((item) => `${item.quantity} x ${item.itemName}`).join('; '),
  donation.amount,
  donation.status
];

export const getEarliestDonationDate = async () => {
  const earliest = await Donation.findOne().sort({ donatedAt: 1, _id: 1 }).select('donatedAt').lean();
  return earliest ? earliest.donatedAt : null;
};

export const getDonationSummary = async ({ from, to, unit, timezone, topItemsLimit = 6, topCitiesLimit = 5 }) => {
  const match = buildDonationsFilter({ from, to });
  const succeeded = { $match: { status: 'succeeded' } };
  const donorKey = {
    $toLower: {
      $cond: [
        { $gt: [{ $strLenCP: { $ifNull: ['$donorInfo.email', ''] } }, 0] },
        '$donorInfo.email',
        { $concat: [{ $ifNull: ['$donorInfo.firstName', ''] }, ' ', { $ifNull: ['$donorInfo.lastName', ''] }] }
      ]
    }
  };

  const [result] = await Donation.aggregate([
    { $match: match },
    { $facet: {
      totals: [
        succeeded,
        { $group: { _id: donorKey, total: { $sum: '$amount' }, count: { $sum: 1 } } },
        { $group: { _id: null, total: { $sum: '$total' }, count: { $sum: '$count' }, donors: { $sum: 1 } } }
      ],
      statusCounts: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
      byCause: [
        succeeded,
        { $group: { _id: { $cond: [{ $eq: ['$donationType', 'items'] }, 'items', '$donatedFor'] }, total: { $sum: '$amount' }, count: { $sum: 1 } } },
        { $sort: { total: -1 } }
      ],
      timeline: [
        succeeded,
        { $group: { _id: { $dateTrunc: { date: '$donatedAt', unit, timezone, startOfWeek: 'sunday' } }, total: { $sum: '$amount' }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } }
      ],
      topItems: [
        succeeded,
        { $unwind: '$items' },
        { $group: { _id: { itemType: '$items.itemType', itemName: '$items.itemName' }, quantity: { $sum: '$items.quantity' }, total: { $sum: { $multiply: ['$items.quantity', '$items.price'] } } } },
        { $sort: { quantity: -1, '_id.itemName': 1 } },
        { $limit: topItemsLimit }
      ],
      cities: [
        succeeded,
        { $group: {
          _id: { $let: { vars: { city: { $trim: { input: { $ifNull: ['$donorInfo.city', ''] } } } }, in: { $cond: [{ $eq: ['$$city', ''] }, null, '$$city'] } } },
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        } },
        { $sort: { total: -1, _id: 1 } }
      ]
    } }
  ]);

  const totals = result.totals[0] || { total: 0, count: 0, donors: 0 };
  const statusCounts = Object.fromEntries(DONATION_STATUSES.map((status) => [status, 0]));
  result.statusCounts.forEach((entry) => { if (entry._id in statusCounts) statusCounts[entry._id] = entry.count; });
  const otherCities = result.cities.slice(topCitiesLimit);

  return {
    succeeded: {
      total: totals.total,
      count: totals.count,
      average: totals.count ? totals.total / totals.count : 0,
      donors: totals.donors
    },
    statusCounts,
    totalDonations: Object.values(statusCounts).reduce((sum, count) => sum + count, 0),
    byCause: result.byCause.map((entry) => ({ cause: entry._id, total: entry.total, count: entry.count })),
    timeline: result.timeline.map((entry) => ({ start: entry._id, total: entry.total, count: entry.count })),
    topItems: result.topItems.map((entry) => ({ itemType: entry._id.itemType, itemName: entry._id.itemName, quantity: entry.quantity, total: entry.total })),
    cities: {
      top: result.cities.slice(0, topCitiesLimit).map((entry) => ({ city: entry._id, total: entry.total, count: entry.count })),
      other: {
        cities: otherCities.length,
        total: otherCities.reduce((sum, entry) => sum + entry.total, 0),
        count: otherCities.reduce((sum, entry) => sum + entry.count, 0)
      }
    }
  };
};
