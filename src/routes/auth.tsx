import { useState } from "react";
import { SocialSignIn } from "@/components/auth/social-sign-in";
import { createFileRoute, Link, Outlet, useLocation, useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  AuthField,
  AuthInput,
  AuthLayout,
  PasswordInput,
  friendlyAuthError,
} from "@/components/auth/auth-layout";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign In — PaisaFlow" },
      { name: "description", content: "Sign in to your PaisaFlow account to manage your money." },
      { property: "og:title", content: "Sign In — PaisaFlow" },
      {
        property: "og:description",
        content: "Sign in to your PaisaFlow account to manage your money.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SignInPage,
});

function SignInPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) {
        toast.error(friendlyAuthError(error.message));
        return;
      }
      sessionStorage.removeItem("paisaflow-welcomed");
      await navigate({ to: "/dashboard" });
    } catch {
      toast.error("Sign-in could not finish. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (location.pathname !== "/auth") return <Outlet />;

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to continue managing your money with PaisaFlow."
      footer={
        <>
          Don't have an account?{" "}
          <Link to="/auth/sign-up" className="font-semibold text-primary hover:underline">
            Create one
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <AuthField id="email" label="Email">
          <AuthInput
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            placeholder="you@example.com"
            required
          />
        </AuthField>
        <AuthField id="password" label="Password">
          <PasswordInput
            id="password"
            value={password}
            onChange={setPassword}
            autoComplete="current-password"
            placeholder="Your password"
            required
          />
        </AuthField>
        <div className="flex justify-end">
          <Link
            to="/forgot-password"
            className="text-sm text-muted-foreground transition-colors hover:text-primary"
          >
            Forgot password?
          </Link>
        </div>
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Signing in…" : "Sign In"}
        </Button>
      </form>
      <SocialSignIn />
      <Outlet />
    </AuthLayout>
  );
}
