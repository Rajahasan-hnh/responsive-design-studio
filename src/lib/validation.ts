import { z } from "zod";

export const idSchema = z.object({ id: z.string().uuid() });
export const moneySchema = z.number().finite().positive().max(999999999999.99);
export const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((value) => {
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}, "Enter a valid date");
export const profileSchema = z.object({ full_name: z.string().trim().min(2).max(100) });
export const categorySchema = z.object({ name: z.string().trim().min(1).max(80), kind: z.enum(["income", "expense"]), color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional() });
export const transactionSchema = z.object({ type: z.enum(["income", "expense"]), amount: moneySchema, category_id: z.string().uuid().nullable(), occurred_on: dateSchema, note: z.string().trim().max(1000).nullable().optional() });
export const updateTransactionSchema = transactionSchema.extend({ id: z.string().uuid() });
export const transactionFilterSchema = z.object({ from: dateSchema.optional(), to: dateSchema.optional(), type: z.enum(["income", "expense"]).optional(), limit: z.number().int().min(1).max(1000).optional() });
export const budgetSchema = z.object({ category_id: z.string().uuid(), monthly_limit: moneySchema, month: dateSchema.refine((value) => value.endsWith("-01"), "Choose the first day of the month") });
export const goalSchema = z.object({ name: z.string().trim().min(1).max(100), target_amount: moneySchema, icon: z.string().max(40).optional() });
export const contributionSchema = idSchema.extend({ amount: moneySchema });