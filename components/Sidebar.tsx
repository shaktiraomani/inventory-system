import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, ShoppingCart, Package, Users, FileText, Banknote, Settings, Receipt, CreditCard } from 'lucide-react';
import { useData } from '../context/DataContext';

const Sidebar = () => {
  const { company } = useData();

  const navItems = [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/billing', icon: Receipt, label: 'Billing / POS' },
    { to: '/inventory', icon: Package, label: 'Inventory' },
    { to: '/parties', icon: Users, label: 'Parties' },
    { to: '/payments', icon: CreditCard, label: 'Payments' },
    { to: '/invoices', icon: FileText, label: 'Sales History' },
    { to: '/expenses', icon: Banknote, label: 'Expenses' },
    { to: '/reports', icon: ShoppingCart, label: 'Reports' },
  ];

  return (
    <div className="h-screen w-64 bg-slate-900 text-white flex flex-col fixed left-0 top-0 no-print z-50">
      <div className="p-6 border-b border-slate-800">
        <h1 className="text-xl font-bold text-orange-500 tracking-tight">SNI System</h1>
        <p className="text-xs text-slate-400 mt-1 truncate">{company.name}</p>
      </div>

      <nav className="flex-1 overflow-y-auto py-4">
        <ul className="space-y-1">
          {navItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center px-6 py-3 transition-colors ${
                    isActive
                      ? 'bg-orange-600 text-white border-r-4 border-white'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                <item.icon className="w-5 h-5 mr-3" />
                <span className="font-medium">{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="p-4 border-t border-slate-800 text-center text-xs text-slate-500">
        v1.0.0 &copy; 2025
      </div>
    </div>
  );
};

export default Sidebar;