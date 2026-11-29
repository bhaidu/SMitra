export type RoutePath =
  | '/'
  | '/app'
  | '/app/payments'
  | '/app/global'
  | '/app/property'
  | '/app/growth';

export type WalletType = 'inr' | 'global' | 'prepaid' | 'commission';

export interface WalletBalances {
  inr: number;
  globalUsd: number;
  prepaidInr: number;
  commissionInr: number;
}

export type TransactionCategory =
  | 'Banking & DMT'
  | 'UPI & QR'
  | 'AePS / mATM'
  | 'Travel & Hotel'
  | 'PAN & Utility'
  | 'Global Remittance'
  | 'Property Commission'
  | 'Credit Card';

export interface Transaction {
  id: string;
  title: string;
  counterparty: string;
  category: TransactionCategory;
  type: 'credit' | 'debit';
  amount: number;
  currency: 'INR' | 'USD';
  date: string;
  status: 'Settled' | 'Pending' | 'Completed';
  reference: string;
}

export type PropertyCategory =
  | 'Open Plots'
  | 'Apartments'
  | 'Villas'
  | 'Farm Lands'
  | 'Agricultural Lands'
  | 'Gated Community Ventures';

export interface PropertyListing {
  id: string;
  title: string;
  category: PropertyCategory;
  location: string;
  city: string;
  priceInr: number;
  priceDisplay: string;
  area: string;
  reraId: string;
  imageUrl?: string;
  highlights: string[];
  listingType: 'Buy' | 'Venture';
}

export type LeadStage = 'New Lead' | 'Site Visit' | 'Negotiation' | 'Closed';

export type CommissionTier = 'Associate (1.5%)' | 'Senior Executive (2.5%)' | 'Team Director (3.5%)';

export interface CrmLead {
  id: string;
  clientName: string;
  phone: string;
  interestType: 'Buyer' | 'Seller';
  propertyTitle: string;
  dealValueInr: number;
  stage: LeadStage;
  assignedTo: string;
  teamRole: 'Executive' | 'Team Leader' | 'Channel Partner';
  commissionTier: CommissionTier;
  updatedAt: string;
}

export type CampaignType = 'Social Media Marketing' | 'Video Ads Marketing' | 'AI Business Automation';

export interface MarketingCampaign {
  id: string;
  name: string;
  type: CampaignType;
  targetAudience: string;
  monthlyBudgetInr: number;
  channelMix: string;
  goal: string;
  status: 'Active' | 'Scheduled' | 'Paused';
  estimatedReach: string;
  createdAt: string;
}

export type JobDepartment =
  | 'Executive Marketing'
  | 'Team Leader'
  | 'Digital Marketer'
  | 'Tech & Operations';

export interface JobOpening {
  id: string;
  title: string;
  department: JobDepartment;
  location: string;
  workMode: 'On-Site' | 'Hybrid' | 'Field + Remote';
  compensation: string;
  experience: string;
  summary: string;
  responsibilities: string[];
}

export interface JobApplication {
  id: string;
  jobId: string;
  jobTitle: string;
  applicantName: string;
  phone: string;
  email: string;
  experienceYears: string;
  note: string;
  submittedAt: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'info' | 'warning';
}

export interface MonthlyCashflowPoint {
  month: string;
  income: number;
  expense: number;
}
