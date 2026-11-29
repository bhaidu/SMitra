import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  INITIAL_CAMPAIGNS,
  INITIAL_CASHFLOW,
  INITIAL_CRM_LEADS,
  INITIAL_JOBS,
  INITIAL_PROPERTIES,
  INITIAL_TRANSACTIONS,
  INITIAL_WALLETS,
} from '../data/seedData';
import {
  CrmLead,
  JobApplication,
  JobOpening,
  LeadStage,
  MarketingCampaign,
  MonthlyCashflowPoint,
  PropertyListing,
  RoutePath,
  ToastMessage,
  Transaction,
  WalletBalances,
} from '../types/smitra';

interface PersistedState {
  wallets: WalletBalances;
  monthlyBudgetInr: number;
  transactions: Transaction[];
  cashflow: MonthlyCashflowPoint[];
  properties: PropertyListing[];
  leads: CrmLead[];
  campaigns: MarketingCampaign[];
  applications: JobApplication[];
}

const STORAGE_KEY = 'smitra_superapp_state_v1';
const THEME_KEY = 'smitra_theme_v1';

const DEFAULT_PERSISTED: PersistedState = {
  wallets: INITIAL_WALLETS,
  monthlyBudgetInr: 180000,
  transactions: INITIAL_TRANSACTIONS,
  cashflow: INITIAL_CASHFLOW,
  properties: INITIAL_PROPERTIES,
  leads: INITIAL_CRM_LEADS,
  campaigns: INITIAL_CAMPAIGNS,
  applications: [],
};

function parseRoute(pathname: string): RoutePath {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (
    clean === '/' ||
    clean === '/app' ||
    clean === '/app/payments' ||
    clean === '/app/global' ||
    clean === '/app/property' ||
    clean === '/app/growth'
  ) {
    return clean;
  }
  return '/';
}

interface SmitraContextValue {
  route: RoutePath;
  navigate: (to: RoutePath, hash?: string) => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
  wallets: WalletBalances;
  monthlyBudgetInr: number;
  setMonthlyBudgetInr: (amount: number) => void;
  transactions: Transaction[];
  cashflow: MonthlyCashflowPoint[];
  properties: PropertyListing[];
  leads: CrmLead[];
  campaigns: MarketingCampaign[];
  jobs: JobOpening[];
  applications: JobApplication[];
  toasts: ToastMessage[];
  addToast: (title: string, description?: string, variant?: ToastMessage['variant']) => void;
  dismissToast: (id: string) => void;
  recordTransaction: (
    tx: Omit<Transaction, 'id' | 'date' | 'reference' | 'status'> & {
      walletTarget?: 'inr' | 'global' | 'prepaid' | 'commission';
      status?: Transaction['status'];
    }
  ) => boolean;
  topUpWallet: (wallet: 'inr' | 'global' | 'prepaid', amount: number) => void;
  transferCommissionToBank: (amount: number) => boolean;
  executeGlobalTransfer: (params: {
    inrDebited: number;
    targetAmount: number;
    targetCurrency: string;
    recipientName: string;
    corridor: string;
  }) => boolean;
  addPropertyListing: (property: Omit<PropertyListing, 'id'>) => void;
  addCrmLead: (lead: Omit<CrmLead, 'id' | 'updatedAt'>) => void;
  updateLeadStage: (leadId: string, stage: LeadStage) => void;
  launchCampaign: (campaign: Omit<MarketingCampaign, 'id' | 'createdAt' | 'status' | 'estimatedReach'>) => void;
  toggleCampaignStatus: (campaignId: string) => void;
  submitJobApplication: (app: Omit<JobApplication, 'id' | 'submittedAt'>) => void;
  resetDemoData: () => void;
}

const SmitraContext = createContext<SmitraContextValue | null>(null);

