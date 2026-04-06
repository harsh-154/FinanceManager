import { z } from "zod";

// ── Auth ──────────────────────────────────────
export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

// ── Finance ───────────────────────────────────
export const incomeSchema = z.object({
  source: z.string().min(1, "Source is required").max(100),
  amount: z.number().positive("Amount must be positive").max(99999999.99),
});

export const expenseSchema = z.object({
  category: z.string().min(1, "Category is required"),
  amount: z.number().positive("Amount must be positive").max(99999999.99),
  description: z.string().max(500).optional(),
});

export const billSchema = z.object({
  name: z.string().min(1, "Bill name is required").max(200),
  amount: z.number().positive("Amount must be positive").max(99999999.99),
  dueDate: z.string().min(1, "Due date is required"),
  isRecurring: z.boolean().optional().default(false),
  category: z.string().optional().default("General"),
});

// ── Splitwise ─────────────────────────────────
export const createGroupSchema = z.object({
  name: z.string().min(1, "Group name is required").max(100),
});

export const addMemberSchema = z.object({
  groupId: z.string().min(1),
  email: z.string().email("Invalid email address"),
});

export const sharedExpenseSchema = z.object({
  groupId: z.string().min(1),
  description: z.string().min(1, "Description is required").max(500),
  amount: z.number().positive("Amount must be positive").max(99999999.99),
  paidById: z.string().min(1),
  participantIds: z.array(z.string()).min(1, "At least one participant"),
  splitMethod: z.enum(["equal", "exact"]).default("equal"),
  exactAmounts: z.record(z.string(), z.number()).optional(),
});

export const recordPaymentSchema = z.object({
  groupId: z.string().min(1),
  payerUid: z.string().min(1),
  payeeUid: z.string().min(1),
  amount: z.number().positive("Amount must be positive"),
});

// ── Profile ───────────────────────────────────
export const updateProfileSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
});

// ── Bill Scanner ──────────────────────────────
export const saveScanResultSchema = z.object({
  totalAmount: z.number().positive(),
  category: z.enum(["expense", "income"]),
  description: z.string().optional(),
  source: z.string().optional(),
  expenseCategory: z.string().optional(),
  parsedData: z.any().optional(),
  rawText: z.string().optional(),
});
