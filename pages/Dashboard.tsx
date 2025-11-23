import React from 'react';
import { useData } from '../context/DataContext';
import { TrendingUp, AlertTriangle, Users, Wallet, CreditCard } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const StatCard: React.FC<{ title: string; value: string | number; icon: any; color: string }> = ({ title, value, icon: Icon, color }) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
    <div>
      <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
      <h3 className="text-2xl font-bold text-gray-900">{value}</h3>
    </div>
    <div className={`p-3 rounded-full ${color}`}>
      <Icon className="w-6 h-6 text-white" />
    </div>
  </div>
);

const Dashboard = () => {
  const { invoices, items, parties, transactions } = useData();

  // Metrics
  const totalSales = invoices.reduce((sum, inv) => sum + inv.grandTotal, 0);
  const totalStockValue = items.reduce((sum, item) => sum + (item.stock * item.purchasePrice), 0);
  const lowStockItems = items.filter(item => item.stock <= item.reorderLevel);
  const todaySales = invoices
    .filter(inv => new Date(inv.date).toDateString() === new Date().toDateString())
    .reduce((sum, inv) => sum + inv.grandTotal, 0);

  // Recent 5 Invoices
  const recentInvoices = [...invoices].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5);

  // UPI Stats
  const upiToday = transactions
    .filter(t => t.paymentMode === 'UPI' && new Date(t.date).toDateString() === new Date().toDateString())
    .reduce((sum, t) => sum + t.amount, 0);

  // Chart Data (Last 5 Sales)
  const chartData = recentInvoices.map(inv => ({
    name: inv.invoiceNumber.split('-')[1],
    amount: inv.grandTotal
  })).reverse();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Business Overview</h2>
        <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded">
          {new Date().toLocaleDateString()}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Sales" value={`₹${totalSales.toLocaleString()}`} icon={TrendingUp} color="bg-emerald-500" />
        <StatCard title="Stock Value" value={`₹${totalStockValue.toLocaleString()}`} icon={Wallet} color="bg-blue-500" />
        <StatCard title="Low Stock Alerts" value={lowStockItems.length} icon={AlertTriangle} color="bg-rose-500" />
        <StatCard title="UPI Today" value={`₹${upiToday.toLocaleString()}`} icon={CreditCard} color="bg-indigo-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Sales</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                <tr>
                  <th className="px-4 py-3">Invoice</th>
                  <th className="px-4 py-3">Party</th>
                  <th className="px-4 py-3">Mode</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {recentInvoices.map(inv => (
                  <tr key={inv.id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{inv.invoiceNumber}</td>
                    <td className="px-4 py-3">{inv.partyName}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        inv.paymentMode === 'UPI' ? 'bg-indigo-100 text-indigo-800' : 
                        inv.paymentMode === 'Cash' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {inv.paymentMode}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-bold">₹{inv.grandTotal.toFixed(2)}</td>
                  </tr>
                ))}
                {recentInvoices.length === 0 && (
                  <tr>
                    <td colSpan={4} className="text-center py-4 text-gray-500">No invoices yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock List */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center text-rose-600">
            <AlertTriangle className="w-5 h-5 mr-2" />
            Low Stock
          </h3>
          <ul className="space-y-3">
            {lowStockItems.length > 0 ? lowStockItems.map(item => (
              <li key={item.id} className="flex justify-between items-center p-3 bg-rose-50 rounded-lg border border-rose-100">
                <div>
                  <p className="font-medium text-gray-800">{item.name}</p>
                  <p className="text-xs text-gray-500">Reorder: {item.reorderLevel}</p>
                </div>
                <span className="font-bold text-rose-700">{item.stock} left</span>
              </li>
            )) : (
              <p className="text-gray-500 text-sm">Stock levels are healthy.</p>
            )}
          </ul>
        </div>
      </div>
      
       <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
         <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Sales Trend</h3>
         <div className="h-64">
           <ResponsiveContainer width="100%" height="100%">
             <BarChart data={chartData}>
               <CartesianGrid strokeDasharray="3 3" vertical={false} />
               <XAxis dataKey="name" />
               <YAxis />
               <Tooltip />
               <Bar dataKey="amount" fill="#f97316" radius={[4, 4, 0, 0]} />
             </BarChart>
           </ResponsiveContainer>
         </div>
       </div>
    </div>
  );
};

export default Dashboard;