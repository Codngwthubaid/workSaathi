import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff, Loader2, MailCheck, ShieldQuestion } from "lucide-react";
import { toast } from "sonner";
import type { z } from "zod";
import {
  forgotPasswordSchema,
  resetPasswordSchema,
} from "@/lib/validation";
import { AuthShell } from "@/components/layout/AuthShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDataStore } from "@/stores/dataStore";
import { hashPassword } from "@/lib/utils";
import type { User } from "@/types";

type ForgotValues = z.infer<typeof forgotPasswordSchema>;
type ResetValues = z.infer<typeof resetPasswordSchema>;

const maskEmail = (email: string) => {
  const [name, domain] = email.split("@");
  return `${name.slice(0, 2)}***@${domain}`;
};
const maskPhone = (phone: string) => `${phone.slice(0, 5)} *** ${phone.slice(-2)}`;

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const users = useDataStore((state) => state.users);
  const updateUser = useDataStore((state) => state.updateUser);
  const addNotification = useDataStore((state) => state.addNotification);
  const [stage, setStage] = useState<"identify" | "reset" | "done">("identify");
  const [matchedUser, setMatchedUser] = useState<User | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const identifyForm = useForm<ForgotValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { identifier: "" },
  });
  const resetForm = useForm<ResetValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  const normalizePhone = (value: string) => value.replace(/\D/g, "").slice(-10);

  const identify = (values: ForgotValues) => {
    setSubmitting(true);
    window.setTimeout(() => {
      const needle = values.identifier.trim().toLowerCase();
      const phoneNeedle = normalizePhone(values.identifier);
      const found = users.find(
        (user) =>
          user.email.toLowerCase() === needle ||
          (phoneNeedle.length === 10 && normalizePhone(user.phone) === phoneNeedle),
      );
      setSubmitting(false);
      if (!found) {
        identifyForm.setError("identifier", {
          message: "No WorkSaathi account matches this email or mobile number.",
        });
        return;
      }
      setMatchedUser(found);
      setStage("reset");
      toast.success("Demo identity verified. You can set a new password.");
    }, 500);
  };

  const reset = (values: ResetValues) => {
    if (!matchedUser) return;
    setSubmitting(true);
    window.setTimeout(() => {
      updateUser(matchedUser.id, { passwordHash: hashPassword(values.password) });
      addNotification({
        userId: matchedUser.id,
        title: "Demo password reset",
        message: "Your WorkSaathi demo password was reset using the simulated recovery flow.",
        type: "system",
        link: "/login",
      });
      setSubmitting(false);
      setStage("done");
      toast.success("Password updated for this demo account.");
    }, 500);
  };

  return (
    <AuthShell
      title="Reset your password"
      subtitle="Demo recovery is simulated locally. No real email or SMS will be sent."
      sideTitle="A simple way back into your account."
      sideText="WorkSaathi's demo password reset verifies your saved email or mobile, then securely hashes a new password in LocalStorage."
    >
      {stage === "identify" && (
        <form onSubmit={identifyForm.handleSubmit(identify)} className="space-y-4" noValidate>
          <div className="mb-2 flex items-start gap-2.5 rounded-xl border border-brand-100 bg-brand-50 p-3">
            <ShieldQuestion className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" />
            <p className="text-[11px] leading-5 text-brand-900">
              Enter the email or mobile number used for your WorkSaathi account. For examiners, try{" "}
              <span className="font-bold">customer@worksaathi.example</span>.
            </p>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="identifier">Email or mobile number</Label>
            <Input
              id="identifier"
              placeholder="you@example.com or 98765 43210"
              {...identifyForm.register("identifier")}
            />
            {identifyForm.formState.errors.identifier && (
              <p className="text-xs font-medium text-red-600">{identifyForm.formState.errors.identifier.message}</p>
            )}
          </div>
          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <MailCheck className="h-4 w-4" />}
            {submitting ? "Checking account…" : "Verify account"}
          </Button>
          <Button asChild type="button" variant="ghost" className="w-full">
            <Link to="/login">
              <ArrowLeft className="h-4 w-4" /> Back to sign in
            </Link>
          </Button>
        </form>
      )}

      {stage === "reset" && matchedUser && (
        <form onSubmit={resetForm.handleSubmit(reset)} className="space-y-4" noValidate>
          <div className="rounded-xl border border-green-200 bg-green-50 p-3">
            <p className="flex items-center gap-1.5 text-xs font-extrabold text-green-800">
              <MailCheck className="h-4 w-4" /> Account verified
            </p>
            <p className="mt-1 text-[11px] text-green-700">
              {maskEmail(matchedUser.email)} · {maskPhone(matchedUser.phone)}
            </p>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">New password</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="At least 8 characters"
                className="pr-10"
                {...resetForm.register("password")}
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
            {resetForm.formState.errors.password && (
              <p className="text-xs font-medium text-red-600">{resetForm.formState.errors.password.message}</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="confirmPassword">Confirm new password</Label>
            <Input
              id="confirmPassword"
              type={showPassword ? "text" : "password"}
              placeholder="Repeat password"
              {...resetForm.register("confirmPassword")}
            />
            {resetForm.formState.errors.confirmPassword && (
              <p className="text-xs font-medium text-red-600">
                {resetForm.formState.errors.confirmPassword.message}
              </p>
            )}
          </div>
          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
            {submitting ? "Updating password…" : "Set new password"}
          </Button>
          <Button
            type="button"
            variant="ghost"
            className="w-full"
            onClick={() => {
              setMatchedUser(null);
              setStage("identify");
            }}
          >
            Use a different account
          </Button>
        </form>
      )}

      {stage === "done" && (
        <div className="py-4 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-50 text-green-700">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <h2 className="text-lg font-extrabold">Password updated</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">
            You can now sign in with your new demo password. Remember to use a fictional password only.
          </p>
          <Button className="mt-5 w-full" onClick={() => navigate("/login")}>
            Continue to sign in
          </Button>
        </div>
      )}

      <p className="mt-5 text-center text-sm text-muted">
        Remembered it?{" "}
        <Link to="/login" className="font-extrabold text-brand-700 hover:underline">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
