"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import PasswordInput from "../components/PasswordInput";
import OAuthButtons from "../components/OAuthButtons";

export default function RegisterPage() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const data = await res.json();
    console.log(data)
    setLoading(false);

    if (!res.ok) {
      setError(data.error || "Registration failed");
      return;
    }

    router.push("/login");
  };

  return (
    <div className="px-4 py-8 sm:py-14">
      <div className="max-w-md mx-auto bg-white p-6 sm:p-8 rounded-2xl shadow-sm border text-black border-slate-200">
        <h1 className="text-2xl font-bold mb-2">Create an Account</h1>
        <p className="text-sm text-slate-500 mb-6">First registered user automatically gets Admin access.</p>

        {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-4">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Full Name"
            required
            className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-base sm:text-sm text-slate-900 bg-white placeholder:text-slate-400 min-h-[44px]"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <input
            type="email"
            placeholder="Email Address"
            required
            className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-base sm:text-sm text-slate-900 bg-white placeholder:text-slate-400 min-h-[44px]"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <input
            type="tel"
            placeholder="Phone / WhatsApp Number"
            className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-base sm:text-sm text-slate-900 bg-white placeholder:text-slate-400 min-h-[44px]"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <PasswordInput
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          <button
            disabled={loading}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2.5 rounded-lg transition min-h-[44px]"
          >
            {loading ? "Creating..." : "Register"}
          </button>
        </form>

        <OAuthButtons />

        <p className="text-sm text-center text-slate-600 mt-4">
          Already have an account?{" "}
          <Link href="/login" className="text-amber-600 font-semibold hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}