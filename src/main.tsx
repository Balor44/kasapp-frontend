import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import KasappLanding from './Kasapp2Landing';
import PaymentSuccess from './PaymentSuccess';
import './index.css';


ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <HashRouter>
      <Routes>
        <Route path="/" element={<KasappLanding />} />
        <Route path="/success" element={<PaymentSuccess />} />
        {/* never render a blank page for unknown hash routes */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  </React.StrictMode>
);


