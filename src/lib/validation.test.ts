import { describe, expect, it } from "vitest";
import { budgetSchema, dateSchema, moneySchema, profileSchema, transactionSchema } from "./validation";

describe("Account-bound finance inputs", () => {
  it("rejects invalid and nonpositive amounts", () => {
    for (const amount of [0, -1, Infinity, NaN]) expect(moneySchema.safeParse(amount).success).toBe(false);
    expect(moneySchema.parse(1250)).toBe(1250);
  });
  it("rejects impossible dates", () => {
    expect(dateSchema.safeParse("2026-02-30").success).toBe(false);
    expect(dateSchema.parse("2026-12-03")).toBe("2026-12-03");
  });
  it("does not accept client-supplied ownership", () => {
    const parsed = transactionSchema.parse({ type: "income", amount: 100, category_id: null, occurred_on: "2026-12-03", user_id: "another-person" });
    expect(parsed).not.toHaveProperty("user_id");
  });
  it("requires monthly budgets to start on the first day", () => {
    expect(budgetSchema.safeParse({ category_id: "a0000000-0000-4000-8000-000000000001", monthly_limit: 100, month: "2026-12-03" }).success).toBe(false);
  });
  it("preserves a real trimmed profile name", () => {
    expect(profileSchema.parse({ full_name: "  Hassan Ahmed  " }).full_name).toBe("Hassan Ahmed");
  });
});