"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

/** Password input with a toggle button to show or hide the entered password. */
export default function PasswordInput({
  value,
  onChange,
  placeholder = "Password",
  required = true,
}) {
  const [show, setShow] = useState(false);

  return (
    <div className="relative">
      <input
        type={show ? "text" : "password"}
        placeholder={placeholder}
        required={required}
        className="w-full border border-slate-300 rounded-lg px-4 py-2.5 pr-11 text-base sm:text-sm text-slate-900 bg-white placeholder:text-slate-400 min-h-[44px]"
        value={value}
        onChange={onChange}
      />
      <button
        type="button"
        onClick={() => setShow((prev) => !prev)}
        aria-label={show ? "Hide password" : "Show password"}
        title={show ? "Hide password" : "Show password"}
        className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-500 hover:text-slate-700"
      >
        {show ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
      </button>
    </div>
  );
}
