"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { ShieldCheck, LogOut, User, Lock, CheckCircle2, MessageCircle, X, Menu } from "lucide-react";
import logo from "../../public/logo.png";
import SafeImage from "./SafeImage";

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
    const [businessName, setBusinessName] = useState("Business Name");
    const [logoUrl, setLogoUrl] = useState("");
    const [approvedNotifs, setApprovedNotifs] = useState([]);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        let active = true;

        const loadSettings = () => {
            fetch("/api/settings")
                .then((res) => (res.ok ? res.json() : null))
                .then((data) => {
                    if (active && data?.settings) {
                        if (data.settings.businessName) {
                            setBusinessName(data.settings.businessName);
                        }
                        setLogoUrl(data.settings.logoUrl || "");
                    }
                })
                .catch(() => { });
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
                        .catch(() => { });
                })
                .catch(() => { });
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
        setMobileMenuOpen(false);
        await fetch("/api/auth/logout", { method: "POST" });
        setUser(null);
        setApprovedNotifs([]);
        router.push("/login");
        router.refresh();
    };

    const closeMenu = () => setMobileMenuOpen(false);

    return (
        <>
            <nav className="bg-slate-900 text-white shadow-md sticky top-0 z-40">
                <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
                    <Link
                        href="/"
                        onClick={closeMenu}
                        className="flex items-center gap-2 font-bold text-base sm:text-lg text-amber-400 min-w-0"
                    >
                        
                        {logoUrl ? (
                            <span className="relative w-7 h-7 sm:w-8 sm:h-8 shrink-0 rounded overflow-hidden">
                                <SafeImage
                                    src={logoUrl}
                                    alt={businessName || "Logo"}
                                    fill
                                    sizes="32px"
                                    loading="eager"
                                    className="object-contain"
                                />
                            </span>
                        ) : (
                            <Image
                                src={logo}
                                alt={businessName || "Logo"}
                                className="w-7 h-7 sm:w-8 sm:h-8 shrink-0 object-contain rounded"
                                priority
                            />
                        )}
                        <span className="truncate">{businessName ? businessName : "Business Name"}</span>
                    </Link>

                    {/* Desktop Navigation (Windows / Tablet Landscape) */}
                    <div className="hidden md:flex items-center gap-4 text-sm shrink-0">
                        <Link href="/" className="hover:text-amber-400 transition">
                            Services
                        </Link>

                        <Link href="/packages" prefetch={false} className="flex items-center gap-1 hover:text-amber-400 transition">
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
                                <span className="flex items-center gap-1 text-slate-300">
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

                    {/* Mobile Hamburger Button (Android / Small Screens) */}
                    <button
                        type="button"
                        onClick={() => setMobileMenuOpen((prev) => !prev)}
                        aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                        aria-expanded={mobileMenuOpen}
                        className="md:hidden inline-flex items-center justify-center p-2 rounded-lg text-slate-200 hover:bg-slate-800 hover:text-amber-400 transition shrink-0 min-h-[44px] min-w-[44px]"
                    >
                        {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                    </button>
                </div>

                {/* Mobile Dropdown Drawer */}
                {mobileMenuOpen && (
                    <div className="md:hidden border-t border-slate-800 bg-slate-900 px-4 py-3 space-y-1.5 text-sm">
                        <Link
                            href="/"
                            onClick={closeMenu}
                            className={`flex items-center gap-2 px-3 py-2.5 rounded-lg transition min-h-[44px] ${pathname === "/" ? "bg-slate-800 text-amber-400 font-semibold" : "hover:bg-slate-800"
                                }`}
                        >
                            Services
                        </Link>

                        <Link
                            href="/packages"
                            prefetch={false}
                            onClick={closeMenu}
                            className={`flex items-center gap-2 px-3 py-2.5 rounded-lg transition min-h-[44px] ${pathname === "/packages" ? "bg-slate-800 text-amber-400 font-semibold" : "hover:bg-slate-800"
                                }`}
                        >
                            {!user && <Lock className="w-4 h-4 text-amber-400 shrink-0" />}
                            <span>Packages</span>
                        </Link>

                        {user ? (
                            <div className="pt-2 mt-2 border-t border-slate-800 space-y-2">
                                <div className="flex items-center gap-2 px-3 py-1.5 text-slate-300">
                                    <User className="w-4 h-4 shrink-0 text-amber-400" />
                                    <span className="truncate font-medium">{user.name}</span>
                                </div>

                                {user.role === "admin" && (
                                    <Link
                                        href="/admin"
                                        onClick={closeMenu}
                                        className="flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold px-3 py-2.5 rounded-lg transition min-h-[44px]"
                                    >
                                        <ShieldCheck className="w-4 h-4" />
                                        Admin Panel
                                    </Link>
                                )}

                                <button
                                    onClick={handleLogout}
                                    className="w-full flex items-center justify-center gap-2 text-red-400 hover:bg-slate-800 font-semibold px-3 py-2.5 rounded-lg transition min-h-[44px]"
                                >
                                    <LogOut className="w-4 h-4" /> Logout
                                </button>
                            </div>
                        ) : (
                            <div className="pt-2 mt-2 border-t border-slate-800 grid grid-cols-2 gap-2">
                                <Link
                                    href="/login"
                                    onClick={closeMenu}
                                    className="flex items-center justify-center border border-slate-700 hover:bg-slate-800 text-white font-semibold px-3 py-2.5 rounded-lg transition min-h-[44px]"
                                >
                                    Login
                                </Link>
                                <Link
                                    href="/register"
                                    onClick={closeMenu}
                                    className="flex items-center justify-center bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold px-3 py-2.5 rounded-lg transition min-h-[44px]"
                                >
                                    Register
                                </Link>
                            </div>
                        )}
                    </div>
                )}
            </nav>

            {approvedNotifs.length > 0 && (
                <div className="fixed bottom-4 left-3 right-3 sm:left-auto sm:right-4 sm:bottom-6 z-50 space-y-2 sm:w-full sm:max-w-sm">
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