export const SmitraProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<RoutePath>(() => {
    if (typeof window !== 'undefined') {
      return parseRoute(window.location.pathname);
    }
    return '/';
  });

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem(THEME_KEY) === 'dark';
    }
    return false;
  });

  const [state, setState] = useState<PersistedState>(() => {
    if (typeof window !== 'undefined') {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<PersistedState>;
          return {
            ...DEFAULT_PERSISTED,
            ...parsed,
          };
        }
      } catch {
        // Fallback to seed data if storage is malformed
      }
    }
    return DEFAULT_PERSISTED;
  });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      localStorage.setItem(THEME_KEY, 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem(THEME_KEY, 'light');
    }
  }, [darkMode]);

  useEffect(() => {
    const onPopState = () => {
      setRoute(parseRoute(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((to: RoutePath, hash?: string) => {
    if (typeof window !== 'undefined') {
      const targetUrl = hash ? `${to}${hash}` : to;
      if (window.location.pathname + window.location.hash !== targetUrl) {
        window.history.pushState({}, '', targetUrl);
      }
    }
    setRoute(to);
    if (hash) {
      setTimeout(() => {
        const el = document.getElementById(hash.replace('#', ''));
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const toggleDarkMode = useCallback(() => {
    setDarkMode((prev) => !prev);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (title: string, description?: string, variant: ToastMessage['variant'] = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, title, description, variant }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const setMonthlyBudgetInr = useCallback((amount: number) => {
    setState((prev) => ({ ...prev, monthlyBudgetInr: Math.max(10000, amount) }));
  }, []);

  const recordTransaction = useCallback(
    (
      tx: Omit<Transaction, 'id' | 'date' | 'reference' | 'status'> & {
        walletTarget?: 'inr' | 'global' | 'prepaid' | 'commission';
        status?: Transaction['status'];
      }
    ): boolean => {
      const walletTarget = tx.walletTarget ?? (tx.currency === 'USD' ? 'global' : 'inr');

      if (tx.type === 'debit') {
        const available =
          walletTarget === 'inr'
            ? state.wallets.inr
            : walletTarget === 'global'
            ? state.wallets.globalUsd
            : walletTarget === 'prepaid'
            ? state.wallets.prepaidInr
            : state.wallets.commissionInr;

        if (available < tx.amount) {
          addToast('Insufficient Wallet Balance', 'Please top up your wallet to complete this transaction.', 'warning');
          return false;
        }
      }

      const now = new Date();
      const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
        now.getDate()
      ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

      const newTx: Transaction = {
        id: `TXN-${Math.floor(10000 + Math.random() * 89999)}`,
        title: tx.title,
        counterparty: tx.counterparty,
        category: tx.category,
        type: tx.type,
        amount: tx.amount,
        currency: tx.currency,
        date: dateStr,
        status: tx.status ?? 'Settled',
        reference: `SM${Date.now().toString().slice(-8)}`,
      };

      setState((prev) => {
        const delta = tx.type === 'credit' ? tx.amount : -tx.amount;
        const wallets = { ...prev.wallets };
        if (walletTarget === 'inr') wallets.inr = Number((wallets.inr + delta).toFixed(2));
        if (walletTarget === 'global') wallets.globalUsd = Number((wallets.globalUsd + delta).toFixed(2));
        if (walletTarget === 'prepaid') wallets.prepaidInr = Number((wallets.prepaidInr + delta).toFixed(2));
        if (walletTarget === 'commission') wallets.commissionInr = Number((wallets.commissionInr + delta).toFixed(2));

        const cashflow = prev.cashflow.map((point, idx) => {
          if (idx !== prev.cashflow.length - 1 || tx.currency !== 'INR') return point;
          return tx.type === 'credit'
            ? { ...point, income: point.income + tx.amount }
            : { ...point, expense: point.expense + tx.amount };
        });

        return {
          ...prev,
          wallets,
          cashflow,
          transactions: [newTx, ...prev.transactions],
        };
      });

      return true;
    },
    [state.wallets, addToast]
  );

  const topUpWallet = useCallback(
    (wallet: 'inr' | 'global' | 'prepaid', amount: number) => {
      if (amount <= 0) return;
      const label =
        wallet === 'inr'
          ? 'INR Neo-Bank Top-Up'
          : wallet === 'global'
          ? 'Global USD Wallet Top-Up'
          : 'Prepaid Card Load';
      recordTransaction({
        title: label,
        counterparty: 'Verified Funding Rail',
        category: wallet === 'global' ? 'Global Remittance' : 'Banking & DMT',
        type: 'credit',
        amount,
        currency: wallet === 'global' ? 'USD' : 'INR',
        walletTarget: wallet,
      });
      addToast(
        'Funds Added',
        `${wallet === 'global' ? '$' : '₹'}${amount.toLocaleString('en-IN')} credited to your wallet.`
      );
    },
    [recordTransaction, addToast]
  );

  const transferCommissionToBank = useCallback(
    (amount: number): boolean => {
      if (amount <= 0 || state.wallets.commissionInr < amount) {
        addToast('Insufficient Commission Balance', 'Enter an amount within your available earnings.', 'warning');
        return false;
      }
      setState((prev) => {
        const now = new Date();
        const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
          now.getDate()
        ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(
          2,
          '0'
        )}`;
        const tx: Transaction = {
          id: `TXN-${Math.floor(10000 + Math.random() * 89999)}`,
          title: 'Commission Settlement to Neo-Bank A/c',
          counterparty: 'Internal Wallet Sweep',
          category: 'Property Commission',
          type: 'credit',
          amount,
          currency: 'INR',
          date: dateStr,
          status: 'Settled',
          reference: `SWP${Date.now().toString().slice(-7)}`,
        };
        return {
          ...prev,
          wallets: {
            ...prev.wallets,
            commissionInr: Number((prev.wallets.commissionInr - amount).toFixed(2)),
            inr: Number((prev.wallets.inr + amount).toFixed(2)),
          },
          transactions: [tx, ...prev.transactions],
        };
      });
      addToast('Commission Transferred', `₹${amount.toLocaleString('en-IN')} moved to your INR Neo-Bank balance.`);
      return true;
    },
    [state.wallets.commissionInr, addToast]
  );

  const executeGlobalTransfer = useCallback(
    (params: {
      inrDebited: number;
      targetAmount: number;
      targetCurrency: string;
      recipientName: string;
      corridor: string;
    }): boolean => {
      const ok = recordTransaction({
        title: `Cross-Border Transfer (${params.targetCurrency} ${params.targetAmount.toLocaleString()})`,
        counterparty: `${params.recipientName} · ${params.corridor}`,
        category: 'Global Remittance',
        type: 'debit',
        amount: params.inrDebited,
        currency: 'INR',
        walletTarget: 'inr',
        status: 'Settled',
      });
      if (ok) {
        addToast(
          'Cross-Border Transfer Initiated',
          `${params.targetCurrency} ${params.targetAmount.toLocaleString()} dispatched to ${params.recipientName}.`
        );
      }
      return ok;
    },
    [recordTransaction, addToast]
  );

  const addPropertyListing = useCallback(
    (property: Omit<PropertyListing, 'id'>) => {
      const newProp: PropertyListing = {
        ...property,
        id: `PROP-${Math.floor(200 + Math.random() * 799)}`,
      };
      setState((prev) => ({
        ...prev,
        properties: [newProp, ...prev.properties],
      }));
      addToast('Property Listed', `${property.title} is now live in the SMitra catalog.`);
    },
    [addToast]
  );

  const addCrmLead = useCallback(
    (lead: Omit<CrmLead, 'id' | 'updatedAt'>) => {
      const newLead: CrmLead = {
        ...lead,
        id: `LEAD-${Math.floor(500 + Math.random() * 499)}`,
        updatedAt: 'Just now',
      };
      setState((prev) => ({
        ...prev,
        leads: [newLead, ...prev.leads],
      }));
      addToast('Lead Added to CRM', `${lead.clientName} assigned to ${lead.assignedTo}.`);
    },
    [addToast]
  );

  const updateLeadStage = useCallback(
    (leadId: string, stage: LeadStage) => {
      setState((prev) => ({
        ...prev,
        leads: prev.leads.map((lead) =>
          lead.id === leadId ? { ...lead, stage, updatedAt: 'Updated just now' } : lead
        ),
      }));
      addToast('Pipeline Updated', `Lead moved to ${stage}.`, 'info');
    },
    [addToast]
  );

  const launchCampaign = useCallback(
    (campaign: Omit<MarketingCampaign, 'id' | 'createdAt' | 'status' | 'estimatedReach'>) => {
      const reachEstimate =
        campaign.monthlyBudgetInr >= 75000
          ? '380K+ impressions / mo'
          : campaign.monthlyBudgetInr >= 35000
          ? '190K+ impressions / mo'
          : '85K+ impressions / mo';
      const newCampaign: MarketingCampaign = {
        ...campaign,
        id: `CMP-${Math.floor(300 + Math.random() * 699)}`,
        status: 'Active',
        estimatedReach: reachEstimate,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setState((prev) => ({
        ...prev,
        campaigns: [newCampaign, ...prev.campaigns],
      }));
      addToast('Campaign Launched', `${campaign.name} is active.`);
    },
    [addToast]
  );

  const toggleCampaignStatus = useCallback(
    (campaignId: string) => {
      setState((prev) => ({
        ...prev,
        campaigns: prev.campaigns.map((c) => {
          if (c.id !== campaignId) return c;
          const nextStatus = c.status === 'Active' ? 'Paused' : 'Active';
          return { ...c, status: nextStatus };
        }),
      }));
      addToast('Campaign Status Updated', undefined, 'info');
    },
    [addToast]
  );

  const submitJobApplication = useCallback(
    (app: Omit<JobApplication, 'id' | 'submittedAt'>) => {
      const newApp: JobApplication = {
        ...app,
        id: `APP-${Math.floor(1000 + Math.random() * 8999)}`,
        submittedAt: new Date().toLocaleDateString('en-IN'),
      };
      setState((prev) => ({
        ...prev,
        applications: [newApp, ...prev.applications],
      }));
      addToast('Job Application Submitted', `Your application for ${app.jobTitle} has been received.`);
    },
    [addToast]
  );

  const resetDemoData = useCallback(() => {
    setState(DEFAULT_PERSISTED);
    localStorage.removeItem(STORAGE_KEY);
    addToast('Workspace Reset', 'Demo balances, leads, and transactions restored to defaults.', 'info');
  }, [addToast]);

  return (
    <SmitraContext.Provider
      value={{
        route,
        navigate,
        darkMode,
        toggleDarkMode,
        wallets: state.wallets,
        monthlyBudgetInr: state.monthlyBudgetInr,
        setMonthlyBudgetInr,
        transactions: state.transactions,
        cashflow: state.cashflow,
        properties: state.properties,
        leads: state.leads,
        campaigns: state.campaigns,
        jobs: INITIAL_JOBS,
        applications: state.applications,
        toasts,
        addToast,
        dismissToast,
        recordTransaction,
        topUpWallet,
        transferCommissionToBank,
        executeGlobalTransfer,
        addPropertyListing,
        addCrmLead,
        updateLeadStage,
        launchCampaign,
        toggleCampaignStatus,
        submitJobApplication,
        resetDemoData,
      }}
    >
      {children}
    </SmitraContext.Provider>
  );
};

export function useSmitra() {
  const ctx = useContext(SmitraContext);
  if (!ctx) {
    throw new Error('useSmitra must be used within SmitraProvider');
  }
  return ctx;
}
