import React, { useState, useEffect } from 'react';
import { useData } from '../context/DataContext';
import { Item, InvoiceItem, PaymentMode } from '../types';
import { Search, Plus, Trash2, Printer, CreditCard, ShoppingCart } from 'lucide-react';

const Billing = () => {
  const { items, parties, createInvoice } = useData();
  
  // Cart State
  const [cart, setCart] = useState<InvoiceItem[]>([]);
  const [selectedPartyId, setSelectedPartyId] = useState('1'); // Default to Walk-in
  
  // Search Item
  const [itemSearch, setItemSearch] = useState('');
  const [searchResults, setSearchResults] = useState<Item[]>([]);

  // Checkout Modal
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [paymentMode, setPaymentMode] = useState<PaymentMode>(PaymentMode.CASH);
  const [paidAmount, setPaidAmount] = useState<number>(0);
  const [upiTxnId, setUpiTxnId] = useState('');

  // Derived Totals
  const subtotal = cart.reduce((sum, item) => sum + (item.quantity * item.rate), 0);
  const grandTotal = cart.reduce((sum, item) => sum + item.total, 0);

  useEffect(() => {
    setPaidAmount(grandTotal);
  }, [grandTotal]);

  useEffect(() => {
    if (itemSearch.trim() === '') {
      setSearchResults([]);
    } else {
      setSearchResults(items.filter(i => i.name.toLowerCase().includes(itemSearch.toLowerCase())));
    }
  }, [itemSearch, items]);

  const addToCart = (item: Item) => {
    if (item.stock <= 0) {
      alert("Out of Stock!");
      return;
    }
    
    const existing = cart.find(c => c.itemId === item.id);
    if (existing) {
      if (existing.quantity >= item.stock) {
        alert("Cannot add more than available stock.");
        return;
      }
      updateCartItem(item.id, existing.quantity + 1);
    } else {
      const newItem: InvoiceItem = {
        itemId: item.id,
        itemName: item.name,
        quantity: 1,
        rate: item.sellingPrice,
        gstRate: item.gstRate,
        discountPercent: 0,
        total: (item.sellingPrice * 1) * (1 + item.gstRate/100) // Simple calc init
      };
      // Recalc total properly
      calculateItemTotal(newItem);
      setCart([...cart, newItem]);
    }
    setItemSearch('');
  };

  const calculateItemTotal = (item: InvoiceItem): InvoiceItem => {
    const base = item.quantity * item.rate;
    const discountAmount = base * (item.discountPercent / 100);
    const taxable = base - discountAmount;
    const gstAmount = taxable * (item.gstRate / 100);
    item.total = taxable + gstAmount;
    return item;
  };

  const updateCartItem = (itemId: string, qty: number) => {
    if (qty < 1) return;
    const stock = items.find(i => i.id === itemId)?.stock || 0;
    if (qty > stock) {
      alert("Exceeds Stock!");
      return;
    }

    setCart(prev => prev.map(item => {
      if (item.itemId === itemId) {
        const updated = { ...item, quantity: qty };
        return calculateItemTotal(updated);
      }
      return item;
    }));
  };

  const removeItem = (itemId: string) => {
    setCart(prev => prev.filter(i => i.itemId !== itemId));
  };

  const handleCheckout = () => {
    createInvoice(selectedPartyId, cart, {
      paidAmount,
      mode: paymentMode,
      upiTxnId: paymentMode === PaymentMode.UPI ? upiTxnId : undefined
    });
    setCart([]);
    setIsCheckoutOpen(false);
    // Ideally redirect to print or show toast
    alert("Invoice Created Successfully!");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-6rem)]">
      
      {/* Left: Item Selector */}
      <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col">
        <div className="p-4 border-b border-gray-100">
          <div className="relative">
            <Search className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
            <input 
              type="text"
              placeholder="Search items to add (Type 'Noodle')..."
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none"
              value={itemSearch}
              onChange={e => setItemSearch(e.target.value)}
              autoFocus
            />
            {searchResults.length > 0 && (
              <div className="absolute z-10 w-full bg-white border mt-1 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                {searchResults.map(item => (
                  <div 
                    key={item.id} 
                    onClick={() => addToCart(item)}
                    className="p-3 hover:bg-orange-50 cursor-pointer flex justify-between items-center border-b last:border-0"
                  >
                    <div>
                      <p className="font-medium text-gray-800">{item.name}</p>
                      <p className="text-xs text-gray-500">Stock: {item.stock}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-orange-600">₹{item.sellingPrice}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <table className="w-full text-sm">
            <thead className="text-gray-500 border-b">
              <tr>
                <th className="text-left pb-2">Item</th>
                <th className="text-center pb-2">Qty</th>
                <th className="text-right pb-2">Rate</th>
                <th className="text-right pb-2">Total</th>
                <th className="w-10 pb-2"></th>
              </tr>
            </thead>
            <tbody>
              {cart.map(item => (
                <tr key={item.itemId} className="border-b last:border-0">
                  <td className="py-3 font-medium">{item.itemName}</td>
                  <td className="py-3 text-center">
                    <input 
                      type="number" 
                      className="w-16 text-center border rounded p-1"
                      value={item.quantity}
                      onChange={(e) => updateCartItem(item.itemId, parseInt(e.target.value) || 1)}
                    />
                  </td>
                  <td className="py-3 text-right">₹{item.rate}</td>
                  <td className="py-3 text-right font-bold">₹{item.total.toFixed(2)}</td>
                  <td className="py-3 text-right">
                    <button onClick={() => removeItem(item.itemId)} className="text-red-500 hover:text-red-700">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {cart.length === 0 && (
                <tr><td colSpan={5} className="text-center py-10 text-gray-400">Cart is empty</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Right: Summary & Checkout */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col">
        <div className="p-4 bg-gray-50 border-b">
          <h3 className="font-bold text-gray-700 flex items-center">
            <ShoppingCart className="w-5 h-5 mr-2" /> Current Order
          </h3>
        </div>
        
        <div className="p-4 flex-1 space-y-4">
           <div>
             <label className="text-xs text-gray-500 font-semibold uppercase">Customer</label>
             <select 
               className="w-full mt-1 border p-2 rounded bg-white"
               value={selectedPartyId}
               onChange={(e) => setSelectedPartyId(e.target.value)}
             >
               {parties.filter(p => p.type === 'Customer').map(p => (
                 <option key={p.id} value={p.id}>{p.name}</option>
               ))}
             </select>
           </div>
        </div>

        <div className="p-6 bg-slate-900 text-white mt-auto rounded-b-xl">
          <div className="space-y-2 mb-4 text-sm">
            <div className="flex justify-between text-slate-400">
              <span>Subtotal</span>
              <span>₹{subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Tax (Approx)</span>
              <span>₹{(grandTotal - subtotal).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xl font-bold text-white pt-2 border-t border-slate-700">
              <span>Grand Total</span>
              <span>₹{grandTotal.toFixed(2)}</span>
            </div>
          </div>
          
          <button 
            disabled={cart.length === 0}
            onClick={() => setIsCheckoutOpen(true)}
            className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-3 rounded-lg flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <CreditCard className="w-5 h-5 mr-2" /> 
            Pay & Print
          </button>
        </div>
      </div>

      {/* Checkout Modal */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold mb-4 border-b pb-2">Payment Details</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Total Payable</label>
                <div className="text-2xl font-bold text-slate-800">₹{grandTotal.toFixed(2)}</div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Payment Mode</label>
                <div className="grid grid-cols-3 gap-2">
                  {[PaymentMode.CASH, PaymentMode.UPI, PaymentMode.CREDIT].map(mode => (
                    <button 
                      key={mode}
                      onClick={() => setPaymentMode(mode)}
                      className={`py-2 px-1 text-sm border rounded-lg ${paymentMode === mode ? 'bg-orange-600 text-white border-orange-600' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              {paymentMode === PaymentMode.UPI && (
                <div className="bg-indigo-50 p-3 rounded-lg border border-indigo-100">
                   <label className="block text-xs font-bold text-indigo-700 mb-1">Transaction ID (Optional)</label>
                   <input 
                    type="text"
                    placeholder="e.g. UPI12345678" 
                    className="w-full border rounded p-2 text-sm focus:ring-indigo-500"
                    value={upiTxnId}
                    onChange={(e) => setUpiTxnId(e.target.value)}
                   />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Amount Received</label>
                <input 
                  type="number"
                  className="w-full border border-gray-300 rounded-lg p-3 text-lg font-semibold"
                  value={paidAmount}
                  onChange={(e) => setPaidAmount(Number(e.target.value))}
                />
              </div>
            </div>

            <div className="flex gap-3 mt-8">
              <button onClick={() => setIsCheckoutOpen(false)} className="flex-1 py-3 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200">Cancel</button>
              <button onClick={handleCheckout} className="flex-1 py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 flex justify-center items-center">
                <Printer className="w-5 h-5 mr-2" /> Complete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Billing;