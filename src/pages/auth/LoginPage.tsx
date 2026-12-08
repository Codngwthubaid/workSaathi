import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowRight, Eye, EyeOff, Loader2, ShieldCheck, Store, UserRound } from "lucide-react";
import { toast } from "sonner";
import { useAuthStore, useCurrentUser } from "@/stores/authStore";
import { loginSchema } from "@/lib/validation";
import { DEMO_ACCOUNTS } from "@/constants";
import { AuthShell } from "@/components/layout/AuthShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type LoginValues = z.infer<typeof loginSchema>;

const demoIcons = [UserRound, Store, ShieldCheck];

export default function LoginPage() {
  const user = useCurrentUser();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const login = useAuthStore((state) => state.login);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const next = searchParams.get("next");
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: "", password: "" },
  });

  useEffect(() => {
    if (user) {
      navigate(user.role === "admin" ? "/admin" : next || "/", { replace: true });
    }
  }, [user, navigate, next]);

  const onSubmit = (values: LoginValues) => {
    setSubmitting(true);
    window.setTimeout(() => {
      const result = login(values.identifier, values.password);
      setSubmitting(false);
      if (!result.success || !result.user) {
        toast.error(result.message);
        return;
      }
      toast.success(result.message);
      const destination =
        next ||
        (result.user.role === "admin" ? "/admin" : result.user.role === "shop_owner" ? "/hire-staff" : "/");
      navigate(destination, { replace: true });
    }, 350);
  };

  const useDemo = (email: string, password: string) => {
    setSubmitting(true);
    window.setTimeout(() => {
      const result = login(email, password);
      setSubmitting(false);
      if (!result.success || !result.user) {
        toast.error(result.message);
        return;
      }
      toast.success(`Signed in as demo ${result.user.role.replace("_", " ")}`);
      navigate(result.user.role === "admin" ? "/admin" : result.user.role === "shop_owner" ? "/hire-staff" : "/", {
        replace: true,
      });
    }, 250);
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in with your email or mobile number to manage bookings, addresses and hiring requests."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="identifier">Email or mobile number</Label>
          <Input
            id="identifier"
            placeholder="you@example.com or 98765 43210"
            autoComplete="username"
            aria-invalid={Boolean(errors.identifier)}
            {...register("identifier")}
          />
          {errors.identifier && <p className="text-xs font-medium text-red-600">{errors.identifier.message}</p>}
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link to="/forgot-password" className="text-[11px] font-bold text-brand-700 hover:underline">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              autoComplete="current-password"
              aria-invalid={Boolean(errors.password)}
              className="pr-11"
              {...register("password")}
            />
            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((current) => !current)}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted hover:text-ink"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && <p className="text-xs font-medium text-red-600">{errors.password.message}</p>}
        </div>
        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
          {submitting ? "Signing in…" : "Sign in"}
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-line" />
        <span className="text-[10px] font-bold uppercase tracking-wider text-muted">Demo quick access</span>
        <div className="h-px flex-1 bg-line" />
      </div>

      <div className="grid gap-2">
        {DEMO_ACCOUNTS.map((account, index) => {
          const Icon = demoIcons[index];
          return (
            <button
              key={account.email}
              type="button"
              onClick={() => useDemo(account.email, account.password)}
              disabled={submitting}
              className="group flex items-center gap-3 rounded-xl border border-line bg-white p-3 text-left transition-colors hover:border-brand-200 hover:bg-brand-50/40 disabled:opacity-60"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700 group-hover:bg-brand-100">
                <Icon className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-extrabold text-ink">{account.role}</span>
                <span className="block truncate text-[10px] text-muted">
                  {account.email} · {account.password}
                </span>
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-brand-700" />
            </button>
          );
        })}
      </div>
      <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-[10px] leading-4 text-amber-800">
        Demo credentials are fictional. LocalStorage authentication is for demonstration only and is not secure for real
        information.
      </p>

      <p className="mt-5 text-center text-sm text-muted">
        New to WorkSaathi?{" "}
        <Link to="/register" className="font-extrabold text-brand-700 hover:underline">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}
