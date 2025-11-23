export enum PaymentMode {
  CASH = 'Cash',
  UPI = 'UPI',
  BANK_TRANSFER = 'Bank Transfer',
  CREDIT = 'Credit'
}

export enum TransactionType {
  INCOME = 'Income',
  EXPENSE = 'Expense'
}

export enum PartyType {
  CUSTOMER = 'Customer',
  SUPPLIER = 'Supplier'
}

export interface Company {
  name: string;
  owner: string;
  mobile: string;
  address: string;
  gstin?: string;
}

export interface Item {
  id: string;
  name: string;
  category: string;
  purchasePrice: number;
  sellingPrice: number;
  stock: number;
  reorderLevel: number;
  gstRate: number;
  barcode?: string;
}

export interface Party {
  id: string;
  name: string;
  type: PartyType;
  mobile: string;
  email?: string;
  address?: string;
  gstin?: string;
  balance: number; // Positive = Receivable, Negative = Payable
}

export interface InvoiceItem {
  itemId: string;
  itemName: string;
  quantity: number;
  rate: number;
  gstRate: number;
  discountPercent: number;
  total: number; // (Rate * Qty) - Discount + GST
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  date: string; // ISO String
  partyId: string;
  partyName: string;
  items: InvoiceItem[];
  subtotal: number;
  totalGst: number;
  totalDiscount: number;
  grandTotal: number;
  paidAmount: number;
  paymentMode: PaymentMode;
  upiTransactionId?: string;
  status: 'Paid' | 'Partial' | 'Unpaid';
}

export interface Transaction {
  id: string;
  date: string;
  type: TransactionType;
  amount: number;
  paymentMode: PaymentMode;
  partyId?: string; // If linked to a party
  invoiceId?: string; // If linked to an invoice
  notes?: string;
  upiId?: string;
  upiTransactionId?: string;
}

export interface Expense {
  id: string;
  date: string;
  category: string;
  amount: number;
  notes: string;
}