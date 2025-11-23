import React from 'react';
import Sidebar from './Sidebar';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 ml-64 p-8 overflow-y-auto h-screen no-print">
        <div className="max-w-7xl mx-auto">
          {children}
        </div>
      </main>
      
      {/* Print Area - Only visible when printing */}
      <div className="print-only" id="print-area">
        {/* Content injected dynamically or specific print route */}
      </div>
    </div>
  );
};

export default Layout;