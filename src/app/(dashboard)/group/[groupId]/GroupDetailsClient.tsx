"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  addGroupMember, removeGroupMember,
  addSharedExpense, deleteSharedExpense,
  recordPayment,
} from "@/actions/splitwise.actions";
import { formatCurrency, formatDate } from "@/lib/utils";
import { motion } from "framer-motion";
import type { GroupBalance } from "@/types";

interface Member {
  id: string;
  userId: string;
  user: { id: string; name: string | null; email: string; image: string | null };
}

interface Expense {
  id: string;
  description: string;
  amount: number;
  paidById: string;
  splitMethod: string;
  isPayment: boolean;
  createdAt: string;
  paidBy: { id: string; name: string | null; email: string };
  participants: { userId: string; exactAmount: number | null; user: { id: string; name: string | null; email: string } }[];
}

interface GroupData {
  id: string;
  name: string;
  members: Member[];
}

interface Props {
  group: GroupData;
  expenses: Expense[];
  balances: GroupBalance[];
  currentUserId: string;
}

export default function GroupDetailsClient({ group, expenses, balances, currentUserId }: Props) {
  const router = useRouter();

  // Add member
  const [memberEmail, setMemberEmail] = useState("");
  const [memberLoading, setMemberLoading] = useState(false);
  const [memberError, setMemberError] = useState("");

  // Add expense
  const [expDesc, setExpDesc] = useState("");
  const [expAmount, setExpAmount] = useState("");
  const [expPaidBy, setExpPaidBy] = useState(currentUserId);
  const [expParticipants, setExpParticipants] = useState<string[]>(group.members.map(m => m.userId));
  const [expSplit, setExpSplit] = useState("equal");
  const [expLoading, setExpLoading] = useState(false);

  // Record payment
  const [payPayer, setPayPayer] = useState(currentUserId);
  const [payPayee, setPayPayee] = useState("");
  const [payAmount, setPayAmount] = useState("");
  const [payLoading, setPayLoading] = useState(false);

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setMemberLoading(true); setMemberError("");
    const result = await addGroupMember({ groupId: group.id, email: memberEmail });
    if (result.success) { setMemberEmail(""); router.refresh(); }
    else setMemberError(result.error || "Failed");
    setMemberLoading(false);
  };

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!expDesc.trim() || !expAmount || expParticipants.length === 0) return;
    setExpLoading(true);
    const result = await addSharedExpense({
      groupId: group.id,
      description: expDesc,
      amount: parseFloat(expAmount),
      paidById: expPaidBy,
      participantIds: expParticipants,
      splitMethod: expSplit,
    });
    if (result.success) { setExpDesc(""); setExpAmount(""); router.refresh(); }
    setExpLoading(false);
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payPayee || !payAmount) return;
    setPayLoading(true);
    const result = await recordPayment({ groupId: group.id, payerUid: payPayer, payeeUid: payPayee, amount: parseFloat(payAmount) });
    if (result.success) { setPayAmount(""); router.refresh(); }
    setPayLoading(false);
  };

  const toggleParticipant = (uid: string) => {
    setExpParticipants(prev => prev.includes(uid) ? prev.filter(p => p !== uid) : [...prev, uid]);
  };

  const getName = (userId: string) => {
    const m = group.members.find(m => m.userId === userId);
    return m?.user.name || m?.user.email || "Unknown";
  };

  const inputClass = "w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-sm";

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50/50 via-white to-purple-50/50 dark:from-gray-950 dark:via-gray-900 dark:to-indigo-950/20 px-4 sm:px-6 py-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg"><span className="material-icons text-white">groups</span></div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{group.name}</h1>
          </div>
          <Link href="/dashboard" className="flex items-center gap-1 px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white font-medium text-sm rounded-xl transition-colors">
            <span className="material-icons text-sm">arrow_back</span> Back
          </Link>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Members */}
          <div className="bg-white dark:bg-gray-800/60 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700/50 p-5">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2"><span className="material-icons text-green-500">person</span>Members ({group.members.length})</h2>
            <div className="flex flex-wrap gap-2 mb-4">
              {group.members.map(m => (
                <div key={m.id} className="flex items-center gap-2 bg-gray-50 dark:bg-gray-700/50 rounded-full px-3 py-1.5">
                  <div className="w-6 h-6 rounded-full bg-indigo-500 flex items-center justify-center text-white text-xs font-bold">
                    {(m.user.name || m.user.email)[0]?.toUpperCase()}
                  </div>
                  <span className="text-sm text-gray-700 dark:text-gray-300">{m.user.name || m.user.email}</span>
                  {m.userId !== currentUserId && (
                    <button onClick={async () => { await removeGroupMember(group.id, m.userId); router.refresh(); }}
                      className="text-red-400 hover:text-red-600 ml-1"><span className="material-icons text-sm">close</span></button>
                  )}
                </div>
              ))}
            </div>
            <form onSubmit={handleAddMember} className="flex gap-2">
              <input type="email" placeholder="Add member by email" value={memberEmail} onChange={e => setMemberEmail(e.target.value)} required className={inputClass} />
              <button type="submit" disabled={memberLoading} className="px-4 py-2.5 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white font-medium rounded-xl text-sm transition-colors whitespace-nowrap">Add</button>
            </form>
            {memberError && <p className="mt-2 text-sm text-red-500">{memberError}</p>}
          </div>

          {/* Record Payment */}
          <div className="bg-white dark:bg-gray-800/60 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700/50 p-5">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2"><span className="material-icons text-yellow-500">payments</span>Record Payment</h2>
            <form onSubmit={handleRecordPayment} className="space-y-3">
              <select value={payPayer} onChange={e => setPayPayer(e.target.value)} className={inputClass}>
                {group.members.map(m => <option key={m.userId} value={m.userId}>{getName(m.userId)} (Payer)</option>)}
              </select>
              <select value={payPayee} onChange={e => setPayPayee(e.target.value)} required className={inputClass}>
                <option value="">Select recipient...</option>
                {group.members.filter(m => m.userId !== payPayer).map(m => <option key={m.userId} value={m.userId}>{getName(m.userId)}</option>)}
              </select>
              <input type="number" placeholder="Amount" value={payAmount} onChange={e => setPayAmount(e.target.value)} required min="0" step="0.01" className={inputClass} />
              <button type="submit" disabled={payLoading} className="w-full py-2.5 bg-yellow-600 hover:bg-yellow-700 disabled:bg-yellow-400 text-white font-medium rounded-xl text-sm transition-colors">Record Payment</button>
            </form>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Add Expense */}
          <div className="bg-white dark:bg-gray-800/60 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700/50 p-5">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2"><span className="material-icons text-red-500">add_shopping_cart</span>Add Expense</h2>
            <form onSubmit={handleAddExpense} className="space-y-3">
              <input type="text" placeholder="Description" value={expDesc} onChange={e => setExpDesc(e.target.value)} required className={inputClass} />
              <input type="number" placeholder="Amount" value={expAmount} onChange={e => setExpAmount(e.target.value)} required min="0" step="0.01" className={inputClass} />
              <select value={expPaidBy} onChange={e => setExpPaidBy(e.target.value)} className={inputClass}>
                {group.members.map(m => <option key={m.userId} value={m.userId}>{getName(m.userId)}</option>)}
              </select>
              <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">Split among:</label>
                <div className="flex flex-wrap gap-2">
                  {group.members.map(m => (
                    <button key={m.userId} type="button" onClick={() => toggleParticipant(m.userId)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${expParticipants.includes(m.userId) ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300' : 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400'}`}>
                      {getName(m.userId)}
                    </button>
                  ))}
                </div>
              </div>
              <button type="submit" disabled={expLoading} className="w-full py-2.5 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white font-medium rounded-xl text-sm transition-colors">Add Expense</button>
            </form>
          </div>

          {/* Expenses List */}
          <div className="bg-white dark:bg-gray-800/60 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700/50 p-5">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2"><span className="material-icons text-purple-500">list_alt</span>Expenses</h2>
            {expenses.length === 0 ? <p className="text-sm text-gray-400 text-center py-4">No expenses yet.</p> : (
              <ul className="divide-y divide-gray-100 dark:divide-gray-700 max-h-80 overflow-y-auto">
                {expenses.map(exp => (
                  <li key={exp.id} className="py-3 flex justify-between items-start">
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {exp.isPayment ? '💰 ' : ''}{exp.description}
                      </p>
                      <p className="text-xs text-gray-400">
                        {formatCurrency(exp.amount)} · Paid by {exp.paidBy.name || exp.paidBy.email} · {formatDate(exp.createdAt)}
                      </p>
                      <p className="text-xs text-gray-400">
                        Split: {exp.participants.map(p => p.user.name || p.user.email).join(', ')}
                      </p>
                    </div>
                    <button onClick={async () => { await deleteSharedExpense(exp.id, group.id); router.refresh(); }}
                      className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors shrink-0">
                      <span className="material-icons text-sm">delete</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Balances */}
        <div className="bg-white dark:bg-gray-800/60 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700/50 p-6">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2"><span className="material-icons text-indigo-500">account_balance_wallet</span>Balances</h2>
          {balances.length === 0 ? <p className="text-sm text-gray-400">No balances to show.</p> : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {balances.map(b => (
                <div key={b.userId} className={`rounded-xl p-4 border ${b.balance > 0 ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800' : b.balance < 0 ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800' : 'bg-gray-50 dark:bg-gray-700/30 border-gray-200 dark:border-gray-600'}`}>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{b.userName}</p>
                  <p className={`text-lg font-bold ${b.balance > 0 ? 'text-emerald-600' : b.balance < 0 ? 'text-red-600' : 'text-gray-500'}`}>
                    {b.balance > 0 ? '+' : ''}{formatCurrency(b.balance)}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    {b.balance > 0 ? 'Gets back' : b.balance < 0 ? 'Owes' : 'Settled'}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
