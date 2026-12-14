import Job from '../models/Job.js';
import Application from '../models/Application.js';


export const getApplicationsByJobId = async (jobId, skip = 0, limit = 10) => {
  try {
    if (!jobId || typeof jobId !== 'string')
      throw new Error('Invalid or missing jobId');
    if (skip < 0 || limit <= 0)
      throw new Error('Invalid skip or limit values');

    const applications = await Application.find({ jobId })
      .sort({ appliedDate: -1 })
      .skip(skip)
      .limit(limit)
      .select('fullname email appliedDate status jobId');

    return {
      data: applications,
      metadata: {
        lastUpdated: new Date().toISOString(),
        page: Math.floor(skip / limit) + 1,
        pageSize: limit
      }
    };
  } catch (error) {
    console.error('Error fetching applications:', error.message);
    throw new Error(`Failed to fetch applications: ${error.message}`);
  }
};
export const getApplicationsSummary = async () => {
  const counts = await Application.aggregate([
    { $group: { _id: { jobId: '$jobId', status: '$status' }, count: { $sum: 1 } } }
  ]);

  const byJob = new Map();
  counts.forEach(({ _id, count }) => {
    const jobId = String(_id.jobId);
    const entry = byJob.get(jobId) || { jobId, pending: 0, shortlisted: 0, rejected: 0, total: 0 };
    if (_id.status in entry) entry[_id.status] += count;
    entry.total += count;
    byJob.set(jobId, entry);
  });
  return [...byJob.values()];
};

export const getApplicationById = async (id) => {
  const data = await Application.findById(id).populate('jobId', 'title');
  return data ;
};

export const updateApplicationStatus = async (id, status) => {
  return await Application.findByIdAndUpdate(id, { status }, { new: true });
};

export const createApplication = async (data) => {
  const application = await Application.create(data);
  await Job.findByIdAndUpdate(data.jobId, { $inc: { noOfApplications: 1 } });
  return application;
};