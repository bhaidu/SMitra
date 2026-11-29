import React, { useMemo, useState } from 'react';
import { Download, Search, TrendingDown, TrendingUp } from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { useSmitra } from '../context/SmitraContext';
import { TransactionCategory } from '../types/smitra';
import { WalletCards } from './WalletCards';

const CATEGORIES: ('All' | TransactionCategory)[] = [
  'All',
  'Banking & DMT',
  'UPI & QR',
  'AePS / mATM',
  'Travel & Hotel',
  'PAN & Utility',
  'Global Remittance',
  'Property Commission',
  'Credit Card',
];

interface SpendingSlice {
  name: string;
  value: number;
  percentage: number;
  color: string;
  filterCategory: TransactionCategory;
}

const SPENDING_PALETTE: Record<
  string,
  { label: string; color: string; filterCategory: TransactionCategory }
> = {
  'Banking & DMT': {
    label: 'Bills & Transfers',
    color: '#4F46E5',
    filterCategory: 'Banking & DMT',
  },
  'Credit Card': {
    label: 'Shopping & Card',
    color: '#F59E0B',
    filterCategory: 'Credit Card',
  },
  'Travel & Hotel': {
    label: 'Travel & Hotels',
    color: '#10B981',
    filterCategory: 'Travel & Hotel',
  },
  'Global Remittance': {
    label: 'Investments & Global',
    color: '#0EA5E9',
    filterCategory: 'Global Remittance',
  },
  'PAN & Utility': {
    label: 'Citizen Utilities',
    color: '#8B5CF6',
    filterCategory: 'PAN & Utility',
  },
  'UPI & QR': {
    label: 'UPI Payments',
    color: '#EC4899',
    filterCategory: 'UPI & QR',
  },
  'AePS / mATM': {
    label: 'AePS / Cash-Out',
    color: '#14B8A6',
    filterCategory: 'AePS / mATM',
  },
  'Property Commission': {
    label: 'Property & Ventures',
    color: '#F97316',
    filterCategory: 'Property Commission',
  },
};

interface PieTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: SpendingSlice }>;
}

const SpendingTooltip: React.FC<PieTooltipProps> = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 shadow-md text-xs">
      <p className="font-semibold text-slate-900 dark:text-white">{item.name}</p>
      <p className="font-mono text-slate-600 dark:text-slate-300 mt-0.5 tabular-nums">
        ₹{item.value.toLocaleString('en-IN')} ({item.percentage}%)
      </p>
    </div>
  );
};

