"use client";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import PasswordInput from "../components/PasswordInput";
import OAuthButtons from "../components/OAuthButtons";

const OAUTH_ERRORS = {
  login_required: "Please log in to view Service Packages.",
  oauth_cancelled: "Sign-in was cancelled.",
  oauth_failed: "Could not sign in with provider. Please try again.",
  oauth_no_email: "No email address was returned by your provider.",
  oauth_not_configured: "OAuth provider is not configured on the server.",
  account_blocked: "Your account has been suspended by the admin.",
};

function LoginForm() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const oauthError = OAUTH_ERRORS[searchParams.get("error")] || "";
  const redirectParam = searchParams.get("redirect");
  const displayError = error || oauthError;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || "Login failed");
      return;
    }

    if (redirectParam && redirectParam.startsWith("/") && !redirectParam.startsWith("//")) {
      router.push(redirectParam);
    } else if (data.user.role === "admin") {
      router.push("/admin");
    } else {
      router.push("/");
    }
    router.refresh();
  };

  return (
    <div className="px-4 py-8 sm:py-14">
      <div className="max-w-md mx-auto bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-200">
        <h1 className="text-2xl font-bold mb-6 text-slate-900">Welcome Back</h1>

        {displayError && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-4">{displayError}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            placeholder="Email Address"
            required
            className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-base sm:text-sm text-slate-900 bg-white placeholder:text-slate-400 min-h-[44px]"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <PasswordInput
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          <button
            disabled={loading}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2.5 rounded-lg transition min-h-[44px]"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <OAuthButtons />

        <p className="text-sm text-center text-slate-600 mt-4">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="text-amber-600 font-semibold hover:underline">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="max-w-md mx-auto mt-14 p-8 text-center text-slate-500">Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}
