"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { incomeSchema, expenseSchema, billSchema } from "@/lib/validators";
import { revalidatePath } from "next/cache";
import type { ActionResult } from "@/lib/utils";

// ── Helper ────────────────────────────────────
async function getSessionUserId(): Promise<string> {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");
  return session.user.id;
}

// ── Income Actions ────────────────────────────

export async function getIncomes() {
  const userId = await getSessionUserId();
  const incomes = await prisma.income.findMany({
    where: { userId },
    orderBy: { date: "desc" },
  });
  return incomes.map((i: any) => ({
    ...i,
    amount: Number(i.amount),
  }));
}

export async function addIncome(data: {
  source: string;
  amount: number;
}): Promise<ActionResult> {
  try {
    const userId = await getSessionUserId();
    const validated = incomeSchema.parse(data);

    await prisma.income.create({
      data: {
        userId,
        source: validated.source.trim(),
        amount: validated.amount,
      },
    });

    revalidatePath("/personal-finance");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to add income",
    };
  }
}

export async function deleteIncome(id: string): Promise<ActionResult> {
  try {
    const userId = await getSessionUserId();
    await prisma.income.deleteMany({ where: { id, userId } });
    revalidatePath("/personal-finance");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to delete income",
    };
  }
}

// ── Expense Actions ───────────────────────────

export async function getExpenses() {
  const userId = await getSessionUserId();
  const expenses = await prisma.expense.findMany({
    where: { userId },
    orderBy: { date: "desc" },
  });
  return expenses.map((e: any) => ({
    ...e,
    amount: Number(e.amount),
  }));
}

export async function addExpense(data: {
  category: string;
  amount: number;
  description?: string;
}): Promise<ActionResult> {
  try {
    const userId = await getSessionUserId();
    const validated = expenseSchema.parse(data);

    await prisma.expense.create({
      data: {
        userId,
        category: validated.category,
        amount: validated.amount,
        description: validated.description?.trim() || null,
      },
    });

    revalidatePath("/personal-finance");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to add expense",
    };
  }
}

export async function deleteExpense(id: string): Promise<ActionResult> {
  try {
    const userId = await getSessionUserId();
    await prisma.expense.deleteMany({ where: { id, userId } });
    revalidatePath("/personal-finance");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to delete expense",
    };
  }
}

// ── Bill Actions ──────────────────────────────

export async function getBills() {
  const userId = await getSessionUserId();
  const bills = await prisma.bill.findMany({
    where: { userId },
    orderBy: { dueDate: "asc" },
  });
  return bills.map((b: any) => ({
    ...b,
    amount: Number(b.amount),
  }));
}

export async function addBill(data: {
  name: string;
  amount: number;
  dueDate: string;
  isRecurring?: boolean;
  category?: string;
}): Promise<ActionResult> {
  try {
    const userId = await getSessionUserId();
    const validated = billSchema.parse(data);

    await prisma.bill.create({
      data: {
        userId,
        name: validated.name.trim(),
        amount: validated.amount,
        dueDate: new Date(validated.dueDate),
        isRecurring: validated.isRecurring,
        category: validated.category,
      },
    });

    revalidatePath("/personal-finance");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to add bill",
    };
  }
}

export async function toggleBillPaid(billId: string): Promise<ActionResult> {
  try {
    const userId = await getSessionUserId();
    const bill = await prisma.bill.findFirst({
      where: { id: billId, userId },
    });

    if (!bill) return { success: false, error: "Bill not found" };

    await prisma.bill.update({
      where: { id: billId },
      data: {
        isPaid: !bill.isPaid,
        paidAt: !bill.isPaid ? new Date() : null,
      },
    });

    revalidatePath("/personal-finance");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to update bill",
    };
  }
}

export async function deleteBill(id: string): Promise<ActionResult> {
  try {
    const userId = await getSessionUserId();
    await prisma.bill.deleteMany({ where: { id, userId } });
    revalidatePath("/personal-finance");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to delete bill",
    };
  }
}

// ── Summary ───────────────────────────────────

export async function getFinanceSummary() {
  const userId = await getSessionUserId();

  const [incomeAgg, expenseAgg, paidBillsAgg] = await Promise.all([
    prisma.income.aggregate({
      where: { userId },
      _sum: { amount: true },
    }),
    prisma.expense.aggregate({
      where: { userId },
      _sum: { amount: true },
    }),
    prisma.bill.aggregate({
      where: { userId, isPaid: true },
      _sum: { amount: true },
    }),
  ]);

  const totalIncome = Number(incomeAgg._sum.amount ?? 0);
  const totalExpenses = Number(expenseAgg._sum.amount ?? 0);
  const totalPaidBills = Number(paidBillsAgg._sum.amount ?? 0);

  return {
    totalIncome,
    totalExpenses,
    totalPaidBills,
    availableBalance: totalIncome - totalExpenses - totalPaidBills,
  };
}
