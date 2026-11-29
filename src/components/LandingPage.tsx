import React, { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Check,
  Globe2,
  Landmark,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { useSmitra } from '../context/SmitraContext';
import { HERO_IMAGE } from '../data/seedData';
import { Navbar } from './Navbar';
import { ServiceEcosystem } from './ServiceEcosystem';
import { RoutePath } from '../types/smitra';

export const LandingPage: React.FC = () => {
  const { navigate, wallets, properties, addToast } = useSmitra();
  const [previewTab, setPreviewTab] = useState<'banking' | 'property' | 'global'>('banking');
  const [partnerForm, setPartnerForm] = useState({
    name: '',
    phone: '',
    track: 'Real Estate Executive',
    city: '',
  });
  const [partnerSubmitted, setPartnerSubmitted] = useState(false);

  const quickLaunchItems: { label: string; route: RoutePath }[] = [
    { label: 'UPI & DMT Transfer', route: '/app/payments' },
    { label: 'AePS / mATM Desk', route: '/app/payments' },
    { label: 'Travel & PAN', route: '/app/payments' },
    { label: 'Verified Plots & Villas', route: '/app/property' },
    { label: 'USD / AED Remittance', route: '/app/global' },
  ];

  const handlePartnerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!partnerForm.name.trim() || partnerForm.phone.trim().length < 8) {
      addToast('Complete Partner Form', 'Please enter your name and a valid 10-digit phone number.', 'warning');
      return;
    }
    setPartnerSubmitted(true);
    addToast(
      'Partner Request Logged',
      `Our ${partnerForm.track} onboarding desk will reach out within 24 hours.`
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-slate-950 text-white">
          <div className="max-w-7xl mx-auto px-6 py-16 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              {/* Left Narrative Column */}
              <div className="lg:col-span-7 flex flex-col justify-center">
                <p className="text-sm font-medium text-emerald-400 mb-4 tracking-wide">
                  India &amp; Global Cross-Border Super-Platform · ISO 27001 &amp; RERA Aligned
                </p>

                <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.35rem] font-extrabold tracking-tight leading-[1.08] text-white text-balance max-w-2xl">
                  One Super-Platform for Banking, Payments, Property &amp; Digital Growth
                </h1>

                <p className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                  SMitra unifies INR Neo-Banking, AePS/DMT retail counters, travel &amp; PAN utilities,
                  verified real estate ventures, cross-border USD wallets, and AI marketing workflows
                  in a single operating console.
                </p>

                {/* Primary & Secondary CTAs */}
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => navigate('/app')}
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                  >
                    Open SMitra Super-App
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/app/property')}
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-lg border border-slate-700 hover:border-slate-500 text-slate-200 hover:text-white text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    Browse Verified Ventures
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Quick Launch Service Controls */}
                <div className="mt-8 pt-6 border-t border-slate-800/90">
                  <p className="text-xs font-medium text-slate-400 mb-3">
                    Direct launch into dashboard modules:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {quickLaunchItems.map((item) => (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => navigate(item.route)}
                        className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap shrink-0"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Visual Backdrop + Interactive Live App Preview */}
              <div className="lg:col-span-5 flex flex-col justify-between gap-5">
                <div className="relative rounded-xl overflow-hidden border border-slate-800 bg-slate-900 aspect-[16/9]">
                  <img
                    src={HERO_IMAGE}
                    alt="SMitra financial and real estate headquarters atrium"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent" />
                  <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-4">
                    <div>
                      <p className="text-xs text-slate-300">SMitra Unified Console</p>
                      <p className="text-sm font-semibold text-white">
                        Bengaluru HQ · Pan-India &amp; Global Corridors
                      </p>
                    </div>
                    <span className="text-xs font-mono text-emerald-400 whitespace-nowrap">
                      NPCI · RERA · LRS
                    </span>
                  </div>
                </div>

                {/* Interactive Live App Preview Card */}
                <div className="rounded-xl border border-slate-800 bg-slate-900/95 p-5">
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <span className="text-xs font-semibold text-slate-300">
                      Interactive App Snapshot
                    </span>
                    <div className="flex items-center gap-1 p-1 bg-slate-950 rounded-lg border border-slate-800">
                      {(['banking', 'property', 'global'] as const).map((tab) => (
                        <button
                          key={tab}
                          type="button"
                          onClick={() => setPreviewTab(tab)}
                          className={`px-2.5 py-1 rounded text-xs font-medium capitalize transition-colors ${
                            previewTab === tab
                              ? 'bg-indigo-600 text-white'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {tab}
                        </button>
                      ))}
                    </div>
                  </div>

                  {previewTab === 'banking' && (
                    <div className="space-y-3">
                      <div className="flex items-baseline justify-between">
                        <span className="text-xs text-slate-400">INR Neo-Bank Balance</span>
                        <span className="font-mono text-xl font-bold text-white tabular-nums">
                          ₹{wallets.inr.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-800">
                        <span>Agent Commission Earned</span>
                        <span className="font-mono text-emerald-400 tabular-nums">
                          +₹{wallets.commissionInr.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                  )}

                  {previewTab === 'property' && (
                    <div className="space-y-3">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-xs text-slate-400">Featured Venture</span>
                        <span className="text-sm font-semibold text-amber-400 truncate">
                          {properties[0]?.title}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-800">
                        <span>{properties[0]?.city} · RERA Verified</span>
                        <span className="font-mono text-white tabular-nums">
                          {properties[0]?.priceDisplay}
                        </span>
                      </div>
                    </div>
                  )}

                  {previewTab === 'global' && (
                    <div className="space-y-3">
                      <div className="flex items-baseline justify-between">
                        <span className="text-xs text-slate-400">Global Multi-Currency Wallet</span>
                        <span className="font-mono text-xl font-bold text-white tabular-nums">
                          ${wallets.globalUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-800">
                        <span>Live USD / INR Reference</span>
                        <span className="font-mono text-emerald-400 tabular-nums">1 USD = ₹84.18</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 4-Column Proof Strip */}
            <div className="mt-14 pt-10 border-t border-slate-800 grid grid-cols-2 lg:grid-cols-4 gap-8">
              <div>
                <p className="font-mono text-2xl sm:text-3xl font-bold text-white tabular-nums">
                  ₹1,480 Cr+
                </p>
                <p className="mt-1 text-xs sm:text-sm text-slate-400">
                  Annualized DMT, AePS &amp; UPI Settlement Volume
                </p>
              </div>
              <div>
                <p className="font-mono text-2xl sm:text-3xl font-bold text-white tabular-nums">
                  42,000+
                </p>
                <p className="mt-1 text-xs sm:text-sm text-slate-400">
                  Active Retail Banking &amp; Travel Merchants
                </p>
              </div>
              <div>
                <p className="font-mono text-2xl sm:text-3xl font-bold text-amber-400 tabular-nums">
                  180+
                </p>
                <p className="mt-1 text-xs sm:text-sm text-slate-400">
                  Verified Open Plots, Villas &amp; Farmland Ventures
                </p>
              </div>
              <div>
                <p className="font-mono text-2xl sm:text-3xl font-bold text-emerald-400 tabular-nums">
                  28
                </p>
                <p className="mt-1 text-xs sm:text-sm text-slate-400">
                  Global Remittance &amp; Multi-Currency Corridors
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Service Ecosystem Grid */}
        <ServiceEcosystem />

        {/* Featured Property & Real Estate Ventures Showcase */}
        <section
          id="ecosystem-property-showcase"
          className="py-20 lg:py-24 bg-slate-50 dark:bg-slate-900/40 border-t border-slate-200/80 dark:border-slate-800"
        >
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10">
              <div>
                <p className="text-sm font-semibold text-amber-600 dark:text-amber-400 mb-2">
                  Real Estate Marketplace &amp; Venture Showcase
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
                  Verified plots, gated villas, apartments &amp; managed farmlands
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('/app/property')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold text-slate-900 dark:text-white hover:border-indigo-500 transition-colors whitespace-nowrap shrink-0"
              >
                Open Full Catalog &amp; CRM
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {properties.slice(0, 4).map((prop) => (
                <article
                  key={prop.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[4/3] bg-slate-200 dark:bg-slate-800 relative overflow-hidden">
                      {prop.imageUrl ? (
                        <img
                          src={prop.imageUrl}
                          alt={prop.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-400">
                          <Building2 className="w-10 h-10" />
                        </div>
                      )}
                    </div>
                    <div className="p-5">
                      <p className="text-xs text-slate-500 dark:text-slate-400 mb-1.5">
                        {prop.category} · {prop.city}
                      </p>
                      <h3 className="font-display text-base font-bold text-slate-900 dark:text-white leading-snug mb-2">
                        {prop.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400">{prop.area}</p>
                    </div>
                  </div>
                  <div className="px-5 py-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                    <span className="font-mono text-base font-bold text-slate-900 dark:text-white tabular-nums">
                      {prop.priceDisplay}
                    </span>
                    <button
                      type="button"
                      onClick={() => navigate('/app/property')}
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap"
                    >
                      View &amp; Inquire
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Partner & Career Callout Banner */}
        <section
          id="careers-banner"
          className="py-20 lg:py-24 bg-white dark:bg-slate-950 border-t border-slate-200/80 dark:border-slate-800"
        >
          <div className="max-w-7xl mx-auto px-6">
            <div className="rounded-2xl bg-slate-900 dark:bg-slate-900 border border-slate-800 text-white p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7">
                <p className="text-sm font-semibold text-amber-400 mb-3">
                  Partnerships &amp; Career Network
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance mb-4">
                  Build your FinTech retail counter, real estate team, or corporate career with SMitra
                </h2>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed mb-6 max-w-2xl">
                  Whether you are a Real Estate Executive closing plotted ventures, a Team Leader
                  scaling regional distribution, a retail merchant offering AePS &amp; travel tickets, or
                  a digital specialist—our platform provides live CRM, instant payouts, and verified inventory.
                </p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-200 mb-8">
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>1.5% to 3.5% tiered property commissions</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Instant AePS, DMT &amp; IRCTC agent margins</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Dedicated AI &amp; video ad creative support</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Full-time openings across 4 Indian hubs</span>
                  </li>
                </ul>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => navigate('/app/growth')}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-bold transition-colors whitespace-nowrap"
                  >
                    View Open Jobs &amp; Apply
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/app/property')}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-slate-700 hover:border-slate-500 text-white text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    Open Team Marketing CRM
                  </button>
                </div>
              </div>

              {/* Partner Onboarding Form */}
              <div className="lg:col-span-5 rounded-xl bg-slate-950 border border-slate-800 p-6">
                <h3 className="font-display text-lg font-bold text-white mb-1">
                  Request Partner or Career Callback
                </h3>
                <p className="text-xs text-slate-400 mb-5">
                  Connect directly with SMitra onboarding in Hyderabad, Bengaluru, or Pune.
                </p>

                {partnerSubmitted ? (
                  <div className="py-8 text-center space-y-3">
                    <ShieldCheck className="w-10 h-10 text-emerald-400 mx-auto" />
                    <p className="text-base font-semibold text-white">Request Confirmed</p>
                    <p className="text-xs text-slate-400">
                      Registered for {partnerForm.name} ({partnerForm.track}).
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setPartnerSubmitted(false);
                        setPartnerForm({ name: '', phone: '', track: 'Real Estate Executive', city: '' });
                      }}
                      className="text-xs font-semibold text-indigo-400 hover:underline"
                    >
                      Submit another inquiry
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handlePartnerSubmit} className="space-y-3.5">
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1">
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={partnerForm.name}
                        onChange={(e) => setPartnerForm({ ...partnerForm, name: e.target.value })}
                        placeholder="e.g. Karthikeya Varma"
                        className="w-full px-3.5 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">
                          Mobile Number
                        </label>
                        <input
                          type="tel"
                          required
                          value={partnerForm.phone}
                          onChange={(e) => setPartnerForm({ ...partnerForm, phone: e.target.value })}
                          placeholder="+91 98490 00000"
                          className="w-full px-3.5 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">
                          City
                        </label>
                        <input
                          type="text"
                          value={partnerForm.city}
                          onChange={(e) => setPartnerForm({ ...partnerForm, city: e.target.value })}
                          placeholder="Hyderabad"
                          className="w-full px-3.5 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1">
                        Partnership / Role Track
                      </label>
                      <select
                        value={partnerForm.track}
                        onChange={(e) => setPartnerForm({ ...partnerForm, track: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
                      >
                        <option>Real Estate Executive</option>
                        <option>Team Leader / Channel Partner</option>
                        <option>FinTech AePS &amp; Travel Merchant</option>
                        <option>Digital &amp; Video Marketing Role</option>
                      </select>
                    </div>
                    <button
                      type="submit"
                      className="w-full py-2.5 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-colors"
                    >
                      Submit Onboarding Request
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Structured Multi-Column Footer */}
      <footer className="bg-slate-950 text-slate-400 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-6 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10">
          <div className="lg:col-span-2 space-y-4">
            <span className="font-display text-xl font-bold text-white block">SMitra</span>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              One Super-Platform for Banking, Payments, Property &amp; Digital Growth. Built for retail
              customers, FinTech agents, real estate teams, and cross-border businesses.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <Landmark className="w-3.5 h-3.5 text-emerald-400" />
                NPCI &amp; BBPS Partner Rails
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
                ISO 27001 · RERA Verified
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Globe2 className="w-3.5 h-3.5 text-amber-400" />
                LRS Compliant FX
              </span>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-white mb-4">Banking &amp; Payments</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button onClick={() => navigate('/app')} className="hover:text-white transition-colors">
                  Neo-Bank Wallets
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate('/app/payments')}
                  className="hover:text-white transition-colors"
                >
                  AePS, DMT &amp; mATM
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate('/app/payments')}
                  className="hover:text-white transition-colors"
                >
                  UPI QR &amp; Credit Cards
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate('/app/global')}
                  className="hover:text-white transition-colors"
                >
                  Global Multi-Currency
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-white mb-4">Property &amp; Travel</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  onClick={() => navigate('/app/property')}
                  className="hover:text-white transition-colors"
                >
                  Open Plots &amp; Ventures
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate('/app/property')}
                  className="hover:text-white transition-colors"
                >
                  Villas &amp; Farm Lands
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate('/app/property')}
                  className="hover:text-white transition-colors"
                >
                  Executive &amp; Team CRM
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate('/app/payments')}
                  className="hover:text-white transition-colors"
                >
                  Flights, IRCTC &amp; PAN
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-white mb-4">Growth &amp; Contact</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  onClick={() => navigate('/app/growth')}
                  className="hover:text-white transition-colors"
                >
                  AI &amp; Video Ad Studio
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate('/app/growth')}
                  className="hover:text-white transition-colors"
                >
                  Careers &amp; Open Roles
                </button>
              </li>
              <li className="text-xs pt-2 text-slate-400">
                desk@smitra.in · +91 80 4812 9400
              </li>
              <li className="text-xs text-slate-500">
                HSR Layout Sector 2, Bengaluru 560102
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-900 px-6 py-5 max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <span>© {new Date().getFullYear()} SMitra Technologies Pvt. Ltd. All rights reserved.</span>
          <button
            type="button"
            onClick={() => navigate('/app')}
            className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white font-medium"
          >
            <Wallet className="w-3.5 h-3.5" />
            Launch Dashboard
          </button>
        </div>
      </footer>
    </div>
  );
};
