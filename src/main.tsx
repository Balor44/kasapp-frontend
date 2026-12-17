import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import KasappLanding from './Kasapp2Landing';
import PaymentSuccess from './PaymentSuccess';
import BillsPage from './BillsPage';
import SupportWidget from './SupportWidget';
import './index.css';


ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <HashRouter>
      <Routes>
        <Route path="/" element={<KasappLanding />} />
        <Route path="/success" element={<PaymentSuccess />} />
        <Route path="/bills" element={<BillsPage />} />
        {/* never render a blank page for unknown hash routes */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <SupportWidget />
    </HashRouter>
  </React.StrictMode>
);


