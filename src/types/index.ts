// ── Finance Types ─────────────────────────────

export interface IncomeItem {
  id: string;
  source: string;
  amount: number;
  date: Date;
  createdAt: Date;
}

export interface ExpenseItem {
  id: string;
  category: string;
  amount: number;
  description: string | null;
  date: Date;
  createdAt: Date;
}

export interface BillItem {
  id: string;
  name: string;
  amount: number;
  dueDate: Date;
  isRecurring: boolean;
  category: string;
  isPaid: boolean;
  paidAt: Date | null;
  createdAt: Date;
}

export interface FinanceSummary {
  totalIncome: number;
  totalExpenses: number;
  totalPaidBills: number;
  availableBalance: number;
}

// ── Splitwise Types ───────────────────────────

export interface GroupItem {
  id: string;
  name: string;
  createdById: string;
  createdAt: Date;
  members: GroupMemberItem[];
  _count?: { expenses: number };
}

export interface GroupMemberItem {
  id: string;
  userId: string;
  joinedAt: Date;
  user: {
    id: string;
    name: string | null;
    email: string;
    image: string | null;
  };
}

export interface SharedExpenseItem {
  id: string;
  groupId: string;
  description: string;
  amount: number;
  paidById: string;
  splitMethod: string;
  isPayment: boolean;
  createdById: string;
  createdAt: Date;
  paidBy: { id: string; name: string | null; email: string };
  createdBy: { id: string; name: string | null; email: string };
  participants: {
    userId: string;
    exactAmount: number | null;
    user: { id: string; name: string | null; email: string };
  }[];
}

export interface GroupBalance {
  userId: string;
  userName: string;
  balance: number;
}

export interface GroupBalanceSummary {
  groupName: string;
  groupId: string;
  balance: number;
}

// ── Bill Scanner Types ────────────────────────

export interface ScannedBillItem {
  vendor?: string;
  name: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface ScannedBillResult {
  vendor: string;
  date: string;
  items: ScannedBillItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  currency: string;
  rawText?: string;
}

export interface SavedScan {
  id: string;
  totalAmount: number;
  category: string | null;
  status: string;
  parsedData: ScannedBillResult | null;
  createdAt: Date;
}
