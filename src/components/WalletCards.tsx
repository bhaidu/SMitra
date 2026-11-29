import React, { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowRightLeft,
  CreditCard,
  Eye,
  EyeOff,
  Globe2,
  Landmark,
  Plus,
  Wallet,
} from 'lucide-react';
import { useSmitra } from '../context/SmitraContext';

export const WalletCards: React.FC = () => {
  const { wallets, topUpWallet, transferCommissionToBank } = useSmitra();
  const [hideBalances, setHideBalances] = useState(false);
  const [activeTopUp, setActiveTopUp] = useState<'inr' | 'global' | 'prepaid' | null>(null);
  const [topUpAmount, setTopUpAmount] = useState('10000');

  const formatInr = (val: number) =>
    hideBalances
      ? '₹ ••••••'
      : `₹${val.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const formatUsd = (val: number) =>
    hideBalances
      ? '$ ••••••'
      : `$${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const handleTopUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTopUp) return;
    const numeric = Number(topUpAmount);
    if (!Number.isFinite(numeric) || numeric <= 0) return;
    topUpWallet(activeTopUp, numeric);
    setActiveTopUp(null);
  };

  return (
    <section aria-label="Multi-wallet balances" className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Multi-Wallet Balances
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Domestic INR Neo-Bank · Global USD · Prepaid Card · Partner Commission
          </p>
        </div>
        <button
          type="button"
          onClick={() => setHideBalances((h) => !h)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-medium text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700"
        >
          {hideBalances ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          <span>{hideBalances ? 'Show Balances' : 'Mask Balances'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* 1. INR Neo-Bank */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-900 text-white p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs font-medium text-slate-300">Domestic INR Neo-Bank</span>
              <Landmark className="w-4 h-4 text-indigo-400" />
            </div>
            <p className="font-mono text-2xl font-bold tracking-tight tabular-nums">
              {formatInr(wallets.inr)}
            </p>
            <p className="mt-1 text-xs text-slate-400 font-mono">A/c ·• 8421 · IFSC SMTR0001</p>
          </div>
          <div className="mt-5 pt-3 border-t border-slate-800 flex items-center justify-between">
            <span className="text-xs text-emerald-400">Primary Settlement</span>
            <button
              type="button"
              onClick={() => {
                setTopUpAmount('25000');
                setActiveTopUp('inr');
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-white hover:text-indigo-300"
            >
              <Plus className="w-3.5 h-3.5" />
              Add INR
            </button>
          </div>
        </div>

        {/* 2. Global USD Wallet */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Global USD / FX Wallet
              </span>
              <Globe2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            </div>
            <p className="font-mono text-2xl font-bold tracking-tight text-slate-900 dark:text-white tabular-nums">
              {formatUsd(wallets.globalUsd)}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 font-mono">
              ≈ ₹{Math.round(wallets.globalUsd * 84.18).toLocaleString('en-IN')} INR eqv.
            </p>
          </div>
          <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-500 dark:text-slate-400">USD · EUR · AED</span>
            <button
              type="button"
              onClick={() => {
                setTopUpAmount('500');
                setActiveTopUp('global');
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              <Plus className="w-3.5 h-3.5" />
              Add USD
            </button>
          </div>
        </div>

        {/* 3. Prepaid Card */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Prepaid Corporate Card
              </span>
              <CreditCard className="w-4 h-4 text-amber-500" />
            </div>
            <p className="font-mono text-2xl font-bold tracking-tight text-slate-900 dark:text-white tabular-nums">
              {formatInr(wallets.prepaidInr)}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 font-mono">
              RuPay Platinum ·• 5509
            </p>
          </div>
          <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-500 dark:text-slate-400">Active Spend Limit</span>
            <button
              type="button"
              onClick={() => {
                setTopUpAmount('10000');
                setActiveTopUp('prepaid');
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              <ArrowDownLeft className="w-3.5 h-3.5" />
              Load Card
            </button>
          </div>
        </div>

        {/* 4. Commission / Earnings Wallet */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Commission &amp; Earnings
              </span>
              <Wallet className="w-4 h-4 text-emerald-500" />
            </div>
            <p className="font-mono text-2xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400 tabular-nums">
              {formatInr(wallets.commissionInr)}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              AePS + Property Payouts
            </p>
          </div>
          <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-500 dark:text-slate-400">T+0 Bank Sweep</span>
            <button
              type="button"
              onClick={() => {
                if (wallets.commissionInr > 0) {
                  transferCommissionToBank(Math.min(25000, wallets.commissionInr));
                }
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
              Sweep ₹25k
            </button>
          </div>
        </div>
      </div>

      {/* Quick Top-Up Inline Panel */}
      {activeTopUp && (
        <form
          onSubmit={handleTopUpSubmit}
          className="rounded-xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50/70 dark:bg-indigo-950/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              Add funds to{' '}
              {activeTopUp === 'inr'
                ? 'Domestic INR Neo-Bank'
                : activeTopUp === 'global'
                ? 'Global USD Wallet'
                : 'Prepaid Card'}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Credits immediately to your selected wallet and updates the unified ledger.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min="1"
              step="any"
              required
              value={topUpAmount}
              onChange={(e) => setTopUpAmount(e.target.value)}
              className="w-32 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono text-slate-900 dark:text-white"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold whitespace-nowrap"
            >
              Confirm Top-Up
            </button>
            <button
              type="button"
              onClick={() => setActiveTopUp(null)}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </section>
  );
};
