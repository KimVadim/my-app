import React, { useState } from 'react';
import { Opportunity } from './Opportunity.tsx';
import { Storage } from './Storage.tsx';
import { AddFloatButton } from '../components/AddFloatButton.tsx';
import { AddPaymentModal } from '../components/AddPaymentModal.tsx';
import { AddOpportunityModal } from '../components/AddOpportunityModal.tsx';

interface HomePageProps {
  view: string;
}

export const HomePage: React.FC<HomePageProps> = ({view}) => {
  const [isAddOpty, setIsAddOpty] = useState(false);
  const [isAddPayment, setIsAddPayment] = useState(false);
  const [loading, setLoading] = React.useState<boolean>(false);

  return (
    <>
      <div style={{ padding: 5, display: 'flex', justifyContent: 'center' }}>
        {view === 'Opportunity' && <Opportunity />}
        {view === 'Storage' && <Storage />}
        <AddFloatButton
          setIsAddOpty={setIsAddOpty}
          setIsAddPayment={setIsAddPayment}
        />
        {isAddOpty && <AddOpportunityModal
          setIsAddOpty={setIsAddOpty} isAddOpty={isAddOpty}
          setLoading={setLoading} loading={loading} view={view}
        />}
        {isAddPayment && <AddPaymentModal
          setIsAddPayment={setIsAddPayment} isAddPayment={isAddPayment}
          setLoading={setLoading} loading={loading} view={view}
        />}
      </div>
    </>
  );
}

export default HomePage;
