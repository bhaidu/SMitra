import React, { useMemo, useState } from 'react';
import { Building2, Plus, Search, Users, X } from 'lucide-react';
import { useSmitra } from '../context/SmitraContext';
import {
  CommissionTier,
  LeadStage,
  PropertyCategory,
  PropertyListing,
} from '../types/smitra';

const PROPERTY_CATEGORIES: ('All' | PropertyCategory)[] = [
  'All',
  'Open Plots',
  'Apartments',
  'Villas',
  'Farm Lands',
  'Agricultural Lands',
  'Gated Community Ventures',
];

const PIPELINE_STAGES: LeadStage[] = ['New Lead', 'Site Visit', 'Negotiation', 'Closed'];

const TIER_RATE: Record<CommissionTier, number> = {
  'Associate (1.5%)': 0.015,
  'Senior Executive (2.5%)': 0.025,
  'Team Director (3.5%)': 0.035,
};

export const PropertyCRM: React.FC = () => {
  const { properties, leads, addPropertyListing, addCrmLead, updateLeadStage } = useSmitra();
  const [viewMode, setViewMode] = useState<'marketplace' | 'crm'>('marketplace');
  const [categoryFilter, setCategoryFilter] = useState<'All' | PropertyCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Inquiry Modal State
  const [inquiryProperty, setInquiryProperty] = useState<PropertyListing | null>(null);
  const [inquiryForm, setInquiryForm] = useState({
    clientName: '',
    phone: '',
    interestType: 'Buyer' as 'Buyer' | 'Seller',
    assignedTo: 'Ananya Deshmukh',
  });

  // Seller New Listing Modal
  const [showAddListing, setShowAddListing] = useState(false);
  const [newListing, setNewListing] = useState({
    title: '',
    category: 'Open Plots' as PropertyCategory,
    location: '',
    city: 'Hyderabad',
    priceInr: '4500000',
    area: '200 sq.yds',
    reraId: 'RERA-PENDING-2026',
  });

  // Add CRM Lead Inline Form
  const [showAddLead, setShowAddLead] = useState(false);
  const [leadForm, setLeadForm] = useState({
    clientName: '',
    phone: '',
    interestType: 'Buyer' as 'Buyer' | 'Seller',
    propertyTitle: properties[0]?.title ?? 'Veridian Crest Gated Villas',
    dealValueInr: '6500000',
    assignedTo: 'Karthikeya Varma',
    teamRole: 'Executive' as 'Executive' | 'Team Leader' | 'Channel Partner',
    commissionTier: 'Senior Executive (2.5%)' as CommissionTier,
  });

  const filteredProperties = useMemo(() => {
    return properties.filter((p) => {
      if (categoryFilter !== 'All' && p.category !== categoryFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          p.title.toLowerCase().includes(q) ||
          p.city.toLowerCase().includes(q) ||
          p.location.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [properties, categoryFilter, searchQuery]);

  const totalPipelineValue = leads.reduce((sum, l) => sum + l.dealValueInr, 0);
  const projectedCommission = leads.reduce(
    (sum, l) => sum + Math.round(l.dealValueInr * TIER_RATE[l.commissionTier]),
    0
  );

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inquiryProperty || !inquiryForm.clientName.trim()) return;
    addCrmLead({
      clientName: inquiryForm.clientName,
      phone: inquiryForm.phone || '+91 98490 00000',
      interestType: inquiryForm.interestType,
      propertyTitle: inquiryProperty.title,
      dealValueInr: inquiryProperty.priceInr,
      stage: 'New Lead',
      assignedTo: inquiryForm.assignedTo,
      teamRole: 'Executive',
      commissionTier: 'Associate (1.5%)',
    });
    setInquiryProperty(null);
    setInquiryForm({ clientName: '', phone: '', interestType: 'Buyer', assignedTo: 'Ananya Deshmukh' });
  };

  const handleCreateListing = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(newListing.priceInr) || 4500000;
    const priceDisplay =
      numericPrice >= 10000000
        ? `₹${(numericPrice / 10000000).toFixed(2)} Cr`
        : `₹${(numericPrice / 100000).toFixed(2)} L`;
    addPropertyListing({
      title: newListing.title,
      category: newListing.category,
      location: newListing.location,
      city: newListing.city,
      priceInr: numericPrice,
      priceDisplay,
      area: newListing.area,
      reraId: newListing.reraId,
      highlights: ['Clear Title', 'SMitra Verified', 'Site Visit Ready'],
      listingType: 'Buy',
    });
    setShowAddListing(false);
    setNewListing({
      title: '',
      category: 'Open Plots',
      location: '',
      city: 'Hyderabad',
      priceInr: '4500000',
      area: '200 sq.yds',
      reraId: 'RERA-PENDING-2026',
    });
  };

  const handleCreateLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadForm.clientName.trim()) return;
    addCrmLead({
      clientName: leadForm.clientName,
      phone: leadForm.phone || '+91 98490 00000',
      interestType: leadForm.interestType,
      propertyTitle: leadForm.propertyTitle,
      dealValueInr: Number(leadForm.dealValueInr) || 5000000,
      stage: 'New Lead',
      assignedTo: leadForm.assignedTo,
      teamRole: leadForm.teamRole,
      commissionTier: leadForm.commissionTier,
    });
    setShowAddLead(false);
    setLeadForm({ ...leadForm, clientName: '', phone: '' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Real Estate Marketplace &amp; Team Marketing CRM
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Browse plots, villas, apartments &amp; farmlands or manage buyer/seller pipelines
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 self-start">
          <button
            type="button"
            onClick={() => setViewMode('marketplace')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
              viewMode === 'marketplace'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            Property Catalog ({properties.length})
          </button>
          <button
            type="button"
            onClick={() => setViewMode('crm')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
              viewMode === 'crm'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            Executive &amp; Team CRM ({leads.length})
          </button>
        </div>
      </div>

      {/* MARKETPLACE TAB */}
      {viewMode === 'marketplace' && (
        <div className="space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {PROPERTY_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 border transition-colors ${
                    categoryFilter === cat
                      ? 'bg-slate-900 dark:bg-indigo-600 text-white border-transparent'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="City or venture..."
                  className="pl-8 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs w-44"
                />
              </div>
              <button
                type="button"
                onClick={() => setShowAddListing(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                List Property
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredProperties.map((prop) => (
              <article
                key={prop.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[4/3] bg-slate-100 dark:bg-slate-800 relative overflow-hidden">
                    {prop.imageUrl ? (
                      <img
                        src={prop.imageUrl}
                        alt={prop.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900 text-slate-300 p-6 text-center">
                        <Building2 className="w-10 h-10 text-amber-400 mb-2" />
                        <p className="text-xs font-semibold">{prop.category}</p>
                        <p className="text-[11px] text-slate-400">{prop.location}</p>
                      </div>
                    )}
                  </div>

                  <div className="p-5">
                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
                      {prop.category} · {prop.city}
                    </p>
                    <h3 className="font-display text-base font-bold text-slate-900 dark:text-white mb-1.5">
                      {prop.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mb-3">
                      {prop.location} · {prop.area}
                    </p>
                    <p className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400">
                      {prop.reraId} · {prop.highlights.join(' · ')}
                    </p>
                  </div>
                </div>

                <div className="px-5 py-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                  <span className="font-mono text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                    {prop.priceDisplay}
                  </span>
                  <button
                    type="button"
                    onClick={() => setInquiryProperty(prop)}
                    className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold whitespace-nowrap"
                  >
                    Buy / Sell Inquiry
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* CRM TAB */}
      {viewMode === 'crm' && (
        <div className="space-y-6">
          {/* CRM KPI Summary Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <p className="text-xs text-slate-500 dark:text-slate-400">Active Deal Pipeline</p>
              <p className="font-mono text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                ₹{(totalPipelineValue / 10000000).toFixed(2)} Cr
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Projected Team Commission
              </p>
              <p className="font-mono text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1 tabular-nums">
                ₹{projectedCommission.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Total Leads Tracked</p>
                <p className="font-mono text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                  {leads.length}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddLead((v) => !v)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Lead
              </button>
            </div>
          </div>

          {/* Add Lead Form */}
          {showAddLead && (
            <form
              onSubmit={handleCreateLead}
              className="rounded-xl border border-indigo-200 dark:border-indigo-900 bg-white dark:bg-slate-900 p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
            >
              <div>
                <label className="block text-xs font-medium mb-1">Client Name</label>
                <input
                  type="text"
                  required
                  value={leadForm.clientName}
                  onChange={(e) => setLeadForm({ ...leadForm, clientName: e.target.value })}
                  placeholder="Full Name"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Phone</label>
                <input
                  type="tel"
                  required
                  value={leadForm.phone}
                  onChange={(e) => setLeadForm({ ...leadForm, phone: e.target.value })}
                  placeholder="+91 98490 00000"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Property / Venture</label>
                <select
                  value={leadForm.propertyTitle}
                  onChange={(e) => setLeadForm({ ...leadForm, propertyTitle: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                >
                  {properties.map((p) => (
                    <option key={p.id} value={p.title}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Deal Value (INR)</label>
                <input
                  type="number"
                  min="500000"
                  value={leadForm.dealValueInr}
                  onChange={(e) => setLeadForm({ ...leadForm, dealValueInr: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Assign Executive / Leader</label>
                <input
                  type="text"
                  required
                  value={leadForm.assignedTo}
                  onChange={(e) => setLeadForm({ ...leadForm, assignedTo: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Interest Type</label>
                <select
                  value={leadForm.interestType}
                  onChange={(e) =>
                    setLeadForm({ ...leadForm, interestType: e.target.value as 'Buyer' | 'Seller' })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                >
                  <option value="Buyer">Buyer</option>
                  <option value="Seller">Seller</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Commission Tier</label>
                <select
                  value={leadForm.commissionTier}
                  onChange={(e) =>
                    setLeadForm({ ...leadForm, commissionTier: e.target.value as CommissionTier })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                >
                  <option>Associate (1.5%)</option>
                  <option>Senior Executive (2.5%)</option>
                  <option>Team Director (3.5%)</option>
                </select>
              </div>
              <div className="flex items-end gap-2">
                <button
                  type="submit"
                  className="flex-1 py-2 px-4 rounded-lg bg-indigo-600 text-white text-xs font-semibold"
                >
                  Save Lead
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddLead(false)}
                  className="py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Kanban Pipeline */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {PIPELINE_STAGES.map((stage) => {
              const stageLeads = leads.filter((l) => l.stage === stage);
              return (
                <div
                  key={stage}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/50 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
                    <h3 className="text-xs font-bold text-slate-900 dark:text-white">{stage}</h3>
                    <span className="font-mono text-xs text-slate-500">{stageLeads.length}</span>
                  </div>

                  {stageLeads.length === 0 ? (
                    <p className="text-xs text-slate-400 py-6 text-center">No leads in {stage}</p>
                  ) : (
                    stageLeads.map((lead) => {
                      const commAmt = Math.round(lead.dealValueInr * TIER_RATE[lead.commissionTier]);
                      return (
                        <div
                          key={lead.id}
                          className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-sm font-bold text-slate-900 dark:text-white">
                                {lead.clientName}
                              </p>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                {lead.interestType} · {lead.phone}
                              </p>
                            </div>
                          </div>
                          <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                            {lead.propertyTitle}
                          </p>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 space-y-0.5">
                            <p>
                              Owner: <strong className="text-slate-700 dark:text-slate-200">{lead.assignedTo}</strong> ({lead.teamRole})
                            </p>
                            <p className="font-mono tabular-nums">
                              Deal: ₹{(lead.dealValueInr / 100000).toFixed(1)}L · Payout: ₹
                              {commAmt.toLocaleString('en-IN')}
                            </p>
                          </div>
                          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                            <label className="sr-only" htmlFor={`stage-${lead.id}`}>
                              Stage for {lead.clientName}
                            </label>
                            <select
                              id={`stage-${lead.id}`}
                              value={lead.stage}
                              onChange={(e) =>
                                updateLeadStage(lead.id, e.target.value as LeadStage)
                              }
                              className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-medium"
                            >
                              {PIPELINE_STAGES.map((st) => (
                                <option key={st} value={st}>
                                  Move to: {st}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Buy/Sell Inquiry Modal */}
      {inquiryProperty && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Buy / Sell Inquiry
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {inquiryProperty.title} ({inquiryProperty.priceDisplay})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInquiryProperty(null)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleInquirySubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium mb-1">Client Full Name</label>
                <input
                  type="text"
                  required
                  value={inquiryForm.clientName}
                  onChange={(e) => setInquiryForm({ ...inquiryForm, clientName: e.target.value })}
                  placeholder="Enter client name"
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Phone Number</label>
                <input
                  type="tel"
                  required
                  value={inquiryForm.phone}
                  onChange={(e) => setInquiryForm({ ...inquiryForm, phone: e.target.value })}
                  placeholder="+91 98490 00000"
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Intent</label>
                  <select
                    value={inquiryForm.interestType}
                    onChange={(e) =>
                      setInquiryForm({
                        ...inquiryForm,
                        interestType: e.target.value as 'Buyer' | 'Seller',
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
                  >
                    <option value="Buyer">Buyer / Site Visit</option>
                    <option value="Seller">Seller / Resale</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Assign To</label>
                  <select
                    value={inquiryForm.assignedTo}
                    onChange={(e) => setInquiryForm({ ...inquiryForm, assignedTo: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
                  >
                    <option>Ananya Deshmukh</option>
                    <option>Karthikeya Varma</option>
                    <option>Priya Nair</option>
                  </select>
                </div>
              </div>
              <p className="text-[11px] text-slate-500">
                Submitting creates a live lead inside the Executive &amp; Team Marketing CRM.
              </p>
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
              >
                Register Inquiry in CRM
              </button>
            </form>
          </div>
        </div>
      )}

      {/* List Property Modal */}
      {showAddListing && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between">
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Add Property or Venture Listing
              </h3>
              <button
                type="button"
                onClick={() => setShowAddListing(false)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateListing} className="space-y-3">
              <div>
                <label className="block text-xs font-medium mb-1">Project / Property Title</label>
                <input
                  type="text"
                  required
                  value={newListing.title}
                  onChange={(e) => setNewListing({ ...newListing, title: e.target.value })}
                  placeholder="e.g. Greenfields Highway Plots"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Category</label>
                  <select
                    value={newListing.category}
                    onChange={(e) =>
                      setNewListing({ ...newListing, category: e.target.value as PropertyCategory })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                  >
                    {PROPERTY_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">City</label>
                  <input
                    type="text"
                    required
                    value={newListing.city}
                    onChange={(e) => setNewListing({ ...newListing, city: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Micro-Location</label>
                  <input
                    type="text"
                    required
                    value={newListing.location}
                    onChange={(e) => setNewListing({ ...newListing, location: e.target.value })}
                    placeholder="e.g. Yadadri Corridor"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Area / Config</label>
                  <input
                    type="text"
                    required
                    value={newListing.area}
                    onChange={(e) => setNewListing({ ...newListing, area: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Price (INR)</label>
                  <input
                    type="number"
                    min="500000"
                    required
                    value={newListing.priceInr}
                    onChange={(e) => setNewListing({ ...newListing, priceInr: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">RERA / Title Ref</label>
                  <input
                    type="text"
                    required
                    value={newListing.reraId}
                    onChange={(e) => setNewListing({ ...newListing, reraId: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-bold"
              >
                Publish Property Listing
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
