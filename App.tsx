import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { DataProvider } from './context/DataContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import Billing from './pages/Billing';
import Parties from './pages/Parties';
import Invoices from './pages/Invoices';
import Payments from './pages/Payments';

const App = () => {
  return (
    <DataProvider>
      <HashRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/billing" element={<Billing />} />
            <Route path="/inventory" element={<Inventory />} />
            <Route path="/parties" element={<Parties />} />
            <Route path="/payments" element={<Payments />} />
            <Route path="/invoices" element={<Invoices />} />
            {/* Placeholders for routes not fully detailed in this constrained response but linked in sidebar */}
            <Route path="/expenses" element={<div className="p-8 text-center text-gray-500">Expenses Module Placeholder</div>} />
            <Route path="/reports" element={<div className="p-8 text-center text-gray-500">Reports Module Placeholder</div>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </HashRouter>
    </DataProvider>
  );
};

export default App;