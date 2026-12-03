import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Budget, Category, Profile, SavingsGoal, Transaction } from "@/lib/types";

import { profileSchema, categorySchema, transactionSchema, updateTransactionSchema, transactionFilterSchema, budgetSchema, goalSchema, contributionSchema, idSchema, dateSchema } from "./validation";

/**
 * PaisaFlow server data layer.
 * Every function requires an authenticated session; RLS scopes all rows
 * to the signed-in user.
 */

export const getProfile = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<Profile> => {
    const { data, error } = await context.supabase
      .from("profiles")
      .select("id, full_name, currency")
      .eq("id", context.userId)
      .single();
    if (error) throw new Error(error.message);
    return data as Profile;
  });

export const updateProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => profileSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("profiles")
      .update({ full_name: data.full_name.trim(), updated_at: new Date().toISOString() })
      .eq("id", context.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const listTransactions = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => transactionFilterSchema.parse(input ?? {}))
  .handler(async ({ data, context }): Promise<Transaction[]> => {
    let query = context.supabase
      .from("transactions")
      .select("id, type, amount, category_id, occurred_on, note")
      .eq("user_id", context.userId)
      .order("occurred_on", { ascending: false })
      .limit(data.limit ?? 1000);
    if (data.type) query = query.eq("type", data.type);
    if (data.from) query = query.gte("occurred_on", data.from);
    if (data.to) query = query.lte("occurred_on", data.to);
    const { data: rows, error } = await query;
    if (error) throw new Error(error.message);
    return (rows ?? []) as unknown as Transaction[];
  });

export const listCategories = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<Category[]> => {
    const { data, error } = await context.supabase
      .from("categories")
      .select("id, name, kind, color")
      .eq("user_id", context.userId)
      .order("kind", { ascending: true })
      .order("name", { ascending: true });
    if (error) throw new Error(error.message);
    return (data ?? []) as unknown as Category[];
  });

export const addCategory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => categorySchema.parse(input))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("categories").insert({
      user_id: context.userId,
      name: data.name.trim(),
      kind: data.kind,
      color: data.color ?? "#1e3a5f",
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const addTransaction = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => transactionSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("transactions").insert({
      user_id: context.userId,
      type: data.type,
      amount: data.amount,
      category_id: data.category_id,
      occurred_on: data.occurred_on,
      note: data.note?.trim() || null,
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const updateTransaction = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => updateTransactionSchema.parse(input))
  .handler(async ({ data, context }) => {
    if (!(data.amount > 0)) throw new Error("Amount must be positive");
    const { data: rows, error } = await context.supabase
      .from("transactions")
      .update({
        type: data.type,
        amount: data.amount,
        category_id: data.category_id,
        occurred_on: data.occurred_on,
        note: data.note?.trim() || null,
      })
      .eq("id", data.id)
      .eq("user_id", context.userId)
      .select("id");
    if (error) throw new Error(error.message);
    if (!rows || rows.length === 0) throw new Error("Transaction not found");
    return { ok: true };
  });

export const deleteTransaction = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => idSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { data: rows, error } = await context.supabase
      .from("transactions")
      .delete()
      .eq("id", data.id)
      .eq("user_id", context.userId)
      .select("id");
    if (error) throw new Error(error.message);
    if (!rows || rows.length === 0) throw new Error("Transaction not found");
    return { ok: true };
  });

export const listBudgets = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { month: string } | undefined) => input ? { month: dateSchema.parse(input.month) } : { month: "" })
  .handler(async ({ data, context }): Promise<Budget[]> => {
    let query = context.supabase
      .from("budgets")
      .select("id, category_id, monthly_limit, month")
      .eq("user_id", context.userId)
      .order("created_at", { ascending: true });
    if (data.month) query = query.eq("month", data.month);
    const { data: rows, error } = await query;
    if (error) throw new Error(error.message);
    return (rows ?? []) as unknown as Budget[];
  });

export const upsertBudget = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => budgetSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("budgets").upsert(
      {
        user_id: context.userId,
        category_id: data.category_id,
        monthly_limit: data.monthly_limit,
        month: data.month,
      },
      { onConflict: "user_id,category_id,month" },
    );
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deleteBudget = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => idSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { data: rows, error } = await context.supabase.from("budgets").delete().eq("id", data.id).eq("user_id", context.userId).select("id");
    if (error) throw new Error(error.message);
    if (!rows?.length) throw new Error("Budget not found");
    return { ok: true };
  });

export const listGoals = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<SavingsGoal[]> => {
    const { data, error } = await context.supabase
      .from("savings_goals")
      .select("id, name, target_amount, saved_amount, icon")
      .eq("user_id", context.userId)
      .order("created_at", { ascending: true });
    if (error) throw new Error(error.message);
    return (data ?? []) as unknown as SavingsGoal[];
  });

export const addGoal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => goalSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("savings_goals").insert({
      user_id: context.userId,
      name: data.name.trim(),
      target_amount: data.target_amount,
      icon: data.icon ?? "target",
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const contributeGoal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => contributionSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase
      .from("savings_goals")
      .select("saved_amount")
      .eq("user_id", context.userId)
      .eq("id", data.id)
      .single();
    if (error) throw new Error(error.message);
    const saved = Number(row?.saved_amount ?? 0) + data.amount;
    const { error: upErr } = await context.supabase
      .from("savings_goals")
      .update({ saved_amount: saved })
      .eq("id", data.id)
      .eq("user_id", context.userId);
    if (upErr) throw new Error(upErr.message);
    return { ok: true };
  });

export const deleteGoal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => idSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { data: rows, error } = await context.supabase.from("savings_goals").delete().eq("id", data.id).eq("user_id", context.userId).select("id");
    if (error) throw new Error(error.message);
    if (!rows?.length) throw new Error("Savings goal not found");
    return { ok: true };
  });
