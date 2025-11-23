import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { Invoice } from '../types';
import { Eye, Trash2, Printer, Search } from 'lucide-react';
import InvoicePrint from './InvoicePrint';

const Invoices = () => {
  const { invoices, deleteInvoice } = useData();
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [printMode, setPrintMode] = useState(false);
  const [search, setSearch] = useState('');

  const filteredInvoices = invoices.filter(inv => 
    inv.invoiceNumber.toLowerCase().includes(search.toLowerCase()) || 
    inv.partyName.toLowerCase().includes(search.toLowerCase())
  );

  const handlePrint = (inv: Invoice) => {
    setSelectedInvoice(inv);
    setPrintMode(true);
    // Short delay to allow render then print
    setTimeout(() => {
      window.print();
      setPrintMode(false);
      setSelectedInvoice(null);
    }, 100);
  };

  if (printMode && selectedInvoice) {
    return <InvoicePrint invoice={selectedInvoice} />;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Sales History</h2>
        <div className="relative">
          <Search className="absolute left-3 top-2.5 text-gray-400 w-4 h-4" />
          <input 
            type="text" 
            placeholder="Search Invoice..." 
            className="pl-9 pr-4 py-2 border rounded-lg text-sm"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-700 uppercase text-xs">
            <tr>
              <th className="px-6 py-3">Date</th>
              <th className="px-6 py-3">Invoice #</th>
              <th className="px-6 py-3">Party</th>
              <th className="px-6 py-3">Amount</th>
              <th className="px-6 py-3">Mode</th>
              <th className="px-6 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredInvoices.map(inv => (
              <tr key={inv.id} className="border-b hover:bg-gray-50">
                <td className="px-6 py-4">{new Date(inv.date).toLocaleDateString()}</td>
                <td className="px-6 py-4 font-medium">{inv.invoiceNumber}</td>
                <td className="px-6 py-4">{inv.partyName}</td>
                <td className="px-6 py-4 font-bold">₹{inv.grandTotal.toFixed(2)}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded text-xs ${inv.paymentMode === 'UPI' ? 'bg-indigo-100 text-indigo-700' : 'bg-gray-100 text-gray-700'}`}>
                    {inv.paymentMode}
                  </span>
                </td>
                <td className="px-6 py-4 text-right space-x-2">
                  <button onClick={() => handlePrint(inv)} className="text-gray-600 hover:text-blue-600">
                    <Printer className="w-4 h-4" />
                  </button>
                  <button onClick={() => deleteInvoice(inv.id)} className="text-gray-400 hover:text-red-600">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredInvoices.length === 0 && <p className="p-8 text-center text-gray-500">No invoices found.</p>}
      </div>
    </div>
  );
};

export default Invoices;