"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Check,
  MessageCircle,
  Package as PackageIcon,
  ArrowLeft,
  Clock,
  CheckCircle2,
  XCircle,
  Phone,
} from "lucide-react";

const DURATIONS = ["All", "Day", "Monthly", "Annual"];
const DURATION_LABEL = {
  Day: "/ day",
  Monthly: "/ month",
  Annual: "/ year",
};

function PackagesContent() {
  const [packages, setPackages] = useState([]);
  const [requests, setRequests] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [contactPhone, setContactPhone] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("9848109713");
  const [selectedDuration, setSelectedDuration] = useState("All");
  const [requestingId, setRequestingId] = useState(null);
  const [feedback, setFeedback] = useState({ text: "", isError: false });
  const [loading, setLoading] = useState(true);

  const router = useRouter();
  const searchParams = useSearchParams();
  const serviceFilter = searchParams.get("service") || "";

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/packages"),
      fetch("/api/settings"),
      fetch("/api/auth/me"),
    ])
      .then(async ([pkgRes, setRes, meRes]) => {
        if (!active) return;
        if (pkgRes.status === 401) {
          router.replace("/login?redirect=/packages&error=login_required");
          return;
        }
        const pkgData = pkgRes.ok ? await pkgRes.json() : {};
        const setData = setRes.ok ? await setRes.json() : {};
        const meData = meRes.ok ? await meRes.json() : {};
        const adminUser = meData?.user?.role === "admin";

        setIsAdmin(adminUser);
        setPackages(pkgData.packages || []);
        if (setData.settings?.whatsappNumber) {
          setWhatsappNumber(setData.settings.whatsappNumber);
        }

        if (!adminUser) {
          const reqRes = await fetch("/api/package-requests?scope=mine");
          if (!active) return;
          const reqData = reqRes.ok ? await reqRes.json() : {};
          setRequests(reqData.requests || []);
          if (reqData.userPhone) setContactPhone(reqData.userPhone);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [router]);

  async function handleRequestPackage(pkg) {
    setRequestingId(pkg._id);
    setFeedback({ text: "", isError: false });
    try {
      const res = await fetch("/api/package-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ packageId: pkg._id, phone: contactPhone }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ text: data.error || "Could not submit request.", isError: true });
        return;
      }
      setRequests((prev) => {
        const rest = prev.filter((r) => r._id !== data.request._id);
        return [data.request, ...rest];
      });
      setFeedback({
        text: `Request sent for "${pkg.name}". Talk with admin on WhatsApp — you'll get a notification once approved.`,
        isError: false,
      });
    } catch {
      setFeedback({ text: "Failed to send request.", isError: true });
    } finally {
      setRequestingId(null);
    }
  }

  const latestByPackage = new Map();
  for (const r of requests) {
    if (!latestByPackage.has(r.package)) {
      latestByPackage.set(r.package, r);
    }
  }

  const filtered = packages.filter((pkg) => {
    const matchDuration = selectedDuration === "All" || pkg.duration === selectedDuration;
    const matchService = !serviceFilter || pkg.service?._id === serviceFilter;
    return matchDuration && matchService;
  });

  const cleanWhatsApp = whatsappNumber.replace(/\D/g, "");

  return (
    <div className="max-w-7xl mx-auto px-4 py-7 sm:py-10">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900 mb-2 py-1"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Services
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 flex items-center gap-2">
            <PackageIcon className="w-6 h-6 sm:w-7 sm:h-7 text-amber-500 shrink-0" />
            <span>Service Packages</span>
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Select a Day, Monthly, or Annual package to request admin approval.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {DURATIONS.map((dur) => (
            <button
              key={dur}
              onClick={() => setSelectedDuration(dur)}
              className={`px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold transition min-h-[40px] ${
                selectedDuration === dur
                  ? "bg-slate-900 text-white"
                  : "bg-white text-slate-700 border border-slate-300 hover:bg-slate-100"
              }`}
            >
              {dur}
            </button>
          ))}
          {serviceFilter && (
            <Link
              href="/packages"
              className="inline-flex items-center px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold bg-amber-100 text-amber-800 hover:bg-amber-200 transition min-h-[40px]"
            >
              Show All Services
            </Link>
          )}
        </div>
      </div>

      {isAdmin ? (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-amber-900">
          <span>
            Logged in as <strong>Admin</strong> — package approval requests are disabled for admin accounts.
          </span>
          <Link
            href="/admin"
            className="inline-flex items-center justify-center bg-slate-900 hover:bg-slate-800 text-white font-semibold px-4 py-2 rounded-lg text-xs transition min-h-[38px] shrink-0"
          >
            Open Admin Panel
          </Link>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl p-4 mb-6 flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3">
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-800 shrink-0">
            <Phone className="w-4 h-4 text-amber-500" />
            Your Contact Number:
          </label>
          <input
            type="tel"
            placeholder="Enter phone / WhatsApp number for admin"
            className="border border-slate-300 rounded-lg px-3 py-2 text-base sm:text-sm text-slate-900 bg-white placeholder:text-slate-400 w-full sm:w-72 min-h-[42px]"
            value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
          />
          <span className="text-xs text-slate-500">
            Shared with the admin when you click Request Package.
          </span>
        </div>
      )}

      {feedback.text && (
        <div
          className={`p-3 rounded-lg text-sm mb-6 ${
            feedback.isError ? "bg-red-50 text-red-600" : "bg-emerald-50 text-emerald-700"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {loading ? (
        <p className="text-slate-500">Loading packages...</p>
      ) : filtered.length === 0 ? (
        <div className="bg-white p-8 sm:p-10 rounded-2xl text-center border border-slate-200 text-slate-500">
          No packages available for this filter yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {filtered.map((pkg) => {
            const req = latestByPackage.get(pkg._id);
            const approvedWaClean = (req?.approvedWhatsApp || cleanWhatsApp).replace(/\D/g, "");
            const msg = encodeURIComponent(
              `Hello! I requested the *${pkg.name}* (${pkg.duration}) package priced at *${pkg.price}*.`
            );

            return (
              <div
                key={pkg._id}
                className={`bg-white rounded-2xl p-6 border flex flex-col shadow-sm transition ${
                  pkg.isPopular ? "border-amber-500 ring-2 ring-amber-500/20" : "border-slate-200"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                    {pkg.duration}
                  </span>
                  {pkg.isPopular && (
                    <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-amber-500 text-slate-950">
                      Popular
                    </span>
                  )}
                </div>

                <h2 className="text-xl font-bold text-slate-900">{pkg.name}</h2>
                {pkg.service?.title && (
                  <p className="text-xs font-medium text-amber-600 mt-0.5">
                    Service: {pkg.service.title}
                  </p>
                )}

                <div className="mt-4 mb-3 flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold text-slate-900">{pkg.price}</span>
                  <span className="text-sm text-slate-500">
                    {DURATION_LABEL[pkg.duration] || ""}
                  </span>
                </div>

                {pkg.description && (
                  <p className="text-sm text-slate-600 mb-4">{pkg.description}</p>
                )}

                <ul className="space-y-2.5 text-sm text-slate-700 flex-grow mb-5 pt-3 border-t border-slate-100">
                  {(pkg.features || []).map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                {!isAdmin && req && (
                  <div
                    className={`mb-3 p-2.5 rounded-lg text-xs font-medium flex items-start gap-2 ${
                      req.status === "approved"
                        ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                        : req.status === "rejected"
                          ? "bg-red-50 text-red-700 border border-red-200"
                          : "bg-amber-50 text-amber-800 border border-amber-200"
                    }`}
                  >
                    {req.status === "approved" && (
                      <>
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>
                          Approved by Admin! WhatsApp:{" "}
                          <strong>{req.approvedWhatsApp}</strong>
                        </span>
                      </>
                    )}
                    {req.status === "pending" && (
                      <>
                        <Clock className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>Pending admin approval. Talk with admin on WhatsApp.</span>
                      </>
                    )}
                    {req.status === "rejected" && (
                      <>
                        <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>Not approved by admin.</span>
                      </>
                    )}
                  </div>
                )}

                <div className="space-y-2">
                  {isAdmin ? (
                    <Link
                      href="/admin"
                      className="w-full inline-flex items-center justify-center bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2.5 px-4 rounded-xl transition text-sm min-h-[44px]"
                    >
                      Manage in Admin Panel
                    </Link>
                  ) : (
                    <>
                      {req?.status !== "approved" && (
                        <button
                          onClick={() => handleRequestPackage(pkg)}
                          disabled={requestingId === pkg._id || req?.status === "pending"}
                          className={`w-full font-semibold py-2.5 px-4 rounded-xl transition text-sm min-h-[44px] ${
                            req?.status === "pending"
                              ? "bg-slate-200 text-slate-600 cursor-not-allowed"
                              : "bg-slate-900 hover:bg-slate-800 text-white"
                          }`}
                        >
                          {requestingId === pkg._id
                            ? "Sending Request..."
                            : req?.status === "pending"
                              ? "Requested (Pending Approval)"
                              : req?.status === "rejected"
                                ? "Request Package Again"
                                : "Request Package"}
                        </button>
                      )}

                      <a
                        href={`https://wa.me/${approvedWaClean}?text=${msg}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 px-4 rounded-xl transition text-sm text-center min-h-[44px]"
                      >
                        <MessageCircle className="w-4 h-4 shrink-0" />
                        <span className="break-words">
                          {req?.status === "approved"
                            ? `Approved — WhatsApp (${req.approvedWhatsApp})`
                            : "Talk on WhatsApp"}
                        </span>
                      </a>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function PackagesPage() {
  return (
    <Suspense
      fallback={<div className="max-w-7xl mx-auto px-4 py-10 text-slate-500">Loading...</div>}
    >
      <PackagesContent />
    </Suspense>
  );
}