export const OverviewDashboard: React.FC = () => {
  const { transactions, cashflow, monthlyBudgetInr, setMonthlyBudgetInr, addToast } = useSmitra();
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | TransactionCategory>('All');
  const [typeFilter, setTypeFilter] = useState<'all' | 'credit' | 'debit'>('all');
  const [editingBudget, setEditingBudget] = useState(false);
  const [budgetDraft, setBudgetDraft] = useState(String(monthlyBudgetInr));

  const latestMonth = cashflow[cashflow.length - 1] ?? { month: 'Nov', income: 0, expense: 0 };
  const budgetRatio = Math.min(100, Math.round((latestMonth.expense / monthlyBudgetInr) * 100));
  const maxChartValue = Math.max(
    ...cashflow.map((c) => Math.max(c.income, c.expense)),
    100000
  );

  const { spendingSlices, totalMonthlySpend } = useMemo(() => {
    const totals = new Map<TransactionCategory, number>();
    for (const txn of transactions) {
      if (txn.type !== 'debit') continue;
      const inrValue = txn.currency === 'USD' ? txn.amount * 84.18 : txn.amount;
      totals.set(txn.category, (totals.get(txn.category) ?? 0) + inrValue);
    }

    const grandTotal = Array.from(totals.values()).reduce((acc, v) => acc + v, 0);
    const slices: SpendingSlice[] = Array.from(totals.entries())
      .map(([cat, amount]) => {
        const meta = SPENDING_PALETTE[cat] ?? {
          label: cat,
          color: '#64748B',
          filterCategory: cat,
        };
        return {
          name: meta.label,
          value: Math.round(amount),
          percentage: grandTotal > 0 ? Math.round((amount / grandTotal) * 1000) / 10 : 0,
          color: meta.color,
          filterCategory: meta.filterCategory,
        };
      })
      .sort((a, b) => b.value - a.value);

    return { spendingSlices: slices, totalMonthlySpend: Math.round(grandTotal) };
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((txn) => {
      if (categoryFilter !== 'All' && txn.category !== categoryFilter) return false;
      if (typeFilter !== 'all' && txn.type !== typeFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          txn.title.toLowerCase().includes(q) ||
          txn.counterparty.toLowerCase().includes(q) ||
          txn.reference.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [transactions, categoryFilter, typeFilter, searchQuery]);

  const handleExportCsv = () => {
    const header = 'ID,Date,Title,Counterparty,Category,Type,Currency,Amount,Status,Reference';
    const rows = filteredTransactions.map((t) =>
      [
        t.id,
        t.date,
        `"${t.title.replace(/"/g, '""')}"`,
        `"${t.counterparty.replace(/"/g, '""')}"`,
        t.category,
        t.type,
        t.currency,
        t.amount,
        t.status,
        t.reference,
      ].join(',')
    );
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'smitra-transactions.csv';
    link.click();
    URL.revokeObjectURL(url);
    addToast('Ledger Exported', `Downloaded ${filteredTransactions.length} transactions as CSV.`);
  };

  const handleSaveBudget = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(budgetDraft);
    if (Number.isFinite(num) && num >= 10000) {
      setMonthlyBudgetInr(num);
      setEditingBudget(false);
      addToast('Monthly Budget Updated', `Target set to ₹${num.toLocaleString('en-IN')}.`);
    }
  };

  const handleSliceToggle = (cat: TransactionCategory) => {
    setCategoryFilter((prev) => (prev === cat ? 'All' : cat));
  };

  return (
    <div className="space-y-8">
      <WalletCards />

      {/* Personal Finance Tracker: Cashflow Bar Chart + Recharts Category Spending Pie Chart */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Income vs Expense Breakdown Chart */}
        <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Income vs. Expense Analytics
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  6-month consolidated INR inflow and settlement outflow
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs shrink-0">
                <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                  <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" />
                  Income
                </span>
                <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                  <span className="w-2.5 h-2.5 rounded-sm bg-indigo-600 inline-block" />
                  Expense
                </span>
              </div>
            </div>

            <div className="grid grid-cols-6 gap-3 sm:gap-4 items-end h-52 pt-4 pb-2 border-b border-slate-100 dark:border-slate-800">
              {cashflow.map((point) => {
                const incHeight = Math.max(8, Math.round((point.income / maxChartValue) * 100));
                const expHeight = Math.max(8, Math.round((point.expense / maxChartValue) * 100));
                return (
                  <div key={point.month} className="flex flex-col items-center h-full justify-end gap-2">
                    <div className="w-full flex items-end justify-center gap-1.5 h-full">
                      <div
                        title={`${point.month} Income: ₹${point.income.toLocaleString('en-IN')}`}
                        style={{ height: `${incHeight}%` }}
                        className="w-3.5 sm:w-4 rounded-t bg-emerald-500/90 hover:bg-emerald-500 transition-opacity"
                      />
                      <div
                        title={`${point.month} Expense: ₹${point.expense.toLocaleString('en-IN')}`}
                        style={{ height: `${expHeight}%` }}
                        className="w-3.5 sm:w-4 rounded-t bg-indigo-600/90 hover:bg-indigo-600 transition-opacity"
                      />
                    </div>
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {point.month}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-3 pt-1">
            <div>
              <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
                {latestMonth.month} Inflow
              </span>
              <p className="font-mono text-base sm:text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                ₹{latestMonth.income.toLocaleString('en-IN')}
              </p>
            </div>
            <div>
              <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <TrendingDown className="w-3.5 h-3.5 text-indigo-500" />
                {latestMonth.month} Outflow
              </span>
              <p className="font-mono text-base sm:text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                ₹{latestMonth.expense.toLocaleString('en-IN')}
              </p>
            </div>
            <div>
              <span className="text-xs text-slate-500 dark:text-slate-400">Net Savings</span>
              <p className="font-mono text-base sm:text-lg font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                +₹{(latestMonth.income - latestMonth.expense).toLocaleString('en-IN')}
              </p>
            </div>
          </div>
        </div>

        {/* Dynamic Recharts Monthly Spending Breakdown Pie Chart */}
        <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Monthly Spending Breakdown
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Live category split across ledger outflows · Click a category to filter ledger
              </p>
            </div>
            {categoryFilter !== 'All' && (
              <button
                type="button"
                onClick={() => setCategoryFilter('All')}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap shrink-0"
              >
                Reset Filter
              </button>
            )}
          </div>

          {spendingSlices.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-12 text-center">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                No debit spending recorded yet
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Complete a payment or transfer to visualize category breakdown.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center my-auto">
              <div className="sm:col-span-6 h-56 relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={spendingSlices}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={56}
                      outerRadius={86}
                      paddingAngle={3}
                      stroke="none"
                      onClick={(_data, index) => {
                        const slice = spendingSlices[index];
                        if (slice) handleSliceToggle(slice.filterCategory);
                      }}
                      className="cursor-pointer focus:outline-none"
                    >
                      {spendingSlices.map((slice) => {
                        const isSelected =
                          categoryFilter === 'All' || categoryFilter === slice.filterCategory;
                        return (
                          <Cell
                            key={slice.name}
                            fill={slice.color}
                            fillOpacity={isSelected ? 1 : 0.35}
                          />
                        );
                      })}
                    </Pie>
                    <Tooltip content={<SpendingTooltip />} />
                  </PieChart>
                </ResponsiveContainer>

                {/* Center Total Label */}
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">Total Spend</span>
                  <span className="font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                    ₹{totalMonthlySpend.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              {/* Interactive Tabular Category Legend */}
              <div className="sm:col-span-6 space-y-2">
                {spendingSlices.map((slice) => {
                  const active = categoryFilter === slice.filterCategory;
                  return (
                    <button
                      key={slice.name}
                      type="button"
                      onClick={() => handleSliceToggle(slice.filterCategory)}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs transition-colors border ${
                        active
                          ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/30'
                          : 'border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <span
                          style={{ backgroundColor: slice.color }}
                          className="w-2.5 h-2.5 rounded-sm shrink-0"
                        />
                        <span className="font-medium text-slate-700 dark:text-slate-200 truncate">
                          {slice.name}
                        </span>
                      </span>
                      <span className="font-mono text-slate-900 dark:text-white font-semibold whitespace-nowrap tabular-nums">
                        ₹{slice.value.toLocaleString('en-IN')}{' '}
                        <span className="text-slate-400 font-normal">({slice.percentage}%)</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Monthly Budget Tracker Strip */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Monthly Budget Tracker
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tracks operating spend, utility bills &amp; transfers against your monthly target
            </p>
          </div>

          <div className="flex items-center gap-4">
            {editingBudget ? (
              <form onSubmit={handleSaveBudget} className="flex items-center gap-2">
                <input
                  type="number"
                  min="10000"
                  step="1000"
                  value={budgetDraft}
                  onChange={(e) => setBudgetDraft(e.target.value)}
                  className="w-32 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-mono"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setEditingBudget(false)}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300"
                >
                  Cancel
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setBudgetDraft(String(monthlyBudgetInr));
                  setEditingBudget(true);
                }}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap"
              >
                Edit Budget Limit
              </button>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-baseline justify-between text-sm">
            <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
              ₹{latestMonth.expense.toLocaleString('en-IN')} spent
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              {budgetRatio}% of ₹{monthlyBudgetInr.toLocaleString('en-IN')} limit · ₹
              {Math.max(0, monthlyBudgetInr - latestMonth.expense).toLocaleString('en-IN')} remaining
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              style={{ width: `${budgetRatio}%` }}
              className={`h-full rounded-full transition-all duration-300 ${
                budgetRatio > 90
                  ? 'bg-rose-500'
                  : budgetRatio > 75
                  ? 'bg-amber-500'
                  : 'bg-emerald-500'
              }`}
            />
          </div>
        </div>
      </section>

      {/* Interactive Transaction History Table */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Unified Transaction Ledger
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {filteredTransactions.length} records matching current filters
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search payee or ref..."
                className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as 'All' | TransactionCategory)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-700 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <div className="flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              {(['all', 'credit', 'debit'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTypeFilter(t)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium capitalize ${
                    typeFilter === t
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
          </div>
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              No transactions match your filter
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setCategoryFilter('All');
                setTypeFilter('all');
              }}
              className="mt-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-5">Transaction</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Reference</th>
                  <th className="py-3 px-4">Date &amp; Time</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-5 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                {filteredTransactions.map((txn) => (
                  <tr
                    key={txn.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3.5 px-5">
                      <p className="font-semibold text-slate-900 dark:text-white">{txn.title}</p>
                      <p className="text-slate-500 dark:text-slate-400 mt-0.5">{txn.counterparty}</p>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {txn.category}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {txn.reference}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {txn.date}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                        {txn.status}
                      </span>
                    </td>
                    <td
                      className={`py-3.5 px-5 text-right font-mono font-semibold whitespace-nowrap tabular-nums ${
                        txn.type === 'credit'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {txn.type === 'credit' ? '+' : '-'}
                      {txn.currency === 'USD' ? '$' : '₹'}
                      {txn.amount.toLocaleString(txn.currency === 'USD' ? 'en-US' : 'en-IN', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
