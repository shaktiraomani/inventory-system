import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { TransactionType, PaymentMode } from '../types';
import { Plus, Search, ArrowUpRight, ArrowDownLeft, Trash2 } from 'lucide-react';

const Payments = () => {
  const { transactions, parties, invoices, recordPayment, deleteTransaction } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    partyId: '',
    amount: '',
    mode: PaymentMode.CASH,
    type: TransactionType.INCOME,
    date: new Date().toISOString().split('T')[0],
    notes: '',
    upiTxnId: '',
    invoiceId: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    recordPayment({
      partyId: formData.partyId,
      amount: Number(formData.amount),
      mode: formData.mode,
      type: formData.type,
      date: new Date(formData.date).toISOString(),
      notes: formData.notes,
      upiTxnId: formData.mode === PaymentMode.UPI ? formData.upiTxnId : undefined,
      invoiceId: formData.invoiceId || undefined
    });
    setIsModalOpen(false);
    // Reset form
    setFormData({
      partyId: '',
      amount: '',
      mode: PaymentMode.CASH,
      type: TransactionType.INCOME,
      date: new Date().toISOString().split('T')[0],
      notes: '',
      upiTxnId: '',
      invoiceId: ''
    });
  };

  const filteredTransactions = transactions.filter(txn => {
    const party = parties.find(p => p.id === txn.partyId)?.name.toLowerCase() || '';
    return party.includes(searchTerm.toLowerCase()) || 
           txn.notes?.toLowerCase().includes(searchTerm.toLowerCase()) ||
           txn.upiTransactionId?.toLowerCase().includes(searchTerm.toLowerCase());
  });

  // Filter invoices for selection (Only show unpaid/partial for selected party)
  const availableInvoices = invoices.filter(inv => 
    inv.partyId === formData.partyId && inv.status !== 'Paid'
  );

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Payments & Transactions</h2>
        <button onClick={() => setIsModalOpen(true)} className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg flex items-center">
          <Plus className="w-4 h-4 mr-2" /> New Transaction
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
           <p className="text-sm text-gray-500">Total Received (Today)</p>
           <h3 className="text-2xl font-bold text-emerald-600">
             ₹{transactions
                .filter(t => t.type === TransactionType.INCOME && new Date(t.date).toDateString() === new Date().toDateString())
                .reduce((sum, t) => sum + t.amount, 0).toFixed(2)}
           </h3>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
           <p className="text-sm text-gray-500">Total Paid (Today)</p>
           <h3 className="text-2xl font-bold text-rose-600">
             ₹{transactions
                .filter(t => t.type === TransactionType.EXPENSE && new Date(t.date).toDateString() === new Date().toDateString())
                .reduce((sum, t) => sum + t.amount, 0).toFixed(2)}
           </h3>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
           <p className="text-sm text-gray-500">UPI Transactions (Today)</p>
           <h3 className="text-2xl font-bold text-indigo-600">
             {transactions.filter(t => t.paymentMode === PaymentMode.UPI && new Date(t.date).toDateString() === new Date().toDateString()).length}
           </h3>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100 bg-gray-50 flex items-center">
          <Search className="w-5 h-5 text-gray-400 mr-2" />
          <input 
            type="text" 
            placeholder="Search by party, notes or UPI ID..." 
            className="bg-transparent border-none focus:ring-0 w-full text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-gray-700 uppercase bg-gray-100">
              <tr>
                <th className="px-6 py-3">Date</th>
                <th className="px-6 py-3">Party</th>
                <th className="px-6 py-3">Type</th>
                <th className="px-6 py-3">Mode</th>
                <th className="px-6 py-3">Details</th>
                <th className="px-6 py-3 text-right">Amount</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredTransactions.map(txn => {
                const partyName = parties.find(p => p.id === txn.partyId)?.name || 'Unknown';
                return (
                  <tr key={txn.id} className="border-b hover:bg-gray-50">
                    <td className="px-6 py-4 text-gray-500">{new Date(txn.date).toLocaleDateString()}</td>
                    <td className="px-6 py-4 font-medium">{partyName}</td>
                    <td className="px-6 py-4">
                      <span className={`flex items-center ${txn.type === TransactionType.INCOME ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {txn.type === TransactionType.INCOME ? <ArrowDownLeft className="w-4 h-4 mr-1" /> : <ArrowUpRight className="w-4 h-4 mr-1" />}
                        {txn.type}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                       <span className={`px-2 py-1 rounded-full text-xs ${txn.paymentMode === PaymentMode.UPI ? 'bg-indigo-100 text-indigo-700' : 'bg-gray-100 text-gray-700'}`}>
                         {txn.paymentMode}
                       </span>
                    </td>
                    <td className="px-6 py-4 text-gray-500 text-xs">
                      {txn.upiTransactionId && <div>UPI: {txn.upiTransactionId}</div>}
                      {txn.notes && <div>{txn.notes}</div>}
                    </td>
                    <td className="px-6 py-4 text-right font-bold text-gray-800">₹{txn.amount.toFixed(2)}</td>
                    <td className="px-6 py-4 text-right">
                       <button onClick={() => deleteTransaction(txn.id)} className="text-red-400 hover:text-red-600">
                         <Trash2 className="w-4 h-4" />
                       </button>
                    </td>
                  </tr>
                );
              })}
              {filteredTransactions.length === 0 && (
                <tr><td colSpan={7} className="text-center py-6 text-gray-500">No transactions found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Payment Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg">
            <h3 className="text-xl font-bold mb-4">Record Payment</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Transaction Type</label>
                  <select 
                    className="mt-1 w-full border rounded p-2"
                    value={formData.type}
                    onChange={e => setFormData({...formData, type: e.target.value as TransactionType})}
                  >
                    <option value={TransactionType.INCOME}>Income (Receive)</option>
                    <option value={TransactionType.EXPENSE}>Expense (Pay)</option>
                  </select>
                </div>
                <div>
                   <label className="block text-sm font-medium text-gray-700">Date</label>
                   <input 
                    type="date" 
                    required 
                    className="mt-1 w-full border rounded p-2"
                    value={formData.date}
                    onChange={e => setFormData({...formData, date: e.target.value})} 
                   />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Party</label>
                <select 
                  required 
                  className="mt-1 w-full border rounded p-2"
                  value={formData.partyId}
                  onChange={e => setFormData({...formData, partyId: e.target.value, invoiceId: ''})}
                >
                  <option value="">Select Party...</option>
                  {parties.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({p.type})</option>
                  ))}
                </select>
              </div>

              {/* Invoice Linking */}
              {formData.partyId && availableInvoices.length > 0 && formData.type === TransactionType.INCOME && (
                 <div>
                    <label className="block text-sm font-medium text-gray-700">Link Invoice (Optional)</label>
                    <select 
                      className="mt-1 w-full border rounded p-2 bg-blue-50"
                      value={formData.invoiceId}
                      onChange={e => {
                        const inv = availableInvoices.find(i => i.id === e.target.value);
                        setFormData({
                          ...formData, 
                          invoiceId: e.target.value,
                          amount: inv ? (inv.grandTotal - inv.paidAmount).toString() : formData.amount
                        });
                      }}
                    >
                      <option value="">-- General Payment --</option>
                      {availableInvoices.map(inv => (
                        <option key={inv.id} value={inv.id}>
                          {inv.invoiceNumber} - Due: ₹{inv.grandTotal - inv.paidAmount}
                        </option>
                      ))}
                    </select>
                 </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700">Amount</label>
                <input 
                  type="number" 
                  required 
                  className="mt-1 w-full border rounded p-2 text-lg font-semibold"
                  value={formData.amount}
                  onChange={e => setFormData({...formData, amount: e.target.value})} 
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="block text-sm font-medium text-gray-700">Payment Mode</label>
                    <select 
                      className="mt-1 w-full border rounded p-2"
                      value={formData.mode}
                      onChange={e => setFormData({...formData, mode: e.target.value as PaymentMode})}
                    >
                      <option value={PaymentMode.CASH}>Cash</option>
                      <option value={PaymentMode.UPI}>UPI</option>
                      <option value={PaymentMode.BANK_TRANSFER}>Bank Transfer</option>
                    </select>
                 </div>
                 
                 {formData.mode === PaymentMode.UPI && (
                   <div>
                      <label className="block text-sm font-medium text-gray-700">UPI Ref ID</label>
                      <input 
                        type="text" 
                        placeholder="Txn ID"
                        className="mt-1 w-full border rounded p-2"
                        value={formData.upiTxnId}
                        onChange={e => setFormData({...formData, upiTxnId: e.target.value})} 
                      />
                   </div>
                 )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Notes</label>
                <textarea 
                  className="mt-1 w-full border rounded p-2"
                  rows={2}
                  value={formData.notes}
                  onChange={e => setFormData({...formData, notes: e.target.value})}
                ></textarea>
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-orange-600 text-white rounded hover:bg-orange-700">Save Payment</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Payments;