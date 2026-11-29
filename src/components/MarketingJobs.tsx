import React, { useState } from 'react';
import { Briefcase, CheckCircle2, Megaphone, Play, Pause, Sparkles, X } from 'lucide-react';
import { useSmitra } from '../context/SmitraContext';
import { CampaignType, JobDepartment, JobOpening } from '../types/smitra';

const DEPARTMENTS: ('All' | JobDepartment)[] = [
  'All',
  'Executive Marketing',
  'Team Leader',
  'Digital Marketer',
  'Tech & Operations',
];

export const MarketingJobs: React.FC = () => {
  const {
    campaigns,
    launchCampaign,
    toggleCampaignStatus,
    jobs,
    applications,
    submitJobApplication,
  } = useSmitra();

  const [sectionTab, setSectionTab] = useState<'marketing' | 'jobs'>('marketing');
  const [deptFilter, setDeptFilter] = useState<'All' | JobDepartment>('All');

  // Campaign Builder Form
  const [campaignForm, setCampaignForm] = useState({
    name: '',
    type: 'Video Ads Marketing' as CampaignType,
    targetAudience: 'NRI Investors & Tech Professionals (28–48)',
    monthlyBudgetInr: '50000',
    channelMix: 'YouTube Shorts · Instagram Reels · Meta Lead Forms',
    goal: '35 Qualified Site Visits / month',
  });

  // Job Application Modal
  const [selectedJob, setSelectedJob] = useState<JobOpening | null>(null);
  const [appForm, setAppForm] = useState({
    applicantName: '',
    phone: '',
    email: '',
    experienceYears: '2–4 Years',
    note: '',
  });

  const handleLaunchCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!campaignForm.name.trim()) return;
    launchCampaign({
      name: campaignForm.name,
      type: campaignForm.type,
      targetAudience: campaignForm.targetAudience,
      monthlyBudgetInr: Number(campaignForm.monthlyBudgetInr) || 35000,
      channelMix: campaignForm.channelMix,
      goal: campaignForm.goal,
    });
    setCampaignForm({ ...campaignForm, name: '' });
  };

  const handleApplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJob || !appForm.applicantName.trim() || !appForm.email.trim()) return;
    submitJobApplication({
      jobId: selectedJob.id,
      jobTitle: selectedJob.title,
      applicantName: appForm.applicantName,
      phone: appForm.phone,
      email: appForm.email,
      experienceYears: appForm.experienceYears,
      note: appForm.note,
    });
    setSelectedJob(null);
    setAppForm({ applicantName: '', phone: '', email: '', experienceYears: '2–4 Years', note: '' });
  };

  const filteredJobs = jobs.filter(
    (j) => deptFilter === 'All' || j.department === deptFilter
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            AI &amp; Digital Marketing Studio + Jobs Portal
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Launch property &amp; merchant growth campaigns or apply for open SMitra roles
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 self-start">
          <button
            type="button"
            onClick={() => setSectionTab('marketing')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
              sectionTab === 'marketing'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Megaphone className="w-3.5 h-3.5" />
            AI &amp; Media Campaigns ({campaigns.length})
          </button>
          <button
            type="button"
            onClick={() => setSectionTab('jobs')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
              sectionTab === 'jobs'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            Jobs &amp; Careers ({jobs.length})
          </button>
        </div>
      </div>

      {/* MARKETING & AI CAMPAIGN STUDIO */}
      {sectionTab === 'marketing' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleLaunchCampaign}
            className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
          >
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Request / Launch Growth Campaign
              </h3>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Campaign Name
              </label>
              <input
                type="text"
                required
                value={campaignForm.name}
                onChange={(e) => setCampaignForm({ ...campaignForm, name: e.target.value })}
                placeholder="e.g. Shadnagar Open Plots Reel Funnel"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Service Vertical
              </label>
              <select
                value={campaignForm.type}
                onChange={(e) =>
                  setCampaignForm({ ...campaignForm, type: e.target.value as CampaignType })
                }
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
              >
                <option value="Video Ads Marketing">Video Ads Marketing</option>
                <option value="Social Media Marketing">Social Media Marketing</option>
                <option value="AI Business Automation">AI Business Automation</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Target Audience
              </label>
              <input
                type="text"
                required
                value={campaignForm.targetAudience}
                onChange={(e) =>
                  setCampaignForm({ ...campaignForm, targetAudience: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Monthly Budget (INR)
                </label>
                <input
                  type="number"
                  min="10000"
                  step="5000"
                  required
                  value={campaignForm.monthlyBudgetInr}
                  onChange={(e) =>
                    setCampaignForm({ ...campaignForm, monthlyBudgetInr: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Target Outcome
                </label>
                <input
                  type="text"
                  required
                  value={campaignForm.goal}
                  onChange={(e) => setCampaignForm({ ...campaignForm, goal: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Channel &amp; Workflow Stack
              </label>
              <input
                type="text"
                required
                value={campaignForm.channelMix}
                onChange={(e) => setCampaignForm({ ...campaignForm, channelMix: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors"
            >
              Launch Campaign
            </button>
          </form>

          {/* Active Campaigns List */}
          <div className="lg:col-span-7 space-y-4">
            {campaigns.map((cmp) => (
              <div
                key={cmp.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {cmp.type} · Started {cmp.createdAt} ·{' '}
                    <span
                      className={
                        cmp.status === 'Active'
                          ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                          : 'text-amber-600 dark:text-amber-400 font-semibold'
                      }
                    >
                      {cmp.status}
                    </span>
                  </p>
                  <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    {cmp.name}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    {cmp.channelMix} · Audience: {cmp.targetAudience}
                  </p>
                  <p className="text-xs font-mono text-slate-700 dark:text-slate-300 tabular-nums">
                    Budget: ₹{cmp.monthlyBudgetInr.toLocaleString('en-IN')}/mo · Est. Reach:{' '}
                    {cmp.estimatedReach} · Goal: {cmp.goal}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => toggleCampaignStatus(cmp.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 shrink-0 self-start sm:self-center"
                >
                  {cmp.status === 'Active' ? (
                    <>
                      <Pause className="w-3.5 h-3.5" />
                      Pause
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      Activate
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* JOBS & CAREERS PORTAL */}
      {sectionTab === 'jobs' && (
        <div className="space-y-5">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {DEPARTMENTS.map((dept) => (
              <button
                key={dept}
                type="button"
                onClick={() => setDeptFilter(dept)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold border whitespace-nowrap shrink-0 ${
                  deptFilter === dept
                    ? 'bg-slate-900 dark:bg-indigo-600 text-white border-transparent'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                }`}
              >
                {dept}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredJobs.map((job) => {
              const applied = applications.some((a) => a.jobId === job.id);
              return (
                <article
                  key={job.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between gap-5"
                >
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-1.5">
                      {job.department} · {job.location} · {job.workMode}
                    </p>
                    <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white mb-2">
                      {job.title}
                    </h3>
                    <p className="text-xs font-mono font-semibold text-indigo-600 dark:text-indigo-400 mb-3">
                      {job.compensation} · Exp: {job.experience}
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                      {job.summary}
                    </p>
                    <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400 list-disc pl-4">
                      {job.responsibilities.map((r) => (
                        <li key={r}>{r}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <span className="text-xs font-mono text-slate-400">{job.id}</span>
                    {applied ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="w-4 h-4" />
                        Application Submitted
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setSelectedJob(job)}
                        className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
                      >
                        Quick Apply
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* Quick Job Application Modal */}
      {selectedJob && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Apply for Role
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">{selectedJob.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedJob(null)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleApplySubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-medium mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={appForm.applicantName}
                  onChange={(e) => setAppForm({ ...appForm, applicantName: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Phone</label>
                  <input
                    type="tel"
                    required
                    value={appForm.phone}
                    onChange={(e) => setAppForm({ ...appForm, phone: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Experience</label>
                  <select
                    value={appForm.experienceYears}
                    onChange={(e) => setAppForm({ ...appForm, experienceYears: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
                  >
                    <option>0–1 Years</option>
                    <option>2–4 Years</option>
                    <option>5+ Years</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={appForm.email}
                  onChange={(e) => setAppForm({ ...appForm, email: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  Portfolio / Career Highlights
                </label>
                <textarea
                  rows={3}
                  value={appForm.note}
                  onChange={(e) => setAppForm({ ...appForm, note: e.target.value })}
                  placeholder="Briefly share relevant real estate, FinTech, or marketing experience..."
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
              >
                Submit Application
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
