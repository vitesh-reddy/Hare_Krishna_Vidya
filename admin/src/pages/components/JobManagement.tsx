import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent } from '../../TSX-src/components/ui/card';
import { Button } from '../../TSX-src/components/ui/button';
import { Input } from '../../TSX-src/components/ui/input';
import { Textarea } from '../../TSX-src/components/ui/textarea';
import { Label } from '../../TSX-src/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../TSX-src/components/ui/table';
import { Plus, Pencil, Trash2, Save, X, Users, Eye, ToggleRight, ToggleLeft, RefreshCcw, ArrowLeft, ChevronLeft, ChevronRight, MapPin, LoaderCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { useJobAdminContext } from '../../contexts/JobContextAdmin';
import Loader from '../../components/common/Loader';
import { Select } from '../../TSX-src/components/ui/select';
import { Link } from 'react-router-dom';

const PAGE_SIZE = 10;

const applicationStatusOptions = [
  { value: 'pending', label: 'Pending' },
  { value: 'shortlisted', label: 'Shortlisted' },
  { value: 'rejected', label: 'Rejected' },
];

const applicationStatusChip = (status) =>
  status === 'shortlisted'
    ? 'bg-[#E7F5EC] text-[#1F6B43] hover:border-transparent'
    : status === 'rejected'
      ? 'bg-[#FEE4E2] text-[#B42318] hover:border-transparent'
      : 'bg-[#FEF3C7] text-[#92400E] hover:border-transparent';

const applicationPipeline = [
  { value: 'shortlisted', label: 'Shortlisted', fill: 'fill-[#2e9d57]', swatch: 'bg-[#2e9d57]' },
  { value: 'pending', label: 'Pending', fill: 'fill-[#dca000]', swatch: 'bg-[#dca000]' },
  { value: 'rejected', label: 'Rejected', fill: 'fill-[#d33f3f]', swatch: 'bg-[#d33f3f]' },
];

const ApplicationDialog = ({ open, setOpen, updateApplicationStatus }) => {
  const { getApplicationById } = useJobAdminContext();
  const [application, setApplication] = useState(null);

  useEffect(() => {
    if (!open || !open.id) {
      setApplication(null);
      return;
    }

    const fetchApplication = async () => {
      try {
        const data = await getApplicationById(open.id);
        setApplication(data);
      } catch (error) {
        console.error('Error fetching application:', error);
        toast.error('Failed to fetch application');
      }
    };

    fetchApplication();
  }, [open, getApplicationById]);

  const handleStatusChange = async (status) => {
    if (!application) return;
    try {
      await updateApplicationStatus(application._id, status);
      setApplication((prev) => ({ ...prev, status }));
    } catch (error) {
      console.error('Error updating application status:', error);
      toast.error('Failed to update application status');
    }
  };

  if (!application) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#001b2c]/60 px-[1rem] backdrop-blur-sm transition-all duration-300">
      <div role="dialog" aria-modal="true" aria-labelledby="application-title" className="max-h-[90vh] w-full max-w-[40rem] overflow-y-auto rounded-[28px] bg-white p-[1.5rem] shadow-[0_24px_60px_rgba(0,27,44,0.3)] sm:p-[1.75rem]">
        <div className="mb-[1.25rem] border-b border-[#F1ECE4] pb-[1rem]">
          <h2 id="application-title" className="font-urbanist text-[1.5rem] font-bold text-neutral-foreground">
            Application Details
          </h2>
          <p className="mt-[0.125rem] text-[0.875rem] text-muted">Review applicant information</p>
        </div>
        <dl className="space-y-[1.125rem] text-[0.9375rem]">
          <div className="grid grid-cols-1 gap-[1rem] md:grid-cols-2">
            <div>
              <dt className="mb-[0.25rem] text-[0.8125rem] text-muted">
                Full Name
              </dt>
              <dd className="font-semibold text-neutral-foreground">{application.fullname}</dd>
            </div>
            <div>
              <dt className="mb-[0.25rem] text-[0.8125rem] text-muted">
                Email
              </dt>
              <dd>
                <Link
                  to={`mailto:${application.email}`}
                  className="break-all font-semibold text-[#1d4ed8] underline-offset-2 hover:underline"
                >
                  {application.email}
                </Link>
              </dd>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-[1rem] md:grid-cols-2">
            <div>
              <dt className="mb-[0.25rem] text-[0.8125rem] text-muted">
                Job Title
              </dt>
              <dd className="font-semibold text-neutral-foreground">
                {application.jobId?.title || 'N/A'}
              </dd>
            </div>
            <div>
              <dt className="mb-[0.25rem] text-[0.8125rem] text-muted">
                Applied Date
              </dt>
              <dd className="font-semibold text-neutral-foreground">
                {new Date(application.appliedDate).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })}
              </dd>
            </div>
          </div>
          <div>
            <dt className="mb-[0.25rem] text-[0.8125rem] text-muted">
              Profile URL
            </dt>
            <dd>
              {application.profileUrl ? (
                <Link
                  to={application.profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="break-all font-semibold text-[#1d4ed8] underline-offset-2 hover:underline"
                >
                  {application.profileUrl}
                </Link>
              ) : (
                <span className="text-muted">Not provided</span>
              )}
            </dd>
          </div>
          <div>
            <dt className="mb-[0.375rem] text-[0.8125rem] text-muted">
              Cover Letter
            </dt>
            <dd className="rounded-[16px] bg-neutral-background p-[1rem]">
              <p className="whitespace-pre-line text-[0.9375rem] leading-[1.6] text-neutral-foreground">
                {application.coverLetter || 'Not provided'}
              </p>
            </dd>
          </div>
        </dl>
        <div className="mt-[1.25rem]">
          <p id="application-status-label" className="mb-[0.375rem] block text-[0.8125rem] text-muted">
            Status
          </p>
          <div className="w-[11rem]">
            <Select
              id="application-status"
              labelledBy="application-status-label"
              value={application.status}
              onChange={(status) => handleStatusChange(status)}
              options={applicationStatusOptions}
              className={`h-[2.5rem] rounded-full border-transparent px-[1rem] text-[0.875rem] font-semibold ${applicationStatusChip(application.status)}`}
            />
          </div>
        </div>
        <div className="mt-[1.75rem] flex justify-end border-t border-[#F1ECE4] pt-[1rem]">
          <Button
            variant="outline"
            onClick={() => setOpen(null)}
          >
            Back
          </Button>
        </div>
      </div>
    </div>
  );
};

