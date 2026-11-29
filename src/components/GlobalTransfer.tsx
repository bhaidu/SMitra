import React, { useState } from 'react';
import { ArrowRightLeft, Globe2, Send } from 'lucide-react';
import { useSmitra } from '../context/SmitraContext';
import { FX_RATES_FROM_INR } from '../data/seedData';

type CurrencyCode = keyof typeof FX_RATES_FROM_INR;

const CURRENCY_META: Record<CurrencyCode, { name: string; symbol: string; corridor: string }> = {
  USD: { name: 'US Dollar', symbol: '$', corridor: 'United States (ACH / Fedwire)' },
  EUR: { name: 'Euro', symbol: '€', corridor: 'Eurozone (SEPA Instant)' },
  GBP: { name: 'British Pound', symbol: '£', corridor: 'United Kingdom (Faster Payments)' },
  AED: { name: 'UAE Dirham', symbol: 'AED ', corridor: 'UAE (Dubai / Abu Dhabi Rail)' },
  SGD: { name: 'Singapore Dollar', symbol: 'S$', corridor: 'Singapore (FAST)' },
};

export const GlobalTransfer: React.FC = () => {
  const { wallets, transactions, executeGlobalTransfer } = useSmitra();
  const [inrAmount, setInrAmount] = useState('100000');
  const [targetCurrency, setTargetCurrency] = useState<CurrencyCode>('USD');
  const [recipientName, setRecipientName] = useState('Horizon Global Advisory LLC');
  const [ibanOrRouting, setIbanOrRouting] = useState('US021000021 · Chase Manhattan');
  const [purpose, setPurpose] = useState('Business & Marketing Services');

  const numericInr = Math.max(0, Number(inrAmount) || 0);
  const platformFeeInr = Math.round(numericInr * 0.0045);
  const gstOnFxInr = Math.round(platformFeeInr * 0.18);
  const netConvertedInr = Math.max(0, numericInr - platformFeeInr - gstOnFxInr);
  const fxRate = FX_RATES_FROM_INR[targetCurrency];
  const landedForeignAmount = Number((netConvertedInr * fxRate).toFixed(2));

  const globalTransactions = transactions.filter((t) => t.category === 'Global Remittance');

  const handleDispatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (numericInr < 1000 || !recipientName.trim()) return;
    executeGlobalTransfer({
      inrDebited: numericInr,
      targetAmount: landedForeignAmount,
      targetCurrency,
      recipientName,
      corridor: CURRENCY_META[targetCurrency].corridor,
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          International Multi-Currency &amp; Cross-Border Hub
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Transparent mid-market FX conversion and LRS-compliant global remittance across 28 corridors
        </p>
      </div>

      {/* Multi-Currency Wallet Switcher Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {(Object.keys(CURRENCY_META) as CurrencyCode[]).map((code) => {
          const active = targetCurrency === code;
          const balanceEstimate =
            code === 'USD'
              ? wallets.globalUsd
              : Number((wallets.globalUsd * (FX_RATES_FROM_INR[code] / FX_RATES_FROM_INR.USD)).toFixed(2));
          return (
            <button
              key={code}
              type="button"
              onClick={() => setTargetCurrency(code)}
              className={`text-left p-4 rounded-xl border transition-colors ${
                active
                  ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/30'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-slate-900 dark:text-white">{code}</span>
                <Globe2 className="w-3.5 h-3.5 text-indigo-500" />
              </div>
              <p className="font-mono text-sm font-semibold text-slate-900 dark:text-white tabular-nums">
                {CURRENCY_META[code].symbol}
                {balanceEstimate.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                {CURRENCY_META[code].name}
              </p>
            </button>
          );
        })}
      </div>

      {/* Converter + Remittance Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleDispatch}
          className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Cross-Border Remittance Calculator
            </h3>
            <span className="font-mono text-xs text-emerald-600 dark:text-emerald-400">
              1 INR = {fxRate.toFixed(5)} {targetCurrency}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                You Send (INR)
              </label>
              <input
                type="number"
                min="1000"
                step="500"
                required
                value={inrAmount}
                onChange={(e) => setInrAmount(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-base font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Recipient Receives ({targetCurrency})
              </label>
              <div className="flex items-center gap-2">
                <div className="flex-1 px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-950 font-mono text-base font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {CURRENCY_META[targetCurrency].symbol}
                  {landedForeignAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </div>
                <select
                  aria-label="Target currency"
                  value={targetCurrency}
                  onChange={(e) => setTargetCurrency(e.target.value as CurrencyCode)}
                  className="px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-semibold"
                >
                  {(Object.keys(CURRENCY_META) as CurrencyCode[]).map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Transparent Fee Breakdown */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Guaranteed FX Rate</span>
              <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                1 {targetCurrency} = ₹{(1 / fxRate).toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">SMitra Wire Fee (0.45%)</span>
              <span className="font-mono text-slate-900 dark:text-white tabular-nums">
                ₹{platformFeeInr.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Statutory FX GST</span>
              <span className="font-mono text-slate-900 dark:text-white tabular-nums">
                ₹{gstOnFxInr.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between font-semibold">
              <span className="text-slate-700 dark:text-slate-200">Total Net Converted</span>
              <span className="font-mono text-indigo-600 dark:text-indigo-400 tabular-nums">
                ₹{netConvertedInr.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Beneficiary Name / Entity
              </label>
              <input
                type="text"
                required
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                SWIFT / IBAN / Routing
              </label>
              <input
                type="text"
                required
                value={ibanOrRouting}
                onChange={(e) => setIbanOrRouting(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Remittance Purpose (LRS Code)
              </label>
              <select
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
              >
                <option>Business &amp; Marketing Services</option>
                <option>Overseas Property &amp; Vendor Settlement</option>
                <option>University Tuition / Education</option>
                <option>Family Maintenance</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors"
          >
            <Send className="w-4 h-4" />
            Dispatch Cross-Border Remittance
          </button>
        </form>

        {/* Corridor Settlement Log */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Recent Global Settlements
              </h3>
              <ArrowRightLeft className="w-4 h-4 text-slate-400" />
            </div>

            <div className="space-y-3">
              {globalTransactions.map((tx) => (
                <div
                  key={tx.id}
                  className="p-3.5 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-900 dark:text-white">
                      {tx.title}
                    </p>
                    <span
                      className={`font-mono text-xs font-bold whitespace-nowrap tabular-nums ${
                        tx.type === 'credit'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {tx.type === 'credit' ? '+' : '-'}
                      {tx.currency === 'USD' ? '$' : '₹'}
                      {tx.amount.toLocaleString()}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                    {tx.counterparty} · {tx.date}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
            Active Corridor: <strong className="text-slate-900 dark:text-white">{CURRENCY_META[targetCurrency].corridor}</strong>
          </div>
        </div>
      </div>
    </div>
  );
};
