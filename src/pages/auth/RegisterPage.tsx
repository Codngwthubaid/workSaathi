import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, BriefcaseBusiness, Check, Eye, EyeOff, Loader2, Store, UserRound } from "lucide-react";
import { toast } from "sonner";
import type { z } from "zod";
import { registerSchema, type RegisterFormValues } from "@/lib/validation";
import { AuthShell } from "@/components/layout/AuthShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { useDataStore } from "@/stores/dataStore";
import { useAuthStore } from "@/stores/authStore";

export default function RegisterPage() {
  const navigate = useNavigate();
  const addUser = useDataStore((state) => state.addUser);
  const setSession = useAuthStore((state) => state.setSession);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
      accountType: "customer",
      terms: false as unknown as true,
    },
  });

  const accountType = watch("accountType");
  const password = watch("password");

  const onSubmit = (values: RegisterFormValues) => {
    setSubmitting(true);
    window.setTimeout(() => {
      const result = addUser({
        fullName: values.fullName,
        email: values.email,
        phone: values.phone,
        password: values.password,
        role: values.accountType,
        businessProfile:
          values.accountType === "shop_owner"
            ? {
                shopName: `${values.fullName.split(" ")[0]}'s Business`,
                businessType: "Local business",
                ownerName: values.fullName,
                address: "Add your shop address",
                locality: "Civil Lines",
                phone: values.phone,
                description: "Tell customers about your business and hiring needs.",
              }
            : undefined,
      });
      setSubmitting(false);
      if (!result.success || !result.user) {
        toast.error(result.message);
        return;
      }
      setSession({ userId: result.user.id, loggedInAt: new Date().toISOString() });
      useDataStore.getState().addNotification({
        userId: result.user.id,
        title: `Welcome to WorkSaathi, ${values.fullName.split(" ")[0]}!`,
        message:
          values.accountType === "shop_owner"
            ? "Complete your business profile, then browse local workers to post your first hiring request."
            : "Browse trusted local services, save your addresses and book your first home service.",
        type: "system",
        link: values.accountType === "shop_owner" ? "/business/profile" : "/services",
      });
      toast.success("Your WorkSaathi account is ready!");
      navigate(values.accountType === "shop_owner" ? "/business/profile" : "/", { replace: true });
    }, 400);
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Choose how you want to use WorkSaathi. You can update your details later from your profile."
      sideTitle="One account. Home services and shop hiring."
      sideText="Join the local WorkSaathi demo community — whether you need help at home or the right person for your shop."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <Label className="mb-2 block">I am signing up as</Label>
          <Controller
            control={control}
            name="accountType"
            render={({ field }) => (
              <div className="grid grid-cols-2 gap-2">
                {[
                  { value: "customer" as const, label: "Customer", icon: UserRound, description: "Book home services" },
                  { value: "shop_owner" as const, label: "Shop Owner", icon: Store, description: "Hire local staff" },
                ].map((option) => {
                  const selected = field.value === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => field.onChange(option.value)}
                      className={cn(
                        "relative flex flex-col items-start gap-1 rounded-xl border p-3 text-left transition-all",
                        selected
                          ? "border-brand-400 bg-brand-50 ring-2 ring-brand-100"
                          : "border-line bg-white hover:border-brand-200",
                      )}
                    >
                      <span className="flex w-full items-center justify-between">
                        <option.icon className={cn("h-4 w-4", selected ? "text-brand-700" : "text-muted")} />
                        {selected && (
                          <span className="flex h-4 w-4 items-center justify-center rounded-full bg-brand-700 text-white">
                            <Check className="h-2.5 w-2.5" />
                          </span>
                        )}
                      </span>
                      <span className="text-xs font-extrabold">{option.label}</span>
                      <span className="text-[10px] text-muted">{option.description}</span>
                    </button>
                  );
                })}
              </div>
            )}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="fullName">Full name</Label>
          <Input id="fullName" placeholder="e.g. Ayesha Khan" autoComplete="name" {...register("fullName")} />
          {errors.fullName && <p className="text-xs font-medium text-red-600">{errors.fullName.message}</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="email">Email address</Label>
            <Input id="email" type="email" placeholder="you@example.com" autoComplete="email" {...register("email")} />
            {errors.email && <p className="text-xs font-medium text-red-600">{errors.email.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="phone">Mobile number</Label>
            <Input id="phone" placeholder="98765 43210" autoComplete="tel" {...register("phone")} />
            {errors.phone && <p className="text-xs font-medium text-red-600">{errors.phone.message}</p>}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="At least 8 characters"
                autoComplete="new-password"
                className="pr-10"
                {...register("password")}
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((current) => !current)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && <p className="text-xs font-medium text-red-600">{errors.password.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="confirmPassword">Confirm password</Label>
            <div className="relative">
              <Input
                id="confirmPassword"
                type={showConfirm ? "text" : "password"}
                placeholder="Repeat password"
                autoComplete="new-password"
                className="pr-10"
                {...register("confirmPassword")}
              />
              <button
                type="button"
                aria-label={showConfirm ? "Hide password" : "Show password"}
                onClick={() => setShowConfirm((current) => !current)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
              >
                {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.confirmPassword && <p className="text-xs font-medium text-red-600">{errors.confirmPassword.message}</p>}
          </div>
        </div>

        {password && (
          <div className="rounded-lg bg-surface p-2.5">
            <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold text-muted">
              <BriefcaseBusiness className="h-3 w-3" /> Password strength
            </div>
            <div className="flex gap-1">
              {[1, 2, 3].map((level) => {
                const score =
                  Number(password.length >= 8) +
                  Number(/[A-Z]/.test(password)) +
                  Number(/\d/.test(password)) +
                  Number(/[^A-Za-z0-9]/.test(password));
                const active = score >= level * 1.2;
                return (
                  <span
                    key={level}
                    className={cn(
                      "h-1 flex-1 rounded-full",
                      active ? (level < 3 ? "bg-amber-400" : "bg-green-500") : "bg-neutral-200",
                    )}
                  />
                );
              })}
            </div>
            <p className="mt-1 text-[9px] text-muted">Use 8+ characters with uppercase, number and a special character.</p>
          </div>
        )}

        <Controller
          control={control}
          name="terms"
          render={({ field }) => (
            <div>
              <div className="flex items-start gap-2.5">
                <Checkbox
                  id="terms"
                  checked={field.value}
                  onCheckedChange={(checked) => field.onChange(checked === true)}
                  className="mt-0.5"
                />
                <label htmlFor="terms" className="text-xs leading-5 text-muted">
                  I agree to the{" "}
                  <Link to="/terms-and-conditions" className="font-semibold text-brand-700 hover:underline">
                    Terms and Conditions
                  </Link>{" "}
                  and{" "}
                  <Link to="/privacy-policy" className="font-semibold text-brand-700 hover:underline">
                    Privacy Policy
                  </Link>
                  . I understand this is a demo app.
                </label>
              </div>
              {errors.terms && <p className="mt-1 text-xs font-medium text-red-600">{errors.terms.message}</p>}
            </div>
          )}
        />

        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
          {submitting ? "Creating account…" : accountType === "shop_owner" ? "Create business account" : "Create customer account"}
        </Button>
      </form>

      <p className="mt-5 text-center text-sm text-muted">
        Already registered?{" "}
        <Link to="/login" className="font-extrabold text-brand-700 hover:underline">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
