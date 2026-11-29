import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  CreditCard,
  Fingerprint,
  Globe2,
  Landmark,
  Megaphone,
  Plane,
  QrCode,
  Sparkles,
  TrainFront,
  FileCheck2,
  Briefcase,
} from 'lucide-react';
import { useSmitra } from '../context/SmitraContext';
import { RoutePath } from '../types/smitra';

interface EcosystemCategory {
  id: string;
  anchorId: string;
  tabLabel: string;
  heading: string;
  summary: string;
  metric: string;
  targetRoute: RoutePath;
  actionLabel: string;
  services: {
    code: string;
    title: string;
    description: string;
    detail: string;
    icon: React.ComponentType<{ className?: string }>;
  }[];
}

const ECOSYSTEM_CATEGORIES: EcosystemCategory[] = [
  {
    id: 'banking',
    anchorId: 'ecosystem-banking',
    tabLabel: 'Neo-Banking & Payments',
    heading: '01. Neo-Banking & Domestic Payment Rails',
    summary:
      'Instant digital current and savings onboarding paired with retail agent infrastructure for Aadhaar cash-out, IMPS transfers, and QR merchant settlements.',
    metric: 'T+0 Settlement · 99.94% NPCI Switch Uptime',
    targetRoute: '/app/payments',
    actionLabel: 'Launch Payments Hub',
    services: [
      {
        code: 'NB-01',
        title: 'Neo Bank A/c & Prepaid Cards',
        description: 'Zero-balance digital account opening with physical & virtual RuPay/Visa prepaid cards.',
        detail: 'Instant e-KYC · Card Spend Controls',
        icon: Landmark,
      },
      {
        code: 'NB-02',
        title: 'AePS & Micro ATM (mATM)',
        description: 'Biometric Aadhaar cash withdrawal, balance enquiry, and debit card mATM dispensing.',
        detail: 'Mantra / Morpho Ready · Instant Commission',
        icon: Fingerprint,
      },
      {
        code: 'NB-03',
        title: 'DMT & Credit Card Settlements',
        description: 'High-limit IMPS/NEFT domestic money transfer and instant BBPS credit card bill clearing.',
        detail: '24x7 IMPS · Verified IFSC Lookup',
        icon: CreditCard,
      },
      {
        code: 'NB-04',
        title: 'Dynamic UPI QR Collections',
        description: 'Merchant-branded dynamic QR codes with automated ledger reconciliation and voice alerts.',
        detail: 'Zero MDR on UPI · Live Settlement Log',
        icon: QrCode,
      },
    ],
  },
  {
    id: 'travel',
    anchorId: 'ecosystem-travel',
    tabLabel: 'Travel & Utilities',
    heading: '02. Travel Booking & Citizen Utilities',
    summary:
      'Complete booking desk for domestic/international air, authorized IRCTC rail, intercity buses, and hotels alongside NSDL/UTIITSL PAN card processing.',
    metric: 'Instant PNR Issuance · Over 14,000 Routes',
    targetRoute: '/app/payments',
    actionLabel: 'Open Travel & PAN Desk',
    services: [
      {
        code: 'TU-01',
        title: 'Flight & Hotel Reservations',
        description: 'Live airline inventory with corporate fare locks and verified business & leisure hotel stays.',
        detail: 'GST Invoices · Zero Convenience Markup',
        icon: Plane,
      },
      {
        code: 'TU-02',
        title: 'Train (IRCTC) & Intercity Bus',
        description: 'Authorized rail e-ticketing and state/private sleeper bus seat selection across India.',
        detail: 'Live Seat Maps · Instant Cancellation',
        icon: TrainFront,
      },
      {
        code: 'TU-03',
        title: 'PAN Card Application & Correction',
        description: 'New Form 49A issuance, demographic corrections, and instant e-PAN reprint workflows.',
        detail: 'e-Sign & Physical Dispatch · ₹107 Standard',
        icon: FileCheck2,
      },
    ],
  },
  {
    id: 'property',
    anchorId: 'ecosystem-property',
    tabLabel: 'Property & Ventures',
    heading: '03. Property Marketplace & Team CRM',
    summary:
      'End-to-end real estate distribution across Open Plots, Apartments, Villas, Farm Lands, Agricultural Lands, and Gated Community Ventures with built-in team CRM.',
    metric: '180+ RERA Ventures · Tiered Executive Payouts',
    targetRoute: '/app/property',
    actionLabel: 'Explore Properties & CRM',
    services: [
      {
        code: 'PR-01',
        title: 'Plots, Villas & Gated Ventures',
        description: 'Curated HMDA, DTCP, and RERA-approved residential plots, triplex villas, and urban apartments.',
        detail: 'Verified Passbooks · Site Visit Scheduling',
        icon: Building2,
      },
      {
        code: 'PR-02',
        title: 'Managed Farm & Agricultural Lands',
        description: 'Clear-title farmland estates with drip irrigation, timber plantations, and highway agri parcels.',
        detail: 'Dharani / Revenue Verified · Managed Care',
        icon: Building2,
      },
      {
        code: 'PR-03',
        title: 'Executive & Team Marketing CRM',
        description: 'Track buyer and seller leads from New Lead to Closed with automated commission tier calculations.',
        detail: '1.5% to 3.5% Tiers · Role Assignment',
        icon: Briefcase,
      },
    ],
  },
  {
    id: 'global',
    anchorId: 'ecosystem-global',
    tabLabel: 'Global Payments',
    heading: '04. International Wallets & Cross-Border Remittance',
    summary:
      'Receive international client retainers in USD/EUR/GBP/AED and remit overseas with transparent mid-market FX conversion and upfront fee clarity.',
    metric: '28 Corridors · Real-Time FX Transparency',
    targetRoute: '/app/global',
    actionLabel: 'Open Global Hub',
    services: [
      {
        code: 'GL-01',
        title: 'Multi-Currency Global Wallets',
        description: 'Hold and manage USD, EUR, GBP, AED, and SGD balances alongside your domestic INR account.',
        detail: 'Virtual Receiving Accounts · Instant Sweep',
        icon: Globe2,
      },
      {
        code: 'GL-02',
        title: 'Cross-Border Remittance Engine',
        description: 'Send international supplier, education, or family remittances with live landed-amount preview.',
        detail: 'LRS Compliant · Transparent FX Spread',
        icon: Globe2,
      },
    ],
  },
  {
    id: 'growth',
    anchorId: 'ecosystem-growth',
    tabLabel: 'AI, Media & Careers',
    heading: '05. AI Automation, Digital Marketing & Careers',
    summary:
      'Scale real estate ventures and FinTech merchant networks through targeted video ads, social campaigns, automated lead follow-up, and direct talent hiring.',
    metric: 'Under 90s Lead Response · Active Hiring Across 4 Cities',
    targetRoute: '/app/growth',
    actionLabel: 'Open Growth & Jobs Portal',
    services: [
      {
        code: 'GR-01',
        title: 'Social Media & Video Ads Marketing',
        description: 'Vernacular YouTube Shorts, Instagram Reels, and Meta lead-gen funnels built for property and retail.',
        detail: 'ROAS Attribution · Creative Production',
        icon: Megaphone,
      },
      {
        code: 'GR-02',
        title: 'AI Business Automation Workflows',
        description: 'Automated WhatsApp brochure dispatch, CRM webhook routing, and appointment reminders.',
        detail: '24x7 Lead Qualification · CRM Sync',
        icon: Sparkles,
      },
      {
        code: 'GR-03',
        title: 'SMitra Jobs & Career Board',
        description: 'Apply directly for Executive Marketing, Team Leader, Digital Marketer, and FinTech Ops roles.',
        detail: 'Salary + Commission Tracks · Fast Review',
        icon: Briefcase,
      },
    ],
  },
];

