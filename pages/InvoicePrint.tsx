import React from 'react';
import { Invoice } from '../types';
import { useData } from '../context/DataContext';

const InvoicePrint: React.FC<{ invoice: Invoice }> = ({ invoice }) => {
  const { company } = useData();
  
  return (
    <div className="p-4 max-w-[80mm] mx-auto bg-white text-black text-xs font-mono leading-tight">
      <div className="text-center mb-4">
        <h1 className="text-lg font-bold uppercase">{company.name}</h1>
        <p>{company.address}</p>
        <p>Ph: {company.mobile}</p>
      </div>

      <div className="border-b border-dashed border-black mb-2 pb-2">
        <div className="flex justify-between">
          <span>Inv: {invoice.invoiceNumber}</span>
          <span>{new Date(invoice.date).toLocaleDateString()}</span>
        </div>
        <div>Party: {invoice.partyName}</div>
      </div>

      <table className="w-full mb-2">
        <thead>
          <tr className="border-b border-black text-left">
            <th className="py-1 w-1/2">Item</th>
            <th className="py-1 text-center">Qty</th>
            <th className="py-1 text-right">Amt</th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((item, idx) => (
            <tr key={idx}>
              <td className="py-1 pr-1 truncate">{item.itemName}</td>
              <td className="py-1 text-center">{item.quantity}</td>
              <td className="py-1 text-right">{item.total.toFixed(0)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="border-t border-black pt-2 space-y-1">
        <div className="flex justify-between">
          <span>Subtotal:</span>
          <span>{invoice.subtotal.toFixed(2)}</span>
        </div>
        <div className="flex justify-between">
          <span>GST:</span>
          <span>{invoice.totalGst.toFixed(2)}</span>
        </div>
        <div className="flex justify-between font-bold text-sm mt-2">
          <span>TOTAL:</span>
          <span>₹{invoice.grandTotal.toFixed(2)}</span>
        </div>
      </div>

      <div className="mt-4 border-t border-dashed border-black pt-2 text-center">
        <p>Mode: {invoice.paymentMode}</p>
        {invoice.upiTransactionId && <p>UPI Ref: {invoice.upiTransactionId}</p>}
        <p className="mt-2 font-bold">*** Thank You ***</p>
      </div>
    </div>
  );
};

export default InvoicePrint;