const JobManagement = () => {
  const { jobs, applications, jobCount, applicationCounts, hasMoreJobs, hasMoreApplications, isLoadingJobs, isLoadingApplications, togglingJobIds, applicationsSummary, fetchApplicationsSummary, fetchJobs, fetchApplications, createJob, updateJob, toggleJobStatus, setApplications, deleteJob, updateApplicationStatus, refreshJobs, refreshApplications, getApplicantsCountByJobId } = useJobAdminContext();

  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [viewingApplications, setViewingApplications] = useState(null);
  const [jobPage, setJobPage] = useState(1);
  const [applicationPage, setApplicationPage] = useState(1);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [jobToDelete, setJobToDelete] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    location: '',
    type: '',
    description: '',
    requirements: '',
    skills: [],
  });
  const [skillInput, setSkillInput] = useState('');
  const [viewingApplication, setViewingApplication] = useState(null);

  useEffect(() => {
    fetchJobs(jobPage);
  }, [jobPage]);

  useEffect(() => {
    fetchApplicationsSummary();
  }, []);

  const handleApplicationStatusUpdate = async (id, status) => {
    await updateApplicationStatus(id, status);
    fetchApplicationsSummary();
  };

  const addSkill = () => {
    if (skillInput.trim() && !formData.skills.includes(skillInput.trim())) {
      setFormData({ ...formData, skills: [...formData.skills, skillInput.trim()] });
      setSkillInput('');
    }
  };

  const removeSkill = (skillToRemove) => {
    setFormData({
      ...formData,
      skills: formData.skills.filter((skill) => skill !== skillToRemove),
    });
  };

  const validateForm = () => {
    if (!formData.title?.trim()) return 'Job title is required';
    if (!formData.description?.trim()) return 'Description is required';
    if (!formData.location?.trim()) return 'Location is required';
    if (!formData.type?.trim()) return 'Job type is required';
  };

  const handleSave = async () => {
    const errMessage = validateForm();
    if (errMessage) {
      toast.error(errMessage);
      return;
    }

    try {
      if (editingId) {
        await updateJob(editingId, formData);
        setEditingId(null);
        setIsCreating(false);
      } else {
        await createJob(formData);
        setIsCreating(false);
      }
      setFormData({
        title: '',
        location: '',
        type: '',
        description: '',
        requirements: '',
        skills: [],
      });
    } catch (error) {
      console.error('Error saving job:', error);
      toast.error(error.response?.data?.error || 'Failed to save job');
    }
  };

  const handleDelete = (id) => {
    setJobToDelete(id);
    setShowDeleteDialog(true);
  };

  const confirmDelete = async () => {
    if (jobToDelete) {
      try {
        await deleteJob(jobToDelete);
        setShowDeleteDialog(false);
      } catch (error) {
        console.error('Error deleting job:', error);
      }
      setJobToDelete(null);
    }
  };

  const cancelDelete = () => {
    setShowDeleteDialog(false);
    setJobToDelete(null);
  };

  const componentRef = useRef(null);
  const handleEdit = (job) => {
    setFormData({
      title: job.title || '',
      location: job.location || '',
      type: job.type || '',
      description: job.description || '',
      requirements: job.requirements || '',
      skills: job.skills || [],
    });
    setEditingId(job._id);
    setIsCreating(true);
    if (componentRef.current) 
      setTimeout(() => {
        componentRef.current.scrollIntoView({behavior: "smooth", block: "start"  });
      }, 0);    
  };

  const handleCancel = () => {
    setIsCreating(false);
    setEditingId(null);
    setViewingApplications(null);
    setFormData({
      title: '',
      location: '',
      type: '',
      description: '',
      requirements: '',
      skills: [],
    });
  };

  const handleToggleStatus = async (id, currentStatus) => {
    try {
      await toggleJobStatus(id, currentStatus);
    } catch (error) {
      console.error('Error toggling status:', error);
    }
  };

  const loadApplications = (jobId, page) => {
    setViewingApplications(jobs.find(job => job._id === jobId));
    setApplicationPage(page);
    fetchApplications(jobId, page);
  };

  const handleViewApplication = (applicantId) => {
    setViewingApplication({ id: applicantId });
  };

  const handleJobsRefresh = () => {
    refreshJobs();
    setJobPage(1);
  };

  const handleApplicationsRefresh = async () => {
    if (!viewingApplications) return;
    try {
      const newCount = await getApplicantsCountByJobId(viewingApplications._id);
      setViewingApplications(prev => ({ ...prev, noOfApplications: newCount }));
      refreshApplications(viewingApplications._id);      
      setApplicationPage(1);
    } catch (error) {
      console.error('Error refreshing applications:', error);
      toast.error('Failed to refresh applications');
    }
  };

  if (viewingApplications) {
    const jobApplications = applications;
    const totalApplicationPages = Math.ceil((applicationCounts[viewingApplications._id] || viewingApplications.noOfApplications || 0) / PAGE_SIZE);

    const renderPagination = () => {
      const totalPages = Math.ceil((applicationCounts[viewingApplications._id] || viewingApplications.noOfApplications || 0) / PAGE_SIZE);
      const maxVisiblePages = 8;
      const siblingCount = 2;
      const pages = [];

      if (totalPages <= maxVisiblePages - 2) {
        for (let i = 1; i <= totalPages; i++) {
          pages.push(
            <button
              key={i}
              onClick={() => loadApplications(viewingApplications._id, i)}
              className={`mx-[0.125rem] h-[2.25rem] min-w-[2.25rem] rounded-full px-[0.5rem] text-[0.875rem] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-background ${
                applicationPage === i ? 'bg-primary-background text-white' : 'text-primary-blue hover:bg-cream'
              }`}
              disabled={applicationPage === i}
            >
              {i}
            </button>
          );
        }
      } else {
        const leftSiblingIndex = Math.max(2, applicationPage - siblingCount);
        const rightSiblingIndex = Math.min(totalPages - 1, applicationPage + siblingCount);

        pages.push(
          <button
            key={1}
            onClick={() => loadApplications(viewingApplications._id, 1)}
            className={`mx-[0.125rem] h-[2.25rem] min-w-[2.25rem] rounded-full px-[0.5rem] text-[0.875rem] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-background ${
              applicationPage === 1 ? 'bg-primary-background text-white' : 'text-primary-blue hover:bg-cream'
            }`}
            disabled={applicationPage === 1}
          >
            1
          </button>
        );

        if (leftSiblingIndex > 2) {
          pages.push(<span key="start-ellipsis" className="mx-[0.125rem] px-[0.25rem] text-[0.875rem] text-muted">...</span>);
        }

        for (let i = leftSiblingIndex; i <= rightSiblingIndex; i++) {
          if (i > 1 && i < totalPages) {
            pages.push(
              <button
                key={i}
                onClick={() => loadApplications(viewingApplications._id, i)}
                className={`mx-[0.125rem] h-[2.25rem] min-w-[2.25rem] rounded-full px-[0.5rem] text-[0.875rem] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-background ${
                  applicationPage === i ? 'bg-primary-background text-white' : 'text-primary-blue hover:bg-cream'
                }`}
                disabled={applicationPage === i}
              >
                {i}
              </button>
            );
          }
        }

        if (rightSiblingIndex < totalPages - 2) {
          pages.push(<span key="end-ellipsis" className="mx-[0.125rem] px-[0.25rem] text-[0.875rem] text-muted">...</span>);
        }

        for (let i = Math.max(totalPages - 1, rightSiblingIndex + 1); i <= totalPages; i++) {
          if (i > leftSiblingIndex) {
            pages.push(
              <button
                key={i}
                onClick={() => loadApplications(viewingApplications._id, i)}
                className={`mx-[0.125rem] h-[2.25rem] min-w-[2.25rem] rounded-full px-[0.5rem] text-[0.875rem] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-background ${
                  applicationPage === i ? 'bg-primary-background text-white' : 'text-primary-blue hover:bg-cream'
                }`}
                disabled={applicationPage === i}
              >
                {i}
              </button>
            );
          }
        }
      }

      return pages;
    };

    return (
      <div className="flex flex-col gap-[1.5rem]">
        <header className="flex flex-col gap-[1rem] sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Button
              onClick={() => {
                setViewingApplications(null);
                setApplications([]);
                setApplicationPage(1);
              }}
              variant="ghost"
              size="sm"
              className="-ml-[0.75rem] mb-[0.5rem]"
            >
              <ArrowLeft />
              Back to Jobs
            </Button>
            <h1 className="font-urbanist text-[1.875rem] font-bold leading-tight text-neutral-foreground sm:text-[2.25rem]">Applications for {viewingApplications.title}</h1>
            <p className="mt-[0.375rem] text-[0.9375rem] text-muted">{viewingApplications.noOfApplications} applications received</p>
            {applicationsSummary[viewingApplications._id] && (
              <ul aria-label="Applications by status" className="mt-[1rem] flex flex-wrap gap-[0.5rem]">
                {applicationPipeline.map((stage) => (
                  <li key={stage.value} className="flex items-center gap-[0.5rem] rounded-full bg-white px-[0.875rem] py-[0.375rem] text-[0.875rem] text-neutral-foreground shadow-custom-mission-vision">
                    <span aria-hidden="true" className={`h-[0.625rem] w-[0.625rem] rounded-[3px] ${stage.swatch}`} />
                    <span className="font-semibold tabular-nums">{applicationsSummary[viewingApplications._id][stage.value]}</span>
                    {stage.label}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </header>
        <Card>
          <CardContent className="p-[0.75rem] sm:p-[1.25rem]">
            {!jobApplications.length && !isLoadingApplications ? (
              <div className="py-[2.5rem] text-center text-[0.9375rem] text-muted">
                No applications received for this job
              </div>
            ) : !jobApplications.length && isLoadingApplications ? (
              <Loader size="inline" label="Loading applications" />
            ) : (
              <Table className="max-md:block" containerClassName="overflow-visible">
                <TableHeader className="max-md:hidden">
                  <TableRow>
                    <TableHead>Candidate Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Applied Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="max-md:block">
                  {jobApplications.map((applicant) => (
                    <TableRow key={applicant._id} className="max-md:grid max-md:grid-cols-[1fr_auto] max-md:gap-x-[0.75rem] max-md:gap-y-[0.5rem] max-md:px-[0.25rem] max-md:py-[1rem]">
                      <TableCell className="max-md:col-span-2 max-md:col-start-1 max-md:row-start-1 max-md:p-0">
                        <p className="font-semibold">{applicant.fullname}</p>
                        <p className="mt-[0.125rem] truncate text-[0.8125rem] text-muted md:hidden">{applicant.email}</p>
                      </TableCell>
                      <TableCell className="text-muted max-md:hidden">{applicant.email}</TableCell>
                      <TableCell className="whitespace-nowrap text-muted max-md:hidden">{new Date(applicant.appliedDate).toLocaleDateString()}</TableCell>
                      <TableCell className="max-md:col-start-1 max-md:row-start-2 max-md:p-0">
                        <div className="w-[9.5rem]">
                          <Select
                            id={`applicant-status-${applicant._id}`}
                            label={`Status for ${applicant.fullname}`}
                            value={applicant.status}
                            onChange={(status) => handleApplicationStatusUpdate(applicant._id, status)}
                            options={applicationStatusOptions}
                            className={`h-[2rem] rounded-full border-transparent px-[0.75rem] text-[0.8125rem] font-semibold ${applicationStatusChip(applicant.status)}`}
                          />
                        </div>
                      </TableCell>
                      <TableCell className="max-md:col-start-2 max-md:row-start-2 max-md:self-center max-md:p-0">
                        <div className="flex justify-end gap-[0.375rem]">
                          <Button
                            size="icon"
                            variant="outline"
                            onClick={() => handleViewApplication(applicant._id)}
                            aria-label={`View application from ${applicant.fullname}`}
                          >
                            <Eye />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
            {totalApplicationPages > 1 && (
              <nav aria-label="Application pages" className="flex w-full flex-wrap items-center justify-center gap-[0.25rem] border-t border-[#F1ECE4] pt-[1rem]">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => loadApplications(viewingApplications._id, applicationPage - 1)}
                  disabled={applicationPage === 1}
                >
                  <ChevronLeft /> Previous
                </Button>
                {renderPagination()}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => loadApplications(viewingApplications._id, applicationPage + 1)}
                  disabled={applicationPage === totalApplicationPages}
                >
                  Next <ChevronRight />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleApplicationsRefresh}
                  className="group"
                >
                  <RefreshCcw className="transition-transform duration-300 group-hover:rotate-180" /> Refresh
                </Button>
              </nav>
            )}
          </CardContent>
        </Card>
        <ApplicationDialog
          open={viewingApplication}
          setOpen={setViewingApplication}
          updateApplicationStatus={handleApplicationStatusUpdate}
        />
      </div>
    );
  }

  const totalJobPages = Math.ceil(jobCount / PAGE_SIZE);

  const renderJobPagination = () => {
    const totalJobPages = Math.ceil(jobCount / PAGE_SIZE);
    const maxVisiblePages = 8;
    const siblingCount = 2;
    const pages = [];

    if (totalJobPages <= maxVisiblePages - 2) {
      for (let i = 1; i <= totalJobPages; i++) {
        pages.push(
          <button
            key={i}
            onClick={() => setJobPage(i)}
            className={`mx-[0.125rem] h-[2.25rem] min-w-[2.25rem] rounded-full px-[0.5rem] text-[0.875rem] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-background ${
              jobPage === i ? 'bg-primary-background text-white' : 'text-primary-blue hover:bg-cream'
            }`}
            disabled={jobPage === i}
          >
            {i}
          </button>
        );
      }
    } else {
      const leftSiblingIndex = Math.max(2, jobPage - siblingCount);
      const rightSiblingIndex = Math.min(totalJobPages - 1, jobPage + siblingCount);

      pages.push(
        <button
          key={1}
          onClick={() => setJobPage(1)}
          className={`mx-[0.125rem] h-[2.25rem] min-w-[2.25rem] rounded-full px-[0.5rem] text-[0.875rem] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-background ${
            jobPage === 1 ? 'bg-primary-background text-white' : 'text-primary-blue hover:bg-cream'
          }`}
          disabled={jobPage === 1}
        >
          1
        </button>
      );

      if (leftSiblingIndex > 2) {
        pages.push(<span key="start-ellipsis" className="mx-[0.125rem] px-[0.25rem] text-[0.875rem] text-muted">...</span>);
      }

      for (let i = leftSiblingIndex; i <= rightSiblingIndex; i++) {
        if (i > 1 && i < totalJobPages) {
          pages.push(
            <button
              key={i}
              onClick={() => setJobPage(i)}
              className={`mx-[0.125rem] h-[2.25rem] min-w-[2.25rem] rounded-full px-[0.5rem] text-[0.875rem] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-background ${
                jobPage === i ? 'bg-primary-background text-white' : 'text-primary-blue hover:bg-cream'
              }`}
              disabled={jobPage === i}
            >
              {i}
            </button>
          );
        }
      }

      if (rightSiblingIndex < totalJobPages - 2) {
        pages.push(<span key="end-ellipsis" className="mx-[0.125rem] px-[0.25rem] text-[0.875rem] text-muted">...</span>);
      }

      for (let i = Math.max(totalJobPages - 1, rightSiblingIndex + 1); i <= totalJobPages; i++) {
        if (i > leftSiblingIndex) {
          pages.push(
            <button
              key={i}
              onClick={() => setJobPage(i)}
              className={`mx-[0.125rem] h-[2.25rem] min-w-[2.25rem] rounded-full px-[0.5rem] text-[0.875rem] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-background ${
                jobPage === i ? 'bg-primary-background text-white' : 'text-primary-blue hover:bg-cream'
              }`}
              disabled={jobPage === i}
            >
              {i}
            </button>
          );
        }
      }
    }

    return pages;
  };

  return (
    <div ref={componentRef} className="flex flex-col gap-[1.5rem]">
      {showDeleteDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#001b2c]/60 px-[1rem]">
          <div role="alertdialog" aria-modal="true" aria-labelledby="delete-job-title" className="w-full max-w-[26rem] rounded-[24px] bg-white p-[1.75rem] shadow-[0_24px_60px_rgba(0,27,44,0.25)]">
            <h3 id="delete-job-title" className="font-urbanist text-[1.375rem] font-bold text-neutral-foreground">
              Delete this job posting?
            </h3>
            <p className="mt-[0.5rem] text-[0.9375rem] text-muted">
              It is removed from the Careers page. This cannot be undone.
            </p>
            <div className="mt-[1.5rem] flex justify-end gap-[0.5rem]">
              <Button
                variant="outline"
                onClick={cancelDelete}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={confirmDelete}
              >
                Delete Job
              </Button>
            </div>
          </div>
        </div>
      )}

      <header className="flex flex-col gap-[1rem] sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-urbanist text-[1.875rem] font-bold leading-tight text-neutral-foreground sm:text-[2.25rem]">Jobs &amp; Applications</h1>
          <p className="mt-[0.375rem] max-w-[36rem] text-[0.9375rem] text-muted">
            Active jobs appear on the Careers page of the donor site. Open a job's applications to review who applied.
          </p>
        </div>
        <div className="flex flex-wrap gap-[0.5rem]">
          <Button onClick={handleJobsRefresh} variant="outline" className="group">
            <RefreshCcw className="transition-transform duration-300 group-hover:rotate-180" /> Refresh
          </Button>
          <Button onClick={() => setIsCreating(true)} variant="secondary">
            <Plus />
            New Job
          </Button>
        </div>
      </header>

      <Card>
        <CardContent className="p-[0.75rem] sm:p-[1.25rem]">
          {isCreating && (
            <div className="mb-[1.5rem] rounded-[20px] bg-cream p-[1.25rem] sm:p-[1.5rem]">
              <h3 className="mb-[1.25rem] font-urbanist text-[1.25rem] font-bold text-neutral-foreground">
                {editingId ? 'Edit Job' : 'Create New Job'}
              </h3>
              <div className="grid grid-cols-1 gap-[1rem] md:grid-cols-3">
                <div>
                  <Label htmlFor="jobTitle">Job Title</Label>
                  <Input
                    id="jobTitle"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Job title"
                  />
                </div>
                <div>
                  <Label htmlFor="location">Location</Label>
                  <Input
                    id="location"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="Job location"
                  />
                </div>
                <div>
                  <Label htmlFor="type">Job Type</Label>
                  <Input
                    id="type"
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    placeholder="Full-time, Part-time, etc."
                  />
                </div>
              </div>
              <div className="mt-[1rem]">
                <Label htmlFor="skills">Required Skills</Label>
                <div className="mb-[0.75rem] flex gap-[0.5rem]">
                  <Input
                    id="skills"
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    placeholder="Add a skill"
                    onKeyPress={(e) => e.key === 'Enter' && addSkill()}
                  />
                  <Button type="button" onClick={addSkill} variant="outline" className="h-[2.75rem]">
                    Add
                  </Button>
                </div>
                <div className="flex flex-wrap gap-[0.5rem]">
                  {formData.skills.map((skill, index) => (
                    <span
                      key={index}
                      className="flex items-center gap-[0.375rem] rounded-full bg-white py-[0.25rem] pl-[0.75rem] pr-[0.375rem] text-[0.8125rem] font-medium text-secondary-deep"
                    >
                      {skill}
                      <button
                        type="button"
                        onClick={() => removeSkill(skill)}
                        aria-label={`Remove skill ${skill}`}
                        className="rounded-full p-[0.125rem] hover:bg-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-background"
                      >
                        <X className="h-[0.875rem] w-[0.875rem]" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
              <div className="mt-[1rem]">
                <Label htmlFor="description">Job Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Job description"
                  rows={4}
                />
              </div>
              <div className="mt-[1rem]">
                <Label htmlFor="requirements">Requirements</Label>
                <Textarea
                  id="requirements"
                  value={formData.requirements}
                  onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
                  placeholder="Job requirements"
                  rows={4}
                />
              </div>
              <div className="mt-[1.25rem] flex flex-wrap gap-[0.5rem]">
                <Button onClick={handleSave} variant="secondary">
                  <Save />
                  Save Job
                </Button>
                <Button onClick={handleCancel} variant="outline">
                  <X />
                  Cancel
                </Button>
              </div>
            </div>
          )}
          {!jobs.length && !isLoadingJobs ? (
            <div className="py-[2.5rem] text-center text-[0.9375rem] text-muted">No jobs available</div>
          ) : !jobs.length && isLoadingJobs ? (
            <div className="divide-y divide-[#F1ECE4]">
              <p role="status" className="sr-only">Loading jobs</p>
              {[0, 1, 2, 3].map((row) => (
                <div key={row} aria-hidden="true" className="flex animate-appear items-center gap-[1.5rem] px-[0.875rem] py-[1.25rem]">
                  <div className="h-[0.875rem] w-[11rem] animate-pulse rounded-full bg-[#EEE9E2]" />
                  <div className="hidden h-[0.75rem] w-[6rem] animate-pulse rounded-full bg-[#EEE9E2] md:block" />
                  <div className="hidden h-[0.75rem] w-[4.5rem] animate-pulse rounded-full bg-[#EEE9E2] md:block" />
                  <div className="hidden h-[1.375rem] w-[6rem] animate-pulse rounded-full bg-[#EEE9E2] lg:block" />
                  <div className="h-[2rem] w-[6rem] animate-pulse rounded-full bg-[#EEE9E2]" />
                  <div className="ml-auto flex gap-[0.375rem]">
                    <div className="h-[2.25rem] w-[2.25rem] animate-pulse rounded-full bg-[#EEE9E2]" />
                    <div className="h-[2.25rem] w-[2.25rem] animate-pulse rounded-full bg-[#EEE9E2]" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <Table className="max-md:block">
              <TableHeader className="max-md:hidden">
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Skills</TableHead>
                  <TableHead>Applications</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="max-md:block">
                {jobs.map((job) => (
                  <TableRow key={job._id} className="max-md:grid max-md:grid-cols-[auto_1fr_auto] max-md:gap-x-[0.5rem] max-md:gap-y-[0.625rem] max-md:px-[0.25rem] max-md:py-[1rem]">
                    <TableCell className="max-md:col-span-3 max-md:col-start-1 max-md:row-start-1 max-md:p-0">
                      <p className="font-semibold">{job.title}</p>
                      <p className="mt-[0.125rem] text-[0.8125rem] text-muted md:hidden">{job.location}, {job.type}</p>
                    </TableCell>
                    <TableCell className="max-md:hidden">
                      <span className="inline-flex items-center gap-[0.375rem] text-muted">
                        <MapPin className="h-[0.875rem] w-[0.875rem]" aria-hidden="true" />
                        {job.location}
                      </span>
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-muted max-md:hidden">{job.type}</TableCell>
                    <TableCell className="max-md:hidden">
                      <div className="flex flex-wrap items-center gap-[0.25rem]">
                        {job.skills?.slice(0, 1).map((skill, index) => (
                          <span
                            key={index}
                            className="rounded-full bg-[#E7EEF3] px-[0.625rem] py-[0.1875rem] text-[0.75rem] font-medium text-primary-blue"
                          >
                            {skill}
                          </span>
                        ))}
                        {job.skills?.length > 1 && (
                          <span className="text-[0.75rem] font-medium text-muted">+{job.skills.length - 1}</span>
                        )}
                        {!job?.skills?.length && (
                          <span className="rounded-full bg-neutral-background px-[0.625rem] py-[0.1875rem] text-[0.75rem] text-muted">
                            No Skills
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="max-md:col-start-2 max-md:row-start-2 max-md:p-0">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => loadApplications(job._id, 1)}
                        aria-label={`${job.noOfApplications || 0} applications for ${job.title}`}
                        className="h-[2rem] px-[0.75rem]"
                      >
                        <Users />
                        {job.noOfApplications || 0}
                      </Button>
                      {applicationsSummary[job._id]?.total > 0 && (
                        <svg
                          role="img"
                          aria-label={`${applicationsSummary[job._id].shortlisted} shortlisted, ${applicationsSummary[job._id].pending} pending, ${applicationsSummary[job._id].rejected} rejected`}
                          viewBox="0 0 100 6"
                          preserveAspectRatio="none"
                          className="mt-[0.5rem] hidden h-[0.375rem] w-[4.5rem] overflow-hidden rounded-full md:block"
                        >
                          <title>{`${applicationsSummary[job._id].shortlisted} shortlisted, ${applicationsSummary[job._id].pending} pending, ${applicationsSummary[job._id].rejected} rejected`}</title>
                          {applicationPipeline
                            .filter((stage) => applicationsSummary[job._id][stage.value] > 0)
                            .map((stage, index, shown) => {
                              const summary = applicationsSummary[job._id];
                              const offset = shown.slice(0, index).reduce((sum, entry) => sum + summary[entry.value], 0);
                              const gap = index < shown.length - 1 ? 2 : 0;
                              return (
                                <rect
                                  key={stage.value}
                                  x={(offset / summary.total) * 100}
                                  y="0"
                                  height="6"
                                  width={Math.max((summary[stage.value] / summary.total) * 100 - gap, 0)}
                                  className={stage.fill}
                                />
                              );
                            })}
                        </svg>
                      )}
                    </TableCell>
                    <TableCell className="max-md:col-start-1 max-md:row-start-2 max-md:p-0">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleToggleStatus(job._id, job.status)}
                        disabled={togglingJobIds.includes(job._id)}
                        aria-busy={togglingJobIds.includes(job._id)}
                        className={`h-[2rem] border-0 px-[0.75rem] disabled:opacity-70 ${
                          job.status === 'active'
                            ? 'bg-[#E7F5EC] text-[#1F6B43] hover:bg-[#D3EDDD]'
                            : 'bg-[#EFEDEA] text-[#5f5f5f] hover:bg-[#E4E1DC]'
                        }`}
                      >
                        {togglingJobIds.includes(job._id)
                          ? <LoaderCircle className="animate-spin motion-reduce:animate-none" />
                          : job.status === 'active' ? <ToggleRight /> : <ToggleLeft />}
                        {job.status === 'active' ? 'Active' : 'Inactive'}
                        {togglingJobIds.includes(job._id) && <span className="sr-only">, updating</span>}
                      </Button>
                    </TableCell>
                    <TableCell className="max-md:col-start-3 max-md:row-start-2 max-md:self-center max-md:p-0">
                      <div className="flex justify-end gap-[0.375rem]">
                        <Button size="icon" variant="outline" onClick={() => handleEdit(job)} aria-label={`Edit ${job.title}`}>
                          <Pencil />
                        </Button>
                        <Button
                          size="icon"
                          variant="danger"
                          onClick={() => handleDelete(job._id)}
                          aria-label={`Delete ${job.title}`}
                        >
                          <Trash2 />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          {jobs.some((job) => applicationsSummary[job._id]?.total > 0) && (
            <p className="flex flex-wrap items-center gap-x-[1rem] gap-y-[0.25rem] px-[0.875rem] pb-[0.25rem] pt-[1rem] text-[0.8125rem] text-muted max-md:hidden">
              <span>Bars under each count show applications by status:</span>
              {applicationPipeline.map((stage) => (
                <span key={stage.value} className="flex items-center gap-[0.375rem]">
                  <span aria-hidden="true" className={`h-[0.625rem] w-[0.625rem] rounded-[3px] ${stage.swatch}`} />
                  {stage.label}
                </span>
              ))}
            </p>
          )}
          {totalJobPages > 1 && (
            <nav aria-label="Job pages" className="flex w-full flex-wrap items-center justify-center gap-[0.25rem] border-t border-[#F1ECE4] pt-[1rem]">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setJobPage(jobPage - 1)}
                disabled={jobPage === 1}
              >
                <ChevronLeft /> Previous
              </Button>
              {renderJobPagination()}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setJobPage(jobPage + 1)}
                disabled={jobPage === totalJobPages}
              >
                Next <ChevronRight />
              </Button>
            </nav>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default JobManagement;