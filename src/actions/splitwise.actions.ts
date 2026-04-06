"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import {
  createGroupSchema,
  addMemberSchema,
  sharedExpenseSchema,
  recordPaymentSchema,
} from "@/lib/validators";
import { revalidatePath } from "next/cache";
import type { ActionResult } from "@/lib/utils";
import type { GroupBalance } from "@/types";

async function getSessionUserId(): Promise<string> {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");
  return session.user.id;
}

// ── Group CRUD ────────────────────────────────

export async function getGroups() {
  const userId = await getSessionUserId();
  const groups = await prisma.group.findMany({
    where: { members: { some: { userId } } },
    include: {
      members: {
        include: {
          user: { select: { id: true, name: true, email: true, image: true } },
        },
      },
      _count: { select: { expenses: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return groups;
}

export async function createGroup(data: {
  name: string;
}): Promise<ActionResult<{ id: string }>> {
  try {
    const userId = await getSessionUserId();
    const validated = createGroupSchema.parse(data);

    const group = await prisma.group.create({
      data: {
        name: validated.name.trim(),
        createdById: userId,
        members: {
          create: { userId },
        },
      },
    });

    revalidatePath("/dashboard");
    return { success: true, data: { id: group.id } };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to create group",
    };
  }
}

export async function addGroupMember(data: {
  groupId: string;
  email: string;
}): Promise<ActionResult> {
  try {
    const validated = addMemberSchema.parse(data);

    const user = await prisma.user.findUnique({
      where: { email: validated.email },
    });
    if (!user) return { success: false, error: `User with email "${validated.email}" not found.` };

    const existing = await prisma.groupMember.findUnique({
      where: {
        groupId_userId: { groupId: validated.groupId, userId: user.id },
      },
    });
    if (existing) return { success: false, error: "User is already a member." };

    await prisma.groupMember.create({
      data: { groupId: validated.groupId, userId: user.id },
    });

    revalidatePath(`/group/${validated.groupId}`);
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to add member",
    };
  }
}

export async function removeGroupMember(
  groupId: string,
  memberUserId: string
): Promise<ActionResult> {
  try {
    await prisma.groupMember.deleteMany({
      where: { groupId, userId: memberUserId },
    });
    revalidatePath(`/group/${groupId}`);
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to remove member",
    };
  }
}

export async function deleteGroup(groupId: string): Promise<ActionResult> {
  try {
    await prisma.group.delete({ where: { id: groupId } });
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to delete group",
    };
  }
}

// ── Shared Expense CRUD ───────────────────────

export async function getGroupExpenses(groupId: string) {
  const expenses = await prisma.sharedExpense.findMany({
    where: { groupId },
    include: {
      paidBy: { select: { id: true, name: true, email: true } },
      createdBy: { select: { id: true, name: true, email: true } },
      participants: {
        include: {
          user: { select: { id: true, name: true, email: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return expenses.map((e:any) => ({
    ...e,
    amount: Number(e.amount),
    participants: e.participants.map((p:any) => ({
      ...p,
      exactAmount: p.exactAmount ? Number(p.exactAmount) : null,
    })),
  }));
}

export async function addSharedExpense(data: {
  groupId: string;
  description: string;
  amount: number;
  paidById: string;
  participantIds: string[];
  splitMethod?: string;
  exactAmounts?: Record<string, number>;
}): Promise<ActionResult> {
  try {
    const userId = await getSessionUserId();
    const validated = sharedExpenseSchema.parse(data);

    await prisma.sharedExpense.create({
      data: {
        groupId: validated.groupId,
        description: validated.description.trim(),
        amount: validated.amount,
        paidById: validated.paidById,
        splitMethod: validated.splitMethod,
        createdById: userId,
        participants: {
          create: validated.participantIds.map((pid) => ({
            userId: pid,
            exactAmount:
              validated.splitMethod === "exact"
                ? validated.exactAmounts?.[pid] ?? null
                : null,
          })),
        },
      },
    });

    revalidatePath(`/group/${validated.groupId}`);
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to add expense",
    };
  }
}

export async function deleteSharedExpense(
  expenseId: string,
  groupId: string
): Promise<ActionResult> {
  try {
    await prisma.sharedExpense.delete({ where: { id: expenseId } });
    revalidatePath(`/group/${groupId}`);
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to delete expense",
    };
  }
}

export async function updateSharedExpense(
  expenseId: string,
  data: {
    description?: string;
    amount?: number;
    paidById?: string;
    participantIds?: string[];
    splitMethod?: string;
    exactAmounts?: Record<string, number>;
  }
): Promise<ActionResult> {
  try {
    const expense = await prisma.sharedExpense.findUnique({
      where: { id: expenseId },
    });
    if (!expense) return { success: false, error: "Expense not found" };

    await prisma.$transaction(async (tx:any) => {
      // Update the expense
      await tx.sharedExpense.update({
        where: { id: expenseId },
        data: {
          description: data.description?.trim(),
          amount: data.amount,
          paidById: data.paidById,
          splitMethod: data.splitMethod,
        },
      });

      // Update participants if provided
      if (data.participantIds) {
        await tx.expenseParticipant.deleteMany({
          where: { sharedExpenseId: expenseId },
        });
        await tx.expenseParticipant.createMany({
          data: data.participantIds.map((pid) => ({
            sharedExpenseId: expenseId,
            userId: pid,
            exactAmount:
              data.splitMethod === "exact"
                ? data.exactAmounts?.[pid] ?? null
                : null,
          })),
        });
      }
    });

    revalidatePath(`/group/${expense.groupId}`);
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to update expense",
    };
  }
}

export async function recordPayment(data: {
  groupId: string;
  payerUid: string;
  payeeUid: string;
  amount: number;
}): Promise<ActionResult> {
  try {
    const userId = await getSessionUserId();
    const validated = recordPaymentSchema.parse(data);

    const payer = await prisma.user.findUnique({
      where: { id: validated.payerUid },
      select: { name: true, email: true },
    });
    const payee = await prisma.user.findUnique({
      where: { id: validated.payeeUid },
      select: { name: true, email: true },
    });

    await prisma.sharedExpense.create({
      data: {
        groupId: validated.groupId,
        description: `Payment from ${payer?.name || payer?.email} to ${payee?.name || payee?.email}`,
        amount: validated.amount,
        paidById: validated.payerUid,
        splitMethod: "exact",
        isPayment: true,
        createdById: userId,
        participants: {
          create: {
            userId: validated.payeeUid,
            exactAmount: validated.amount,
          },
        },
      },
    });

    revalidatePath(`/group/${validated.groupId}`);
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to record payment",
    };
  }
}

// ── Balance Calculation ───────────────────────

export async function calculateGroupBalances(
  groupId: string
): Promise<GroupBalance[]> {
  const group = await prisma.group.findUnique({
    where: { id: groupId },
    include: {
      members: {
        include: {
          user: { select: { id: true, name: true, email: true } },
        },
      },
      expenses: {
        include: {
          participants: true,
        },
      },
    },
  });

  if (!group) return [];

  const balances: Record<string, number> = {};
  group.members.forEach((m:any) => {
    balances[m.userId] = 0;
  });

  group.expenses.forEach((expense:any) => {
    const amount = Number(expense.amount);

    if (expense.isPayment) {
      balances[expense.paidById] = (balances[expense.paidById] ?? 0) - amount;
      expense.participants.forEach((p:any) => {
        balances[p.userId] = (balances[p.userId] ?? 0) + amount;
      });
      return;
    }

    balances[expense.paidById] = (balances[expense.paidById] ?? 0) + amount;

    const validParticipants = expense.participants.filter(
      (p:any) => balances[p.userId] !== undefined
    );

    if (expense.splitMethod === "equal") {
      const share = amount / validParticipants.length;
      validParticipants.forEach((p:any) => {
        balances[p.userId] = (balances[p.userId] ?? 0) - share;
      });
    } else if (expense.splitMethod === "exact") {
      validParticipants.forEach((p:any) => {
        const exactShare = Number(p.exactAmount ?? 0);
        balances[p.userId] = (balances[p.userId] ?? 0) - exactShare;
      });
    }
  });

  return group.members.map((m:any) => ({
    userId: m.userId,
    userName: m.user.name || m.user.email,
    balance: Math.round((balances[m.userId] ?? 0) * 100) / 100,
  }));
}

export async function getAllGroupBalanceSummaries() {
  const userId = await getSessionUserId();
  const groups = await prisma.group.findMany({
    where: { members: { some: { userId } } },
    select: { id: true, name: true },
  });

  const summaries = await Promise.all(
    groups.map(async (group: { id: string; name: string }) => {
      const balances = await calculateGroupBalances(group.id);
      const myBalance = balances.find((b) => b.userId === userId)?.balance ?? 0;
      return {
        groupName: group.name,
        groupId: group.id,
        balance: myBalance,
      };
    })
  );

  return summaries;
}
