import express from "express";
import {
  getRecentActivities, getRecentActivitiesCount, getRecentDonations, getRecentDonationsCount,
  getDonationSummary, getEarliestDonationDate, getDonationsPage, getDonationsCursor,
  donationToCsvValues, toCsvLine, DONATION_CAUSES, DONATION_STATUSES, DONATION_CSV_HEADER
} from "../services/updatesServices.js";
import { verifyAdminToken } from "../middlewares/verifyAdminToken.js";

const router = express.Router();

const DONATION_UNITS = ['day', 'week', 'month'];
const MAX_SEARCH_LENGTH = 100;
const MAX_PAGE_LIMIT = 100;

const isValidTimezone = (timezone) => {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: timezone });
    return true;
  } catch {
    return false;
  }
};

const parseDonationQuery = (query) => {
  const { from, to, timezone = 'UTC', search, cause, status } = query;
  if ([from, to, timezone, search, cause, status].some((value) => value !== undefined && typeof value !== 'string'))
    return { error: 'Invalid query parameter' };

  const fromDate = from ? new Date(from) : undefined;
  const toDate = to ? new Date(to) : undefined;
  if ((fromDate && isNaN(fromDate)) || (toDate && isNaN(toDate))) return { error: 'Invalid from or to date' };
  if (fromDate && toDate && fromDate > toDate) return { error: 'from must not be after to' };
  if (!isValidTimezone(timezone)) return { error: 'Invalid timezone' };
  if (cause && cause !== 'all' && !DONATION_CAUSES.includes(cause)) return { error: 'Invalid cause' };
  if (status && status !== 'all' && !DONATION_STATUSES.includes(status)) return { error: 'Invalid status' };

  const searchText = (search || '').trim();
  if (searchText.length > MAX_SEARCH_LENGTH) return { error: 'Search text is too long' };

  return {
    timezone,
    filters: {
      from: fromDate,
      to: toDate,
      search: searchText || undefined,
      cause: cause && cause !== 'all' ? cause : undefined,
      status: status && status !== 'all' ? status : undefined
    }
  };
};

router.use(verifyAdminToken);

router.get('/recent-activity', async (req, res) => {
  try {
    const { page = 1, limit = 7, activitiesCount = undefined } = req.query;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);

    if (pageNum < 1 || limitNum < 1 || isNaN(pageNum) || isNaN(limitNum)) 
      return res.status(400).json({ message: 'Invalid page or limit parameter' });    

    const skip = (pageNum - 1) * limitNum;
    const recentActivities = await getRecentActivities(skip, limitNum);

    const totalActivities = +activitiesCount || await getRecentActivitiesCount()
    const hasMore = skip + recentActivities.length < totalActivities;

    res.status(200).json({
      activities: recentActivities,
      hasMore,
      totalActivities
    });
  } catch (error) {
    console.error('Error fetching recent activities:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.get('/recent-donations', async (req, res) => {
  try {
    const { page = 1, limit = 5, donationsCount = undefined } = req.query;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);

    if (pageNum < 1 || limitNum < 1 || isNaN(pageNum) || isNaN(limitNum)) {
      return res.status(400).json({ message: 'Invalid page or limit parameter' });
    }
    const skip = (pageNum - 1) * limitNum;
    const recentDonations = await getRecentDonations(skip, limitNum);
    const totalDonations = +donationsCount || await getRecentDonationsCount();
    const hasMore = skip + recentDonations.length < totalDonations;
    res.status(200).json({
      donations: recentDonations,
      hasMore,
      totalDonations
    });
  } catch (error) {
    console.error('Error fetching recent donations:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.get('/donation-summary', async (req, res) => {
  try {
    const parsed = parseDonationQuery(req.query);
    if (parsed.error) return res.status(400).json({ message: parsed.error });

    const { unit } = req.query;
    if (unit !== undefined && !DONATION_UNITS.includes(unit))
      return res.status(400).json({ message: 'Invalid unit parameter' });

    const { from, to } = parsed.filters;
    const rangeEnd = to || new Date();
    const rangeStart = from || await getEarliestDonationDate();
    const spanDays = rangeStart ? Math.ceil((rangeEnd - rangeStart) / 86400000) : 1;
    const bucketUnit = unit || (spanDays <= 31 ? 'day' : spanDays <= 180 ? 'week' : 'month');

    const summary = await getDonationSummary({ from, to, unit: bucketUnit, timezone: parsed.timezone });
    res.status(200).json({
      range: { from: rangeStart, to: rangeEnd, unit: bucketUnit, timezone: parsed.timezone },
      ...summary
    });
  } catch (error) {
    console.error('Error fetching donation summary:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.get('/donations', async (req, res) => {
  try {
    const parsed = parseDonationQuery(req.query);
    if (parsed.error) return res.status(400).json({ message: parsed.error });

    const { page = '1', limit = '20' } = req.query;
    const pageNum = Number(page);
    const limitNum = Number(limit);
    if (!Number.isInteger(pageNum) || pageNum < 1 || !Number.isInteger(limitNum) || limitNum < 1 || limitNum > MAX_PAGE_LIMIT)
      return res.status(400).json({ message: 'Invalid page or limit parameter' });

    const skip = (pageNum - 1) * limitNum;
    const { donations, total } = await getDonationsPage(parsed.filters, skip, limitNum);
    res.status(200).json({
      donations,
      total,
      hasMore: skip + donations.length < total,
      page: pageNum,
      limit: limitNum
    });
  } catch (error) {
    console.error('Error fetching donations:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.get('/donations/export', async (req, res) => {
  const parsed = parseDonationQuery(req.query);
  if (parsed.error) return res.status(400).json({ message: parsed.error });

  try {
    const stamp = new Date().toISOString().slice(0, 10);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="hkv-donations-${stamp}.csv"`);
    res.write(toCsvLine(DONATION_CSV_HEADER));
    for await (const donation of getDonationsCursor(parsed.filters)) {
      res.write(toCsvLine(donationToCsvValues(donation, parsed.timezone)));
    }
    res.end();
  } catch (error) {
    console.error('Error exporting donations:', error);
    if (!res.headersSent) return res.status(500).json({ message: 'Internal server error' });
    res.end();
  }
});

export default router;
