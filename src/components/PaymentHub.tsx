import React, { useMemo, useState } from 'react';
import {
  Building,
  CheckCircle2,
  Copy,
  CreditCard,
  FileCheck2,
  Fingerprint,
  Plane,
  QrCode,
  Send,
  TrainFront,
  Bus,
  Hotel,
} from 'lucide-react';
import { useSmitra } from '../context/SmitraContext';

type PaymentTab = 'upi' | 'dmt' | 'card' | 'aeps' | 'pan' | 'travel';
type TravelMode = 'Flights' | 'Trains (IRCTC)' | 'Buses' | 'Hotels';

function generateQrMatrix(seedText: string): boolean[][] {
  const size = 21;
  const grid: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

  const drawFinder = (r0: number, c0: number) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const isInner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[r0 + r][c0 + c] = isBorder || isInner;
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inTopLeft = r < 8 && c < 8;
      const inTopRight = r < 8 && c >= size - 8;
      const inBottomLeft = r >= size - 8 && c < 8;
      if (inTopLeft || inTopRight || inBottomLeft) continue;
      hash = Math.imul(hash ^ (r * 31 + c * 17), 16777619);
      grid[r][c] = (hash & 3) !== 0;
    }
  }
  return grid;
}

const TRAVEL_INVENTORY: Record<
  TravelMode,
  { id: string; provider: string; route: string; timing: string; fareInr: number }[]
> = {
  Flights: [
    { id: 'FLT-6E412', provider: 'IndiGo 6E-412', route: 'BLR → HYD', timing: '07:15 – 08:30 · Non-stop', fareInr: 4680 },
    { id: 'FLT-AI804', provider: 'Air India AI-804', route: 'DEL → BOM', timing: '11:40 – 13:55 · Non-stop', fareInr: 6250 },
    { id: 'FLT-UK821', provider: 'Air India Express', route: 'HYD → DXB', timing: '20:10 – 22:45 · Direct', fareInr: 14890 },
  ],
  'Trains (IRCTC)': [
    { id: 'TRN-20702', provider: 'Vande Bharat Express 20702', route: 'SC → TPTY', timing: '06:00 – 14:30 · CC Chair Car', fareInr: 1620 },
    { id: 'TRN-12786', provider: 'Kacheguda SF 12786', route: 'SBC → KCG', timing: '18:20 – 05:40 · 2A Sleeper', fareInr: 1440 },
    { id: 'TRN-12952', provider: 'Mumbai Rajdhani 12952', route: 'NDLS → MMCT', timing: '16:55 – 08:35 · 2A AC', fareInr: 2980 },
  ],
  Buses: [
    { id: 'BUS-OR101', provider: 'Orange Travels Volvo 9600', route: 'Hyderabad → Bengaluru', timing: '22:00 – 06:30 · AC Sleeper', fareInr: 1390 },
    { id: 'BUS-IN204', provider: 'IntrCity SmartBus', route: 'Pune → Mumbai', timing: '08:30 – 12:15 · AC Seater', fareInr: 650 },
  ],
  Hotels: [
    { id: 'HTL-TAJ01', provider: 'Lemon Tree Premier HITEC', route: 'Hyderabad · 1 Night', timing: 'Deluxe King · Breakfast Included', fareInr: 6400 },
    { id: 'HTL-IBI02', provider: 'Ibis Bengaluru Tech Park', route: 'Bengaluru · 1 Night', timing: 'Business Twin · Free Cancellation', fareInr: 4950 },
  ],
};

