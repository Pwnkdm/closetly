"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { z } from "zod";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/shared/form-field";
import { ServiceNotice } from "@/components/shared/service-notice";
import {
  forgotPasswordSchema,
  loginSchema,
  signupSchema,
} from "@/lib/validations";

interface AuthFormProps {
  mode: "login" | "signup" | "forgot";
  supabaseConfigured: boolean;
  googleOauthEnabled: boolean;
  skipEmailVerification?: boolean;
}

type LoginInput = z.infer<typeof loginSchema>;
type SignupInput = z.infer<typeof signupSchema>;
type ForgotInput = z.infer<typeof forgotPasswordSchema>;

export function AuthForm({
  mode,
  supabaseConfigured,
  googleOauthEnabled,
  skipEmailVerification = false,
}: AuthFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const callbackReason = searchParams.get("reason");
  const initialError =
    searchParams.get("error") === "auth_callback"
      ? callbackReason === "pkce_verifier_missing"
        ? "Open the verification link in the same browser where you signed up, or request a new link."
        : callbackReason === "missing_params"
          ? "The verification link was missing required parameters. Confirm your Supabase Redirect URLs include /auth/callback."
          : "That verification link expired or could not be validated. Please request a new link or try signing in."
      : null;
  const [errorMessage, setErrorMessage] = useState<string | null>(initialError);

  const loginForm = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const signupForm = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
    defaultValues: { fullName: "", email: "", password: "" },
  });

  const forgotForm = useForm<ForgotInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  async function handleGoogleSignIn() {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    setErrorMessage(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
      },
    });
    if (error) {
      setErrorMessage(error.message);
    }
  }

  async function onLogin(values: LoginInput) {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setErrorMessage("Supabase credentials are not configured.");
      return;
    }
    setSubmitting(true);
    setErrorMessage(null);

    const { error } = await supabase.auth.signInWithPassword({
      email: values.email,
      password: values.password,
    });
    setSubmitting(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    const rawNext = searchParams.get("next");
    const destination =
      rawNext && rawNext.startsWith("/") && !rawNext.startsWith("//")
        ? rawNext
        : "/dashboard";
    toast.success("Welcome back.");
    router.push(destination);
    router.refresh();
  }

  async function onSignup(values: SignupInput) {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setErrorMessage("Supabase credentials are not configured.");
      return;
    }
    setSubmitting(true);
    setErrorMessage(null);
    setInfoMessage(null);
    setPendingEmail(null);

    if (skipEmailVerification) {
      try {
        const res = await fetch("/api/auth/dev-signup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(values),
        });
        const json = (await res.json()) as { error?: string };
        if (!res.ok) {
          setSubmitting(false);
          setErrorMessage(json.error || "Could not create account.");
          return;
        }

        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: values.email,
          password: values.password,
        });
        setSubmitting(false);
        if (signInError) {
          setErrorMessage(signInError.message);
          return;
        }

        toast.success("Account created. Let’s set up your style profile.");
        router.push("/onboarding");
        router.refresh();
        return;
      } catch {
        setSubmitting(false);
        setErrorMessage("Could not create account. Please try again.");
        return;
      }
    }

    const { data, error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: {
        data: { full_name: values.fullName },
        emailRedirectTo: `${window.location.origin}/auth/callback?next=/onboarding`,
      },
    });
    setSubmitting(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    if (data.session) {
      toast.success("Account created. Let’s set up your style profile.");
      router.push("/onboarding");
      router.refresh();
      return;
    }

    // Supabase returns an empty identities array instead of an error when the email is already registered.
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      setErrorMessage(
        "An account with this email already exists. Please sign in or reset your password."
      );
      return;
    }

    setPendingEmail(values.email);
    setInfoMessage(
      "Check your inbox (and spam folder) for a confirmation link to activate your account.",
    );
  }

  async function handleResendConfirmation() {
    if (!pendingEmail) return;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    setResending(true);
    setErrorMessage(null);
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: pendingEmail,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?next=/onboarding`,
      },
    });
    setResending(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    toast.success("Confirmation email resent. Check your inbox and spam folder.");
  }

  async function onForgot(values: ForgotInput) {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setErrorMessage("Supabase credentials are not configured.");
      return;
    }
    setSubmitting(true);
    setErrorMessage(null);
    setInfoMessage(null);

    const { error } = await supabase.auth.resetPasswordForEmail(values.email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/settings`,
    });
    setSubmitting(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    setInfoMessage(
      "If an account exists for that email, a password recovery link has been sent.",
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="font-editorial text-3xl font-normal text-charcoal sm:text-4xl">
          {mode === "login"
            ? "Welcome back"
            : mode === "signup"
              ? "Build your wardrobe"
              : "Reset password"}
        </h1>
        <p className="text-sm text-muted-text">
          {mode === "login"
            ? "Sign in to access your private digital closet."
            : mode === "signup"
              ? "Create your private Closetly account in seconds."
              : "Enter your email and we’ll send a recovery link."}
        </p>
      </div>

      {!supabaseConfigured ? (
        <ServiceNotice
          title="Supabase authentication not configured"
          description="Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in your environment to enable sign in, sign up, and password recovery."
        />
      ) : null}

      {errorMessage ? (
        <div
          role="alert"
          className="rounded-md border border-danger/25 bg-danger-soft px-3.5 py-2.5 text-xs font-medium text-danger"
        >
          {errorMessage}
        </div>
      ) : null}

      {infoMessage ? (
        <div
          role="status"
          className="space-y-2 rounded-md border border-olive/25 bg-olive-soft px-3.5 py-2.5 text-xs font-medium text-olive-dark"
        >
          <p>{infoMessage}</p>
          {mode === "signup" && pendingEmail ? (
            <button
              type="button"
              disabled={resending}
              onClick={() => void handleResendConfirmation()}
              className="underline underline-offset-4 hover:text-charcoal disabled:opacity-50 cursor-pointer"
            >
              {resending ? "Resending..." : "Resend confirmation email"}
            </button>
          ) : null}
        </div>
      ) : null}

      {mode === "login" ? (
        <form
          onSubmit={loginForm.handleSubmit(onLogin)}
          className="space-y-4"
          noValidate
        >
          <FormField
            label="Email"
            htmlFor="login-email"
            error={loginForm.formState.errors.email?.message}
          >
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              {...loginForm.register("email")}
            />
          </FormField>

          <FormField
            label="Password"
            htmlFor="login-password"
            error={loginForm.formState.errors.password?.message}
          >
            <Input
              id="login-password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              {...loginForm.register("password")}
            />
          </FormField>

          <div className="flex justify-end">
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-olive hover:underline"
            >
              Forgot password?
            </Link>
          </div>

          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={submitting || !supabaseConfigured}
          >
            {submitting ? "Signing in..." : "Sign in"}
          </Button>
        </form>
      ) : mode === "signup" ? (
        <form
          onSubmit={signupForm.handleSubmit(onSignup)}
          className="space-y-4"
          noValidate
        >
          <FormField
            label="Full name"
            htmlFor="signup-name"
            error={signupForm.formState.errors.fullName?.message}
          >
            <Input
              id="signup-name"
              autoComplete="name"
              placeholder="Alex Mercer"
              {...signupForm.register("fullName")}
            />
          </FormField>

          <FormField
            label="Email"
            htmlFor="signup-email"
            error={signupForm.formState.errors.email?.message}
          >
            <Input
              id="signup-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              {...signupForm.register("email")}
            />
          </FormField>

          <FormField
            label="Password"
            htmlFor="signup-password"
            hint="At least 8 characters."
            error={signupForm.formState.errors.password?.message}
          >
            <Input
              id="signup-password"
              type="password"
              autoComplete="new-password"
              placeholder="Create a password"
              {...signupForm.register("password")}
            />
          </FormField>

          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={submitting || !supabaseConfigured}
          >
            {submitting ? "Creating account..." : "Create account"}
          </Button>
        </form>
      ) : (
        <form
          onSubmit={forgotForm.handleSubmit(onForgot)}
          className="space-y-4"
          noValidate
        >
          <FormField
            label="Email"
            htmlFor="forgot-email"
            error={forgotForm.formState.errors.email?.message}
          >
            <Input
              id="forgot-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              {...forgotForm.register("email")}
            />
          </FormField>

          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={submitting || !supabaseConfigured}
          >
            {submitting ? "Sending link..." : "Send recovery link"}
          </Button>
        </form>
      )}

      {mode !== "forgot" && googleOauthEnabled ? (
        <div className="space-y-4">
          <div className="relative flex items-center">
            <span className="flex-1 border-t border-border" />
            <span className="px-3 text-[11px] uppercase tracking-[0.1em] text-taupe">
              Or
            </span>
            <span className="flex-1 border-t border-border" />
          </div>
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="w-full"
            onClick={handleGoogleSignIn}
          >
            Continue with Google
          </Button>
        </div>
      ) : null}

      <p className="text-center text-sm text-muted-text">
        {mode === "login" ? (
          <>
            New to Closetly?{" "}
            <Link
              href="/signup"
              className="font-medium text-charcoal underline underline-offset-4"
            >
              Create an account
            </Link>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-medium text-charcoal underline underline-offset-4"
            >
              Sign in
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