export const ServiceEcosystem: React.FC = () => {
  const { navigate } = useSmitra();
  const [activeTab, setActiveTab] = useState<string>('banking');

  React.useEffect(() => {
    const handler = (e: Event) => {
      const custom = e as CustomEvent<string>;
      if (custom.detail && ECOSYSTEM_CATEGORIES.some((c) => c.id === custom.detail)) {
        setActiveTab(custom.detail);
      }
    };
    window.addEventListener('smitra:select-ecosystem', handler);
    return () => window.removeEventListener('smitra:select-ecosystem', handler);
  }, []);

  const activeCategory =
    ECOSYSTEM_CATEGORIES.find((cat) => cat.id === activeTab) ?? ECOSYSTEM_CATEGORIES[0];

  return (
    <section
      id="ecosystem"
      className="py-20 lg:py-24 bg-white dark:bg-slate-950 border-t border-slate-200/80 dark:border-slate-800"
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 mb-2">
              Unified Platform Architecture
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
              Five integrated verticals operating from one ledger
            </h2>
          </div>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-md leading-relaxed">
            Switch between banking, travel, real estate, cross-border settlements, and digital growth
            without leaving your primary SMitra workspace.
          </p>
        </div>

        {/* Interactive Category Switcher */}
        <div
          role="tablist"
          aria-label="SMitra service verticals"
          className="flex items-center gap-1.5 p-1.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto mb-10"
        >
          {ECOSYSTEM_CATEGORIES.map((category) => {
            const isActive = category.id === activeTab;
            return (
              <button
                key={category.id}
                role="tab"
                aria-selected={isActive}
                type="button"
                onClick={() => setActiveTab(category.id)}
                className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
                  isActive
                    ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {category.tabLabel}
              </button>
            );
          })}
        </div>

        {/* Active Vertical Showcase */}
        <div id={activeCategory.anchorId} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-7">
            <p className="text-xs font-mono text-emerald-700 dark:text-emerald-400 mb-3">
              {activeCategory.metric}
            </p>
            <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white mb-3 text-balance">
              {activeCategory.heading}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-6">
              {activeCategory.summary}
            </p>
            <button
              type="button"
              onClick={() => navigate(activeCategory.targetRoute)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 dark:bg-indigo-600 hover:bg-slate-800 dark:hover:bg-indigo-700 text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              {activeCategory.actionLabel}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {activeCategory.services.map((service) => {
              const Icon = service.icon;
              return (
                <div
                  key={service.code}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between transition-colors hover:border-indigo-300 dark:hover:border-indigo-700"
                >
                  <div>
                    <div className="flex items-center justify-between gap-4 mb-4">
                      <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                        {service.code}
                      </span>
                      <Icon className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                    </div>
                    <h4 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-2">
                      {service.title}
                    </h4>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {service.description}
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                    <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {service.detail}
                    </span>
                    <button
                      type="button"
                      onClick={() => navigate(activeCategory.targetRoute)}
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap shrink-0"
                    >
                      Open tool
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Direct Anchor Index Strip for Navbar Deep Links */}
        <div className="mt-12 pt-8 border-t border-slate-200/80 dark:border-slate-800 grid grid-cols-2 md:grid-cols-5 gap-4">
          {ECOSYSTEM_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              id={`anchor-trigger-${cat.id}`}
              type="button"
              onClick={() => setActiveTab(cat.id)}
              className={`text-left p-3 rounded-lg border transition-colors ${
                cat.id === activeTab
                  ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/30 text-slate-900 dark:text-white'
                  : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <span className="block text-xs font-semibold truncate">{cat.tabLabel}</span>
              <span className="block text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                {cat.services.length} live modules
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
