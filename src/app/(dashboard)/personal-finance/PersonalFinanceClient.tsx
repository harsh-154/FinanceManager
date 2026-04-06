"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { addIncome, deleteIncome, addExpense, deleteExpense, addBill, deleteBill, toggleBillPaid } from "@/actions/finance.actions";
import { formatCurrency, formatDate, isOverdue } from "@/lib/utils";
import { motion } from "framer-motion";
import type { FinanceSummary, GroupBalanceSummary } from "@/types";
import { FaMoneyBillWave, FaPlus, FaTrash, FaReceipt, FaCheckCircle } from "react-icons/fa";

interface Props {
  initialIncomes: { id: string; source: string; amount: number; date: string; createdAt: string }[];
  initialExpenses: { id: string; category: string; amount: number; description: string | null; date: string }[];
  initialBills: { id: string; name: string; amount: number; dueDate: string; isPaid: boolean; paidAt: string | null; category: string }[];
  summary: FinanceSummary;
  groupBalances: GroupBalanceSummary[];
}

export default function PersonalFinanceClient({ initialIncomes, initialExpenses, initialBills, summary, groupBalances }: Props) {
  const router = useRouter();
  const [incomeSource, setIncomeSource] = useState("");
  const [incomeAmount, setIncomeAmount] = useState("");
  const [expCategory, setExpCategory] = useState("General");
  const [expAmount, setExpAmount] = useState("");
  const [expDesc, setExpDesc] = useState("");
  const [billName, setBillName] = useState("");
  const [billAmount, setBillAmount] = useState("");
  const [billDueDate, setBillDueDate] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAddIncome = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!incomeSource.trim() || !incomeAmount) return;
    setLoading(true);
    const result = await addIncome({ source: incomeSource, amount: parseFloat(incomeAmount) });
    if (result.success) { setIncomeSource(""); setIncomeAmount(""); router.refresh(); }
    setLoading(false);
  };

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!expAmount) return;
    setLoading(true);
    const result = await addExpense({ category: expCategory, amount: parseFloat(expAmount), description: expDesc });
    if (result.success) { setExpCategory("General"); setExpAmount(""); setExpDesc(""); router.refresh(); }
    setLoading(false);
  };

  const handleAddBill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!billName.trim() || !billAmount || !billDueDate) return;
    setLoading(true);
    const result = await addBill({ name: billName, amount: parseFloat(billAmount), dueDate: billDueDate });
    if (result.success) { setBillName(""); setBillAmount(""); setBillDueDate(""); router.refresh(); }
    setLoading(false);
  };

  const totalOwed = groupBalances.filter(g => g.balance > 0).reduce((s, g) => s + g.balance, 0);
  const totalOwes = groupBalances.filter(g => g.balance < 0).reduce((s, g) => s + g.balance, 0);
  const balanceStyle = summary.availableBalance < 0 ? "text-red-600" : "text-emerald-600";

  const upcomingBills = initialBills.filter(b => !b.isPaid && !isOverdue(b.dueDate));
  const overdueBills = initialBills.filter(b => !b.isPaid && isOverdue(b.dueDate));
  const paidBills = initialBills.filter(b => b.isPaid);

  const inputClass = "w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-sm";

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50/50 via-white to-blue-50/50 dark:from-gray-950 dark:via-gray-900 dark:to-emerald-950/20 px-4 sm:px-6 py-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Group Balances */}
        {groupBalances.length > 0 && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-white dark:bg-gray-800/60 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700/50 p-6">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
              <span className="material-icons text-indigo-500">groups</span>
              Group Balances
            </h2>
            <div className="flex flex-wrap gap-2 mb-3">
              {groupBalances.map(gb => (
                <span key={gb.groupId} className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold ${gb.balance > 0 ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : gb.balance < 0 ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300'}`}>
                  {gb.groupName}
                  <span className="ml-2 font-mono">{gb.balance > 0 ? '+' : ''}{formatCurrency(gb.balance)}</span>
                </span>
              ))}
            </div>
            <div className="flex gap-6 text-sm">
              <span className="flex items-center gap-1 text-emerald-600"><span className="material-icons text-sm">arrow_downward</span>To Receive: <strong className="ml-1">{formatCurrency(totalOwed)}</strong></span>
              <span className="flex items-center gap-1 text-red-600"><span className="material-icons text-sm">arrow_upward</span>To Pay: <strong className="ml-1">{formatCurrency(Math.abs(totalOwes))}</strong></span>
            </div>
          </motion.div>
        )}

        {/* Balance Card */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="bg-white dark:bg-gray-800/60 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700/50 p-6">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
            <span className="material-icons text-emerald-500">account_balance</span>
            Available Balance
          </h2>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <span className={`text-3xl font-black ${balanceStyle}`}>{formatCurrency(Math.abs(summary.availableBalance))}</span>
            <div className="flex flex-wrap gap-4 text-sm">
              <span className="flex items-center gap-1 text-emerald-600"><span className="material-icons text-sm">trending_up</span>Income: <strong>{formatCurrency(summary.totalIncome)}</strong></span>
              <span className="flex items-center gap-1 text-red-600"><span className="material-icons text-sm">trending_down</span>Expenses: <strong>{formatCurrency(summary.totalExpenses)}</strong></span>
              <span className="flex items-center gap-1 text-blue-600"><span className="material-icons text-sm">receipt_long</span>Bills: <strong>{formatCurrency(summary.totalPaidBills)}</strong></span>
            </div>
          </div>
        </motion.div>

        <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <span className="material-icons text-emerald-500">account_balance_wallet</span>
          Personal Finance
        </h1>

        {/* Income & Expense Side by Side */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Income Section */}
          <div className="space-y-4">
            <div className="bg-white dark:bg-gray-800/60 rounded-2xl shadow-md border border-emerald-100 dark:border-emerald-900/30 p-5">
              <h2 className="text-lg font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-2 mb-4">
                <FaMoneyBillWave className="text-emerald-500" /> Add Income
              </h2>
              <form onSubmit={handleAddIncome} className="space-y-3">
                <input type="text" placeholder="Source (e.g. Salary)" value={incomeSource} onChange={e => setIncomeSource(e.target.value)} required className={inputClass} />
                <input type="number" placeholder="Amount" value={incomeAmount} onChange={e => setIncomeAmount(e.target.value)} required min="0" step="0.01" className={inputClass} />
                <button type="submit" disabled={loading} className="w-full flex items-center justify-center gap-2 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-medium rounded-xl shadow-md transition-all text-sm">
                  <FaPlus /> Add Income
                </button>
              </form>
            </div>
            <div className="bg-white dark:bg-gray-800/60 rounded-2xl shadow-md border border-emerald-100 dark:border-emerald-900/30 p-5">
              <h3 className="font-semibold text-emerald-700 dark:text-emerald-400 mb-3">Recent Incomes</h3>
              {initialIncomes.length === 0 ? <p className="text-sm text-gray-400">No incomes yet.</p> : (
                <ul className="divide-y divide-gray-100 dark:divide-gray-700">
                  {initialIncomes.map(inc => (
                    <li key={inc.id} className="py-2.5 flex justify-between items-center">
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{inc.source}: {formatCurrency(inc.amount)}</p>
                        <p className="text-xs text-gray-400">{formatDate(inc.date)}</p>
                      </div>
                      <button onClick={async () => { await deleteIncome(inc.id); router.refresh(); }} className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
                        <FaTrash size={12} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Expense Section */}
          <div className="space-y-4">
            <div className="bg-white dark:bg-gray-800/60 rounded-2xl shadow-md border border-red-100 dark:border-red-900/30 p-5">
              <h2 className="text-lg font-bold text-red-700 dark:text-red-400 flex items-center gap-2 mb-4">
                <FaReceipt className="text-red-500" /> Add Expense
              </h2>
              <form onSubmit={handleAddExpense} className="space-y-3">
                <select value={expCategory} onChange={e => setExpCategory(e.target.value)} className={inputClass}>
                  {["General", "Food", "Transport", "Entertainment", "Utilities", "Shopping", "Health"].map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <input type="text" placeholder="Description" value={expDesc} onChange={e => setExpDesc(e.target.value)} className={inputClass} />
                <input type="number" placeholder="Amount" value={expAmount} onChange={e => setExpAmount(e.target.value)} required min="0" step="0.01" className={inputClass} />
                <button type="submit" disabled={loading} className="w-full flex items-center justify-center gap-2 py-2.5 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white font-medium rounded-xl shadow-md transition-all text-sm">
                  <FaPlus /> Add Expense
                </button>
              </form>
            </div>
            <div className="bg-white dark:bg-gray-800/60 rounded-2xl shadow-md border border-red-100 dark:border-red-900/30 p-5">
              <h3 className="font-semibold text-red-700 dark:text-red-400 mb-3">Recent Expenses</h3>
              {initialExpenses.length === 0 ? <p className="text-sm text-gray-400">No expenses yet.</p> : (
                <ul className="divide-y divide-gray-100 dark:divide-gray-700">
                  {initialExpenses.map(exp => (
                    <li key={exp.id} className="py-2.5 flex justify-between items-center">
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{exp.description || exp.category}: {formatCurrency(exp.amount)}</p>
                        <p className="text-xs text-gray-400">{exp.category} · {formatDate(exp.date)}</p>
                      </div>
                      <button onClick={async () => { await deleteExpense(exp.id); router.refresh(); }} className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
                        <FaTrash size={12} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        {/* Bills Section */}
        <div className="bg-white dark:bg-gray-800/60 rounded-2xl shadow-md border border-blue-100 dark:border-blue-900/30 p-6">
          <h2 className="text-xl font-bold text-blue-700 dark:text-blue-400 mb-4 flex items-center gap-2">
            <span className="material-icons text-blue-500">receipt_long</span> Bills
          </h2>
          <form onSubmit={handleAddBill} className="grid grid-cols-1 sm:grid-cols-4 gap-3 mb-6">
            <input type="text" placeholder="Bill name" value={billName} onChange={e => setBillName(e.target.value)} required className={inputClass} />
            <input type="number" placeholder="Amount" value={billAmount} onChange={e => setBillAmount(e.target.value)} required min="0" step="0.01" className={inputClass} />
            <input type="date" value={billDueDate} onChange={e => setBillDueDate(e.target.value)} required className={inputClass} />
            <button type="submit" disabled={loading} className="flex items-center justify-center gap-2 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium rounded-xl shadow-md transition-all text-sm">
              <FaPlus /> Add Bill
            </button>
          </form>

          {/* Upcoming */}
          {upcomingBills.length > 0 && <BillSection title="Upcoming" bills={upcomingBills} router={router} />}
          {/* Overdue */}
          {overdueBills.length > 0 && (
            <div className="mt-4 bg-red-50 dark:bg-red-900/10 rounded-xl p-4 border border-red-200 dark:border-red-800/30">
              <h3 className="font-bold text-red-700 dark:text-red-400 mb-2 flex items-center gap-1"><span className="material-icons text-sm">warning</span>Overdue</h3>
              <BillSection title="" bills={overdueBills} router={router} isOverdue />
            </div>
          )}
          {/* Paid */}
          {paidBills.length > 0 && (
            <div className="mt-4 bg-emerald-50 dark:bg-emerald-900/10 rounded-xl p-4 border border-emerald-200 dark:border-emerald-800/30">
              <h3 className="font-bold text-emerald-700 dark:text-emerald-400 mb-2 flex items-center gap-1"><FaCheckCircle />Paid</h3>
              <BillSection title="" bills={paidBills} router={router} />
            </div>
          )}
          {initialBills.length === 0 && <p className="text-sm text-gray-400 text-center py-4">No bills yet.</p>}
        </div>
      </div>
    </div>
  );
}

function BillSection({ title, bills, router, isOverdue: overdue }: { title: string; bills: Props['initialBills']; router: ReturnType<typeof useRouter>; isOverdue?: boolean }) {
  return (
    <ul className="divide-y divide-gray-100 dark:divide-gray-700">
      {bills.map(bill => (
        <li key={bill.id} className={`py-2.5 flex justify-between items-center ${overdue ? 'text-red-700 dark:text-red-400' : ''}`}>
          <div>
            <p className="text-sm font-medium text-gray-900 dark:text-white">{bill.name}: {formatCurrency(bill.amount)}</p>
            <p className="text-xs text-gray-400">Due: {formatDate(bill.dueDate)}{bill.paidAt ? ` · Paid: ${formatDate(bill.paidAt)}` : ''}</p>
          </div>
          <div className="flex gap-2">
            {!bill.isPaid && (
              <button onClick={async () => { await toggleBillPaid(bill.id); router.refresh(); }} className="px-3 py-1 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-medium rounded-lg transition-colors flex items-center gap-1">
                <FaCheckCircle size={10} /> Pay
              </button>
            )}
            <button onClick={async () => { await deleteBill(bill.id); router.refresh(); }} className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
              <FaTrash size={12} />
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
