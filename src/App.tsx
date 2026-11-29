import React from 'react';
import { SmitraProvider, useSmitra } from './context/SmitraContext';
import { AppSidebar } from './components/AppSidebar';
import { GlobalTransfer } from './components/GlobalTransfer';
import { LandingPage } from './components/LandingPage';
import { MarketingJobs } from './components/MarketingJobs';
import { OverviewDashboard } from './components/OverviewDashboard';
import { PaymentHub } from './components/PaymentHub';
import { PropertyCRM } from './components/PropertyCRM';
import { ToastContainer } from './components/ToastContainer';

const SmitraRouter: React.FC = () => {
  const { route } = useSmitra();

  if (route === '/') {
    return <LandingPage />;
  }

  return (
    <AppSidebar>
      {route === '/app' && <OverviewDashboard />}
      {route === '/app/payments' && <PaymentHub />}
      {route === '/app/global' && <GlobalTransfer />}
      {route === '/app/property' && <PropertyCRM />}
      {route === '/app/growth' && <MarketingJobs />}
    </AppSidebar>
  );
};

export default function App() {
  return (
    <SmitraProvider>
      <SmitraRouter />
      <ToastContainer />
    </SmitraProvider>
  );
}
