"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Wrench, ShieldCheck, LogOut, User, Lock, CheckCircle2, MessageCircle, X } from "lucide-react";

const DISMISSED_KEY = "dismissed_pkg_notifs";

function getDismissedIds() {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(DISMISSED_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export default function Navbar() {
  const [user, setUser] = useState(null);
  const [businessName, setBusinessName] = useState("AutoTech & Security");
  const [approvedNotifs, setApprovedNotifs] = useState([]);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    let active = true;

    const loadSettings = () => {
      fetch("/api/settings")
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (active && data?.settings?.businessName) {
            setBusinessName(data.settings.businessName);
          }
        })
        .catch(() => {});
    };

    const loadAuthAndNotifs = () => {
      fetch("/api/auth/me")
        .then((res) => res.json())
        .then((data) => {
          if (!active) return;
          setUser(data.user);
          if (!data.user || data.user.role === "admin") {
            setApprovedNotifs([]);
            return;
          }
          fetch("/api/package-requests?scope=mine")
            .then((r) => (r.ok ? r.json() : null))
            .then((reqData) => {
              if (!active || !reqData?.requests) return;
              const dismissed = getDismissedIds();
              const approved = reqData.requests.filter(
                (r) => r.status === "approved" && !dismissed.includes(r._id)
              );
              setApprovedNotifs(approved);
            })
            .catch(() => {});
        })
        .catch(() => {});
    };

    loadSettings();
    loadAuthAndNotifs();
    const timer = setInterval(loadAuthAndNotifs, 20000);
    window.addEventListener("focus", loadAuthAndNotifs);
    window.addEventListener("focus", loadSettings);
    window.addEventListener("site-settings-updated", loadSettings);

    return () => {
      active = false;
      clearInterval(timer);
      window.removeEventListener("focus", loadAuthAndNotifs);
      window.removeEventListener("focus", loadSettings);
      window.removeEventListener("site-settings-updated", loadSettings);
    };
  }, [pathname]);

  const dismissNotif = (id) => {
    const next = [...new Set([...getDismissedIds(), id])];
    try {
      localStorage.setItem(DISMISSED_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
    setApprovedNotifs((prev) => prev.filter((n) => n._id !== id));
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setApprovedNotifs([]);
    router.push("/login");
    router.refresh();
  };

  return (
    <>
      <nav className="bg-slate-900 text-white shadow-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-bold text-lg text-amber-400">
            <Wrench className="w-6 h-6" />
            <span>{businessName}</span>
          </Link>

          <div className="flex items-center gap-4 text-sm">
            <Link href="/" className="hover:text-amber-400 transition">
              Services
            </Link>

            <Link href="/packages" className="flex items-center gap-1 hover:text-amber-400 transition">
              {!user && <Lock className="w-3.5 h-3.5 text-amber-400" />}
              <span>Packages</span>
            </Link>

            {user ? (
              <>
                {user.role === "admin" && (
                  <Link
                    href="/admin"
                    className="flex items-center gap-1 bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold px-3 py-1.5 rounded-lg transition"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    Admin Panel
                  </Link>
                )}
                <span className="hidden sm:flex items-center gap-1 text-slate-300">
                  <User className="w-4 h-4" /> {user.name}
                </span>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1 text-red-400 hover:text-red-300 transition"
                >
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="hover:text-amber-400 transition">
                  Login
                </Link>
                <Link
                  href="/register"
                  className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold px-3 py-1.5 rounded-lg transition"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {approvedNotifs.length > 0 && (
        <div className="fixed bottom-20 right-4 z-50 space-y-2 max-w-sm w-full px-2 sm:px-0">
          {approvedNotifs.map((n) => {
            const cleanWa = (n.approvedWhatsApp || "").replace(/\D/g, "");
            const waText = encodeURIComponent(
              `Hello! My package request for ${n.packageName} (${n.packageDuration}) was approved.`
            );
            return (
              <div
                key={n._id}
                className="bg-emerald-600 text-white rounded-xl shadow-lg p-3.5 flex items-start gap-2.5 text-xs border border-emerald-500"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <div className="flex-1 space-y-1">
                  <p className="font-bold">
                    Package Approved: {n.packageName} ({n.packageDuration})
                  </p>
                  <p className="text-emerald-50">
                    Admin WhatsApp: <span className="font-semibold">{n.approvedWhatsApp}</span>
                  </p>
                  {cleanWa && (
                    <a
                      href={`https://wa.me/${cleanWa}?text=${waText}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 bg-white text-emerald-700 font-semibold px-2.5 py-1 rounded-md hover:bg-emerald-50 transition mt-1"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      Chat on WhatsApp
                    </a>
                  )}
                </div>
                <button
                  onClick={() => dismissNotif(n._id)}
                  aria-label="Dismiss notification"
                  className="text-emerald-100 hover:text-white p-0.5"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
