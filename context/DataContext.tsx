
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { 
  Item, 
  Invoice, 
  Party, 
  Transaction, 
  Expense, 
  Company, 
  InvoiceItem, 
  PaymentMode, 
  TransactionType
} from '../types';

interface DataContextType {
  company: Company;
  items: Item[];
  invoices: Invoice[];
  parties: Party[];
  transactions: Transaction[];
  expenses: Expense[];
  isLoading: boolean;
  
  updateCompany: (data: Company) => void;
  addItem: (item: Omit<Item, 'id'>) => void;
  updateItem: (id: string, item: Partial<Item>) => void;
  deleteItem: (id: string) => void;
  addParty: (party: Omit<Party, 'id'>) => void;
  updateParty: (id: string, party: Partial<Party>) => void;
  deleteParty: (id: string) => void;
  createInvoice: (partyId: string, items: InvoiceItem[], paymentDetails: { paidAmount: number; mode: PaymentMode; upiTxnId?: string }) => void;
  deleteInvoice: (id: string) => void;
  recordPayment: (payment: { partyId: string; amount: number; mode: PaymentMode; type: TransactionType; date: string; notes?: string; upiTxnId?: string; invoiceId?: string; }) => void;
  deleteTransaction: (id: string) => void;
  addExpense: (expense: Omit<Expense, 'id'>) => void;
  deleteExpense: (id: string) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

// --- HELPER: Call Code.gs functions ---
const runGoogleScript = (functionName: string, params: any[] = []): Promise<any> => {
  return new Promise((resolve, reject) => {
    if (!(window as any).google || !(window as any).google.script) {
      console.warn(`[Local Mode] Calling ${functionName}`, params);
      resolve(null); // Resolve immediately in local mode
      return;
    }
    
    (window as any).google.script.run
      .withSuccessHandler(resolve)
      .withFailureHandler((err: any) => {
        console.error("GAS Error:", err);
        reject(err);
      })
      [functionName](...params);
  });
};

// Initial Local Mock Data
const INITIAL_COMPANY: Company = {
  name: 'Sakshi Noodle Inventory',
  owner: 'Sakshi Gupta',
  mobile: '9876543210',
  address: 'Local Mode Address',
  gstin: '22AAAAA0000A1Z5'
};

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [company, setCompany] = useState<Company>(INITIAL_COMPANY);
  const [items, setItems] = useState<Item[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [parties, setParties] = useState<Party[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);

  // 1. Load Data from Google Sheets on Startup
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const data = await runGoogleScript('getInitialData');
        if (data) {
          if (data.company) setCompany(data.company);
          if (data.items) setItems(data.items);
          if (data.parties) setParties(data.parties);
          if (data.invoices) setInvoices(data.invoices);
          if (data.transactions) setTransactions(data.transactions);
          if (data.expenses) setExpenses(data.expenses);
        }
      } catch (e) {
        console.error("Failed to load data from Sheets", e);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  // --- CRUD FUNCTIONS ---
  // We update Local State IMMEDIATELY (Optimistic UI) then save to Sheet in background

  const updateCompany = (data: Company) => {
    setCompany(data);
    runGoogleScript('updateCompany', [data]);
  };

  const addItem = (data: Omit<Item, 'id'>) => {
    const newItem: Item = { ...data, id: Date.now().toString(36) + Math.random().toString(36).substr(2) };
    setItems(prev => [...prev, newItem]);
    runGoogleScript('saveItem', [newItem]);
  };

  const updateItem = (id: string, data: Partial<Item>) => {
    const updatedItems = items.map(i => i.id === id ? { ...i, ...data } : i);
    setItems(updatedItems);
    const itemToSave = updatedItems.find(i => i.id === id);
    if(itemToSave) runGoogleScript('saveItem', [itemToSave]);
  };

  const deleteItem = (id: string) => {
    setItems(prev => prev.filter(i => i.id !== id));
    runGoogleScript('deleteItem', [id]);
  };

  const addParty = (data: Omit<Party, 'id'>) => {
    const newParty: Party = { ...data, id: Date.now().toString(36), balance: 0 };
    setParties(prev => [...prev, newParty]);
    runGoogleScript('saveParty', [newParty]);
  };

  const updateParty = (id: string, data: Partial<Party>) => {
    const updatedParties = parties.map(p => p.id === id ? { ...p, ...data } : p);
    setParties(updatedParties);
    const partyToSave = updatedParties.find(p => p.id === id);
    if(partyToSave) runGoogleScript('saveParty', [partyToSave]);
  };

  const deleteParty = (id: string) => {
    setParties(prev => prev.filter(p => p.id !== id));
    runGoogleScript('deleteParty', [id]);
  };

  const recordPayment = (payment: {
    partyId: string;
    amount: number;
    mode: PaymentMode;
    type: TransactionType;
    date: string;
    notes?: string;
    upiTxnId?: string;
    invoiceId?: string;
  }) => {
    const newTxn: Transaction = {
      id: Date.now().toString(36),
      date: payment.date,
      type: payment.type,
      amount: payment.amount,
      paymentMode: payment.mode,
      partyId: payment.partyId,
      invoiceId: payment.invoiceId,
      notes: payment.notes,
      upiTransactionId: payment.upiTxnId
    };

    setTransactions(prev => [newTxn, ...prev]);
    runGoogleScript('saveTransaction', [newTxn]);

    // Auto Update Party Balance
    const party = parties.find(p => p.id === payment.partyId);
    if (party) {
      let newBalance = party.balance;
      if (payment.type === TransactionType.INCOME) newBalance -= payment.amount;
      else newBalance += payment.amount;
      
      updateParty(party.id, { balance: newBalance });
    }

    // Auto Update Invoice Status
    if (payment.invoiceId) {
      const inv = invoices.find(i => i.id === payment.invoiceId);
      if (inv) {
        const newPaid = (inv.paidAmount || 0) + payment.amount;
        const updatedInv: Invoice = {
          ...inv,
          paidAmount: newPaid,
          status: newPaid >= inv.grandTotal ? 'Paid' : (newPaid > 0 ? 'Partial' : 'Unpaid')
        };
        setInvoices(prev => prev.map(i => i.id === updatedInv.id ? updatedInv : i));
        runGoogleScript('saveInvoice', [updatedInv]);
      }
    }
  };

  const deleteTransaction = (id: string) => {
    const txn = transactions.find(t => t.id === id);
    if (!txn) return;
    
    setTransactions(prev => prev.filter(t => t.id !== id));
    runGoogleScript('deleteTransaction', [id]);

    // Reverse Party Balance Logic
    const party = parties.find(p => p.id === txn.partyId);
    if (party) {
      let newBalance = party.balance;
      if (txn.type === TransactionType.INCOME) newBalance += txn.amount;
      else newBalance -= txn.amount;
      updateParty(party.id, { balance: newBalance });
    }
  };

  const createInvoice = (
    partyId: string, 
    invoiceItems: InvoiceItem[], 
    paymentDetails: { paidAmount: number; mode: PaymentMode; upiTxnId?: string }
  ) => {
    const party = parties.find(p => p.id === partyId);
    const subtotal = invoiceItems.reduce((sum, item) => sum + (item.quantity * item.rate), 0);
    const totalGst = invoiceItems.reduce((sum, item) => sum + (item.quantity * item.rate * (item.gstRate/100)), 0);
    const grandTotal = invoiceItems.reduce((sum, item) => sum + item.total, 0);

    const newInvoice: Invoice = {
      id: Date.now().toString(36),
      invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
      date: new Date().toISOString(),
      partyId,
      partyName: party ? party.name : 'Cash Customer',
      items: invoiceItems,
      subtotal,
      totalGst,
      totalDiscount: 0,
      grandTotal,
      paidAmount: 0,
      paymentMode: paymentDetails.mode,
      upiTransactionId: paymentDetails.upiTxnId,
      status: 'Unpaid'
    };

    setInvoices(prev => [newInvoice, ...prev]);
    runGoogleScript('saveInvoice', [newInvoice]);

    // Deduct Stock
    invoiceItems.forEach(invItem => {
      const item = items.find(i => i.id === invItem.itemId);
      if(item) {
        const newItem = { ...item, stock: item.stock - invItem.quantity };
        updateItem(item.id, { stock: newItem.stock }); // Handles saving internally
      }
    });

    // Add to Party Ledger
    if (party && partyId !== '1') { // Assuming ID 1 is generic Walk-in
      updateParty(partyId, { balance: party.balance + grandTotal });
    }

    // Record Initial Payment if any
    if (paymentDetails.paidAmount > 0) {
      recordPayment({
        partyId,
        amount: paymentDetails.paidAmount,
        mode: paymentDetails.mode,
        type: TransactionType.INCOME,
        date: newInvoice.date,
        invoiceId: newInvoice.id,
        upiTxnId: paymentDetails.upiTxnId,
        notes: `Inv Payment: ${newInvoice.invoiceNumber}`
      });
    }
  };

  const deleteInvoice = (id: string) => {
    const inv = invoices.find(i => i.id === id);
    if(!inv) return;

    // Reverse Stock
    inv.items.forEach(invItem => {
      const item = items.find(i => i.id === invItem.itemId);
      if(item) {
         updateItem(item.id, { stock: item.stock + invItem.quantity });
      }
    });

    // Reverse Party Ledger
    const party = parties.find(p => p.id === inv.partyId);
    if(party) {
       updateParty(party.id, { balance: party.balance - inv.grandTotal });
    }

    setInvoices(prev => prev.filter(i => i.id !== id));
    runGoogleScript('deleteInvoice', [id]);
  };

  const addExpense = (data: Omit<Expense, 'id'>) => {
    const newExp = { ...data, id: Date.now().toString(36) };
    setExpenses(prev => [newExp, ...prev]);
    runGoogleScript('saveExpense', [newExp]);
  };

  const deleteExpense = (id: string) => {
    setExpenses(prev => prev.filter(e => e.id !== id));
    runGoogleScript('deleteExpense', [id]);
  };

  return (
    <DataContext.Provider value={{
      company, updateCompany, isLoading,
      items, addItem, updateItem, deleteItem,
      invoices, createInvoice, deleteInvoice,
      parties, addParty, updateParty, deleteParty,
      transactions, recordPayment, deleteTransaction,
      expenses, addExpense, deleteExpense
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => useContext(DataContext)!;
