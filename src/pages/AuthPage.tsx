import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound, ShieldCheck, UserPlus } from "lucide-react";
import {
  signInSchema,
  signUpSchema,
  type SignInInput,
  type SignUpInput,
} from "@shared/schemas";
import { authClient } from "../lib/auth-client";
import { useStore } from "../context/StoreContext";

export default function AuthPage() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { notify } = useStore();

  const from = (location.state as { from?: string } | null)?.from || "/";

  const signInForm = useForm<SignInInput>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "" },
  });

  const signUpForm = useForm<SignUpInput>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  const handleSignIn = async (values: SignInInput) => {
    setErrorMsg(null);
    const { data, error } = await authClient.signIn.email({
      email: values.email,
      password: values.password,
    });
    if (error) {
      setErrorMsg(error.message || "Invalid email or password");
      return;
    }
    const role = (data?.user as { role?: string } | undefined)?.role;
    notify(`Welcome back, ${data?.user?.name || "friend"}!`);
    if (role === "admin" && from === "/") {
      navigate("/admin");
    } else {
      navigate(from);
    }
  };

  const handleSignUp = async (values: SignUpInput) => {
    setErrorMsg(null);
    const { data, error } = await authClient.signUp.email({
      name: values.name,
      email: values.email,
      password: values.password,
    });
    if (error) {
      setErrorMsg(error.message || "Could not create account");
      return;
    }
    notify(`Account created for ${data?.user?.name || values.name}!`);
    navigate(from);
  };

  const fillDemoAdmin = () => {
    setMode("signin");
    signInForm.setValue("email", "admin@ethnowoodwares.com");
    signInForm.setValue("password", "Admin@12345");
  };

  const fillDemoCustomer = () => {
    setMode("signin");
    signInForm.setValue("email", "customer@ethnowoodwares.com");
    signInForm.setValue("password", "Customer@12345");
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-14 sm:px-6">
      <div className="rounded-3xl border border-stone-200 bg-white p-8 shadow-editorial">
        <div className="text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-walnut">
            ETHNO Woodwares Portal
          </span>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-obsidian">
            {mode === "signin" ? "Welcome Back" : "Create Account"}
          </h1>
          <p className="mt-1.5 text-sm text-stone-600">
            {mode === "signin"
              ? "Sign in to manage orders or access the Admin Dashboard."
              : "Register to track your furniture commissions and orders."}
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 rounded-full bg-ivory-warm p-1">
          <button
            type="button"
            onClick={() => {
              setMode("signin");
              setErrorMsg(null);
            }}
            className={`rounded-full py-2 text-xs font-semibold transition ${
              mode === "signin"
                ? "bg-emerald-deep text-ivory"
                : "text-stone-600 hover:text-obsidian"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("signup");
              setErrorMsg(null);
            }}
            className={`rounded-full py-2 text-xs font-semibold transition ${
              mode === "signup"
                ? "bg-emerald-deep text-ivory"
                : "text-stone-600 hover:text-obsidian"
            }`}
          >
            Create Account
          </button>
        </div>

        {errorMsg && (
          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorMsg}
          </div>
        )}

        {mode === "signin" ? (
          <form
            onSubmit={signInForm.handleSubmit(handleSignIn)}
            className="mt-6 space-y-4"
          >
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
                Email
              </label>
              <input
                type="email"
                {...signInForm.register("email")}
                placeholder="admin@ethnowoodwares.com"
                className="mt-1.5 w-full rounded-xl border border-stone-300 px-4 py-2.5 text-sm focus:border-emerald-deep focus:outline-none"
              />
              {signInForm.formState.errors.email && (
                <p className="mt-1 text-xs text-red-600">
                  {signInForm.formState.errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
                Password
              </label>
              <input
                type="password"
                {...signInForm.register("password")}
                placeholder="••••••••"
                className="mt-1.5 w-full rounded-xl border border-stone-300 px-4 py-2.5 text-sm focus:border-emerald-deep focus:outline-none"
              />
              {signInForm.formState.errors.password && (
                <p className="mt-1 text-xs text-red-600">
                  {signInForm.formState.errors.password.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={signInForm.formState.isSubmitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-deep py-3 text-sm font-semibold text-ivory transition hover:bg-brass hover:text-obsidian disabled:opacity-60"
            >
              <KeyRound className="h-4 w-4" />
              {signInForm.formState.isSubmitting ? "Signing In..." : "Sign In"}
            </button>
          </form>
        ) : (
          <form
            onSubmit={signUpForm.handleSubmit(handleSignUp)}
            className="mt-6 space-y-4"
          >
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
                Full Name
              </label>
              <input
                {...signUpForm.register("name")}
                placeholder="Ayesha Khan"
                className="mt-1.5 w-full rounded-xl border border-stone-300 px-4 py-2.5 text-sm focus:border-emerald-deep focus:outline-none"
              />
              {signUpForm.formState.errors.name && (
                <p className="mt-1 text-xs text-red-600">
                  {signUpForm.formState.errors.name.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
                Email
              </label>
              <input
                type="email"
                {...signUpForm.register("email")}
                placeholder="ayesha@example.com"
                className="mt-1.5 w-full rounded-xl border border-stone-300 px-4 py-2.5 text-sm focus:border-emerald-deep focus:outline-none"
              />
              {signUpForm.formState.errors.email && (
                <p className="mt-1 text-xs text-red-600">
                  {signUpForm.formState.errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
                Password
              </label>
              <input
                type="password"
                {...signUpForm.register("password")}
                placeholder="Minimum 8 characters"
                className="mt-1.5 w-full rounded-xl border border-stone-300 px-4 py-2.5 text-sm focus:border-emerald-deep focus:outline-none"
              />
              {signUpForm.formState.errors.password && (
                <p className="mt-1 text-xs text-red-600">
                  {signUpForm.formState.errors.password.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={signUpForm.formState.isSubmitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-deep py-3 text-sm font-semibold text-ivory transition hover:bg-brass hover:text-obsidian disabled:opacity-60"
            >
              <UserPlus className="h-4 w-4" />
              {signUpForm.formState.isSubmitting
                ? "Creating Account..."
                : "Create Account"}
            </button>
          </form>
        )}

        {/* Quick Demo Access */}
        <div className="mt-7 rounded-2xl border border-stone-200 bg-ivory-warm p-4 text-xs text-stone-700">
          <div className="flex items-center gap-1.5 font-semibold text-obsidian">
            <ShieldCheck className="h-4 w-4 text-emerald-deep" />
            Demo Accounts
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={fillDemoAdmin}
              className="rounded-full border border-emerald-deep/30 bg-white px-3 py-1.5 font-medium text-emerald-deep hover:bg-emerald-deep hover:text-ivory"
            >
              Fill Admin Credentials
            </button>
            <button
              type="button"
              onClick={fillDemoCustomer}
              className="rounded-full border border-stone-300 bg-white px-3 py-1.5 font-medium text-stone-700 hover:border-obsidian"
            >
              Fill Customer Credentials
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
