import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AuthLayout } from "@/components/auth/auth-layout";

/**
 * Session-aware entry: signed-in users land on the dashboard via the
 * `_authenticated` gate; everyone else is sent to sign-in by that same gate.
 */
export const Route = createFileRoute("/")({
  component: AccountEntry,
  head: () => ({
    meta: [
      { title: "PaisaFlow — Personal Finance Manager" },
      { property: "og:title", content: "PaisaFlow — Personal Finance Manager" },
      { property: "og:description", content: "Your personal income, expenses, budgets and savings in PaisaFlow." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      {
        name: "description",
        content:
          "PaisaFlow helps you track income, expenses, budgets, savings and reports in one elegant personal finance dashboard.",
      },
    ],
  }),
});

function AccountEntry() {
  const navigate = useNavigate();
  useEffect(() => {
    let active = true;
    void supabase.auth.getUser().then(({ data: { user } }) => {
      if (active) void navigate({ to: user ? "/dashboard" : "/auth", replace: true });
    }).catch(() => { if (active) void navigate({ to: "/auth", replace: true }); });
    return () => { active = false; };
  }, [navigate]);
  return <AuthLayout title="PaisaFlow" subtitle="Opening your account…"><div role="status" className="h-1 animate-pulse bg-primary" /></AuthLayout>;
}