export const PaymentHub: React.FC = () => {
  const { wallets, recordTransaction, addToast } = useSmitra();
  const [activeTab, setActiveTab] = useState<PaymentTab>('upi');

  // UPI QR State
  const [upiAmount, setUpiAmount] = useState('2500');
  const [upiNote, setUpiNote] = useState('SMitra Retail Settlement');
  const merchantVpa = 'smitra.merchant@icici';
  const upiString = `upi://pay?pa=${merchantVpa}&pn=SMitra&am=${upiAmount || '0'}&cu=INR&tn=${encodeURIComponent(
    upiNote
  )}`;
  const qrMatrix = useMemo(() => generateQrMatrix(upiString), [upiString]);

  // DMT State
  const [dmtForm, setDmtForm] = useState({
    beneficiary: 'Srinivas Hardware & Traders',
    accountNo: '50200048192044',
    ifsc: 'HDFC0001420',
    mode: 'IMPS',
    amount: '15000',
  });

  // Credit Card State
  const [cardForm, setCardForm] = useState({
    issuer: 'HDFC Regalia Gold (•4912)',
    cardLast4: '4912',
    amount: '12400',
  });

  // AePS / mATM State
  const [aepsForm, setAepsForm] = useState({
    service: 'Cash Withdrawal',
    aadhaarLast4: '7821',
    device: 'Mantra MFS100 Biometric',
    amount: '5000',
    bank: 'State Bank of India',
  });
  const [aepsResult, setAepsResult] = useState<string | null>(null);

  // PAN Card State
  const [panForm, setPanForm] = useState({
    requestType: 'New PAN (Form 49A)',
    applicantName: '',
    dob: '1994-06-15',
    mobile: '',
    mode: 'Aadhaar e-KYC Paperless',
  });
  const [panAck, setPanAck] = useState<string | null>(null);

  // Travel State
  const [travelMode, setTravelMode] = useState<TravelMode>('Flights');
  const [travelSearch, setTravelSearch] = useState('');

  const handleCopyVpa = () => {
    navigator.clipboard?.writeText(merchantVpa).catch(() => {});
    addToast('UPI ID Copied', `${merchantVpa} copied to clipboard.`, 'info');
  };

  const handleSimulateQrReceipt = () => {
    const amt = Number(upiAmount);
    if (!Number.isFinite(amt) || amt <= 0) {
      addToast('Invalid Amount', 'Enter a positive INR amount for QR payment.', 'warning');
      return;
    }
    recordTransaction({
      title: `UPI QR Received — ${upiNote || 'Merchant Collection'}`,
      counterparty: 'Customer UPI App',
      category: 'UPI & QR',
      type: 'credit',
      amount: amt,
      currency: 'INR',
      walletTarget: 'inr',
    });
    addToast('UPI Payment Received', `₹${amt.toLocaleString('en-IN')} settled instantly.`);
  };

  const handleDmtSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(dmtForm.amount);
    if (!Number.isFinite(amt) || amt <= 0) return;
    const fee = dmtForm.mode === 'IMPS' ? 10 : 0;
    const ok = recordTransaction({
      title: `DMT ${dmtForm.mode} — ${dmtForm.beneficiary}`,
      counterparty: `${dmtForm.ifsc} ·• ${dmtForm.accountNo.slice(-4)}`,
      category: 'Banking & DMT',
      type: 'debit',
      amount: amt + fee,
      currency: 'INR',
      walletTarget: 'inr',
    });
    if (ok) {
      addToast(
        'DMT Transfer Settled',
        `₹${amt.toLocaleString('en-IN')} sent via ${dmtForm.mode} (Fee ₹${fee}).`
      );
    }
  };

  const handleCardPay = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(cardForm.amount);
    if (!Number.isFinite(amt) || amt <= 0) return;
    const ok = recordTransaction({
      title: `Credit Card Bill — ${cardForm.issuer}`,
      counterparty: `BBPS Card •${cardForm.cardLast4}`,
      category: 'Credit Card',
      type: 'debit',
      amount: amt,
      currency: 'INR',
      walletTarget: 'inr',
    });
    if (ok) {
      addToast('Credit Card Bill Paid', `₹${amt.toLocaleString('en-IN')} settled via BBPS.`);
    }
  };

  const handleAepsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(aepsForm.amount);
    if (aepsForm.service === 'Balance Enquiry') {
      setAepsResult(`Available Customer Balance (${aepsForm.bank} ·• ${aepsForm.aadhaarLast4}): ₹34,820.40`);
      addToast('AePS Balance Verified', 'Biometric authentication succeeded.', 'info');
      return;
    }
    if (!Number.isFinite(amt) || amt <= 0) return;
    const commission = Math.round(amt * 0.0035 * 100) / 100;
    recordTransaction({
      title: `AePS ${aepsForm.service} (${aepsForm.bank})`,
      counterparty: `Aadhaar •••• ${aepsForm.aadhaarLast4} · ${aepsForm.device}`,
      category: 'AePS / mATM',
      type: 'credit',
      amount: amt,
      currency: 'INR',
      walletTarget: 'inr',
    });
    recordTransaction({
      title: `AePS Agent Margin (0.35%)`,
      counterparty: `NPCI AePS Settlement`,
      category: 'AePS / mATM',
      type: 'credit',
      amount: commission,
      currency: 'INR',
      walletTarget: 'commission',
    });
    setAepsResult(
      `${aepsForm.service} of ₹${amt.toLocaleString('en-IN')} approved. Agent margin ₹${commission} credited to Commission Wallet.`
    );
    addToast('AePS Transaction Approved', `₹${amt.toLocaleString('en-IN')} settled + ₹${commission} margin.`);
  };

  const handlePanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!panForm.applicantName.trim() || panForm.mobile.trim().length < 8) {
      addToast('Incomplete PAN Form', 'Enter applicant name and 10-digit mobile number.', 'warning');
      return;
    }
    const ok = recordTransaction({
      title: `${panForm.requestType} — ${panForm.applicantName}`,
      counterparty: 'NSDL / Protean e-Gov',
      category: 'PAN & Utility',
      type: 'debit',
      amount: 107,
      currency: 'INR',
      walletTarget: 'inr',
    });
    if (ok) {
      const ack = `NSDL-${Date.now().toString().slice(-8)}`;
      setPanAck(ack);
      addToast('PAN Application Submitted', `Acknowledgement ${ack} generated.`);
    }
  };

  const handleBookTravel = (item: { provider: string; route: string; fareInr: number }) => {
    const ok = recordTransaction({
      title: `${travelMode}: ${item.provider} (${item.route})`,
      counterparty: 'SMitra Travel Desk',
      category: 'Travel & Hotel',
      type: 'debit',
      amount: item.fareInr,
      currency: 'INR',
      walletTarget: 'inr',
    });
    if (ok) {
      const pnr = `SM${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
      addToast('Booking Confirmed', `PNR ${pnr} issued for ${item.provider}.`);
    }
  };

  const tabs: { id: PaymentTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'upi', label: 'UPI QR Generator', icon: QrCode },
    { id: 'dmt', label: 'DMT / Bank Transfer', icon: Send },
    { id: 'card', label: 'Credit Card Bill', icon: CreditCard },
    { id: 'aeps', label: 'AePS & mATM', icon: Fingerprint },
    { id: 'pan', label: 'PAN Card Service', icon: FileCheck2 },
    { id: 'travel', label: 'Travel & Hotels', icon: Plane },
  ];

  const filteredTravel = TRAVEL_INVENTORY[travelMode].filter((item) => {
    if (!travelSearch.trim()) return true;
    const q = travelSearch.toLowerCase();
    return item.provider.toLowerCase().includes(q) || item.route.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Payments, Agent Rails &amp; Citizen Utilities
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            All settlements post live to your INR Neo-Bank balance (₹
            {wallets.inr.toLocaleString('en-IN', { minimumFractionDigits: 2 })})
          </p>
        </div>
      </div>

      {/* Segmented Module Tabs */}
      <div className="flex items-center gap-1.5 p-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 1. UPI QR Generator */}
      {activeTab === 'upi' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Dynamic Merchant UPI QR Generator
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Generate an amount-locked NPCI UPI QR code for instant zero-MDR retail collections
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  Collection Amount (INR)
                </label>
                <input
                  type="number"
                  min="1"
                  value={upiAmount}
                  onChange={(e) => setUpiAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  Payment Note / Invoice ID
                </label>
                <input
                  type="text"
                  value={upiNote}
                  onChange={(e) => setUpiNote(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
                />
              </div>
            </div>

            <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs text-slate-500 dark:text-slate-400">Assigned Merchant VPA</p>
                <p className="font-mono text-sm font-semibold text-slate-900 dark:text-white truncate">
                  {merchantVpa}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyVpa}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-white dark:hover:bg-slate-900 shrink-0"
              >
                <Copy className="w-3.5 h-3.5" />
                Copy VPA
              </button>
            </div>

            <button
              type="button"
              onClick={handleSimulateQrReceipt}
              className="px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors"
            >
              Simulate Incoming QR Payment (₹{Number(upiAmount || 0).toLocaleString('en-IN')})
            </button>
          </div>

          <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col items-center justify-center text-center">
            <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-sm">
              <svg
                viewBox="0 0 21 21"
                className="w-44 h-44 text-slate-900"
                role="img"
                aria-label="Dynamic UPI Payment QR Code"
              >
                <rect width="21" height="21" fill="#ffffff" />
                {qrMatrix.map((row, rIdx) =>
                  row.map((cell, cIdx) =>
                    cell ? (
                      <rect
                        key={`${rIdx}-${cIdx}`}
                        x={cIdx}
                        y={rIdx}
                        width="1"
                        height="1"
                        fill="#0f172a"
                      />
                    ) : null
                  )
                )}
              </svg>
            </div>
            <p className="mt-4 font-mono text-lg font-bold text-slate-900 dark:text-white tabular-nums">
              ₹{Number(upiAmount || 0).toLocaleString('en-IN')}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Scan with GPay, PhonePe, Paytm, or BHIM
            </p>
          </div>
        </div>
      )}

      {/* 2. DMT / Bank Transfer */}
      {activeTab === 'dmt' && (
        <form
          onSubmit={handleDmtSubmit}
          className="max-w-2xl rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Domestic Money Transfer (DMT / IMPS / NEFT)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Instant bank account payout up to ₹2,00,000 per transaction
              </p>
            </div>
            <Building className="w-5 h-5 text-indigo-600" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Beneficiary Name
              </label>
              <input
                type="text"
                required
                value={dmtForm.beneficiary}
                onChange={(e) => setDmtForm({ ...dmtForm, beneficiary: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Account Number
              </label>
              <input
                type="text"
                required
                value={dmtForm.accountNo}
                onChange={(e) => setDmtForm({ ...dmtForm, accountNo: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                IFSC Code
              </label>
              <input
                type="text"
                required
                value={dmtForm.ifsc}
                onChange={(e) => setDmtForm({ ...dmtForm, ifsc: e.target.value.toUpperCase() })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Transfer Rail
              </label>
              <select
                value={dmtForm.mode}
                onChange={(e) => setDmtForm({ ...dmtForm, mode: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
              >
                <option value="IMPS">IMPS (Instant · ₹10 fee)</option>
                <option value="NEFT">NEFT (Zero fee · 30 min)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Amount (INR)
              </label>
              <input
                type="number"
                min="100"
                required
                value={dmtForm.amount}
                onChange={(e) => setDmtForm({ ...dmtForm, amount: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors"
          >
            Execute Bank Transfer
          </button>
        </form>
      )}

      {/* 3. Credit Card Payment */}
      {activeTab === 'card' && (
        <form
          onSubmit={handleCardPay}
          className="max-w-xl rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
        >
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
            BBPS Credit Card Bill Settlement
          </h3>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Select Saved Card or Issuer
            </label>
            <select
              value={cardForm.issuer}
              onChange={(e) => setCardForm({ ...cardForm, issuer: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
            >
              <option>HDFC Regalia Gold (•4912)</option>
              <option>ICICI Sapphiro Visa (•8830)</option>
              <option>SBI Prime RuPay (•1024)</option>
              <option>Axis Magnus Corporate (•7719)</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Last 4 Digits
              </label>
              <input
                type="text"
                maxLength={4}
                required
                value={cardForm.cardLast4}
                onChange={(e) => setCardForm({ ...cardForm, cardLast4: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Bill Amount (INR)
              </label>
              <input
                type="number"
                min="100"
                required
                value={cardForm.amount}
                onChange={(e) => setCardForm({ ...cardForm, amount: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm"
              />
            </div>
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
          >
            Pay Credit Card Bill
          </button>
        </form>
      )}

      {/* 4. AePS / mATM Simulator */}
      {activeTab === 'aeps' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleAepsSubmit}
            className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
          >
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              AePS &amp; Micro ATM (mATM) Agent Terminal
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Operation Type
                </label>
                <select
                  value={aepsForm.service}
                  onChange={(e) => setAepsForm({ ...aepsForm, service: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
                >
                  <option>Cash Withdrawal</option>
                  <option>mATM Debit Card Cash-Out</option>
                  <option>Balance Enquiry</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Capture Device
                </label>
                <select
                  value={aepsForm.device}
                  onChange={(e) => setAepsForm({ ...aepsForm, device: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
                >
                  <option>Mantra MFS100 Biometric</option>
                  <option>Morpho MSO 1300 E3</option>
                  <option>SMitra Bluetooth mATM Pro</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Customer Bank
                </label>
                <input
                  type="text"
                  required
                  value={aepsForm.bank}
                  onChange={(e) => setAepsForm({ ...aepsForm, bank: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Aadhaar Last 4 Digits
                </label>
                <input
                  type="text"
                  maxLength={4}
                  required
                  value={aepsForm.aadhaarLast4}
                  onChange={(e) => setAepsForm({ ...aepsForm, aadhaarLast4: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm"
                />
              </div>
              {aepsForm.service !== 'Balance Enquiry' && (
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Transaction Amount (INR)
                  </label>
                  <input
                    type="number"
                    min="100"
                    max="10000"
                    step="100"
                    required
                    value={aepsForm.amount}
                    onChange={(e) => setAepsForm({ ...aepsForm, amount: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm"
                  />
                </div>
              )}
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold"
            >
              Authenticate &amp; Process AePS
            </button>
          </form>

          <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-6 flex flex-col justify-between">
            <div>
              <Fingerprint className="w-8 h-8 text-indigo-600 dark:text-indigo-400 mb-3" />
              <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white mb-1">
                Live Terminal Response
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Cash withdrawals settle into your INR Neo-Bank account while your 0.35% agent
                margin posts directly to your Commission Wallet.
              </p>
            </div>
            {aepsResult ? (
              <div className="mt-4 p-4 rounded-lg border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/30 text-xs text-emerald-800 dark:text-emerald-300 font-medium">
                {aepsResult}
              </div>
            ) : (
              <div className="mt-4 p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-xs text-slate-500">
                Awaiting biometric capture or mATM card swipe.
              </div>
            )}
          </div>
        </div>
      )}

      {/* 5. PAN Card Service Form */}
      {activeTab === 'pan' && (
        <form
          onSubmit={handlePanSubmit}
          className="max-w-2xl rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                PAN Card Application &amp; Correction Desk
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Standard government &amp; processing fee: ₹107 per filing
              </p>
            </div>
            <span className="font-mono text-sm font-bold text-slate-900 dark:text-white">₹107</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Service Type
              </label>
              <select
                value={panForm.requestType}
                onChange={(e) => setPanForm({ ...panForm, requestType: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
              >
                <option>New PAN (Form 49A)</option>
                <option>PAN Correction / Name Update</option>
                <option>Instant e-PAN Reprint</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Verification Mode
              </label>
              <select
                value={panForm.mode}
                onChange={(e) => setPanForm({ ...panForm, mode: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
              >
                <option>Aadhaar e-KYC Paperless</option>
                <option>Physical Document Scan</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Applicant Full Name
              </label>
              <input
                type="text"
                required
                placeholder="As per Aadhaar"
                value={panForm.applicantName}
                onChange={(e) => setPanForm({ ...panForm, applicantName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Applicant Mobile
              </label>
              <input
                type="tel"
                required
                placeholder="+91 98490 00000"
                value={panForm.mobile}
                onChange={(e) => setPanForm({ ...panForm, mobile: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
          >
            Submit PAN Filing (₹107)
          </button>

          {panAck && (
            <div className="p-3.5 rounded-lg border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/30 flex items-center gap-2.5 text-xs text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                PAN Request Submitted · Acknowledgement Number: <strong className="font-mono">{panAck}</strong>
              </span>
            </div>
          )}
        </form>
      )}

      {/* 6. Travel & Hotel Search Widget */}
      {activeTab === 'travel' && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800 overflow-x-auto">
              {(
                [
                  { mode: 'Flights', icon: Plane },
                  { mode: 'Trains (IRCTC)', icon: TrainFront },
                  { mode: 'Buses', icon: Bus },
                  { mode: 'Hotels', icon: Hotel },
                ] as { mode: TravelMode; icon: React.ComponentType<{ className?: string }> }[]
              ).map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.mode}
                    type="button"
                    onClick={() => setTravelMode(item.mode)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap ${
                      travelMode === item.mode
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {item.mode}
                  </button>
                );
              })}
            </div>

            <input
              type="search"
              value={travelSearch}
              onChange={(e) => setTravelSearch(e.target.value)}
              placeholder="Filter route or city (e.g. HYD, BLR)..."
              className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs w-full sm:w-64"
            />
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            {filteredTravel.map((item) => (
              <div
                key={item.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
              >
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">{item.provider}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {item.route} · {item.timing}
                  </p>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <span className="font-mono text-base font-bold text-slate-900 dark:text-white tabular-nums">
                    ₹{item.fareInr.toLocaleString('en-IN')}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleBookTravel(item)}
                    className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold whitespace-nowrap"
                  >
                    Book Instant
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
