"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Check, MessageCircle, Package as PackageIcon, ArrowLeft } from "lucide-react";

const DURATIONS = ["All", "Day", "Monthly", "Annual"];
const DURATION_LABEL = {
  Day: "/ day",
  Monthly: "/ month",
  Annual: "/ year",
};

function PackagesContent() {
  const [packages, setPackages] = useState([]);
  const [whatsappNumber, setWhatsappNumber] = useState("9848109713");
  const [selectedDuration, setSelectedDuration] = useState("All");
  const [loading, setLoading] = useState(true);

  const router = useRouter();
  const searchParams = useSearchParams();
  const serviceFilter = searchParams.get("service") || "";

  useEffect(() => {
    let active = true;
    Promise.all([fetch("/api/packages"), fetch("/api/settings")])
      .then(async ([pkgRes, setRes]) => {
        if (!active) return;
        if (pkgRes.status === 401) {
          router.replace("/login?redirect=/packages&error=login_required");
          return;
        }
        const pkgData = pkgRes.ok ? await pkgRes.json() : {};
        const setData = setRes.ok ? await setRes.json() : {};
        setPackages(pkgData.packages || []);
        if (setData.settings?.whatsappNumber) {
          setWhatsappNumber(setData.settings.whatsappNumber);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [router]);

  const filtered = packages.filter((pkg) => {
    const matchDuration = selectedDuration === "All" || pkg.duration === selectedDuration;
    const matchService = !serviceFilter || pkg.service?._id === serviceFilter;
    return matchDuration && matchService;
  });

  const cleanWhatsApp = whatsappNumber.replace(/\D/g, "");

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900 mb-2"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Services
          </Link>
          <h1 className="text-3xl font-extrabold text-slate-900 flex items-center gap-2">
            <PackageIcon className="w-7 h-7 text-amber-500" />
            Service Packages
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Flexible Day, Monthly, and Annual maintenance &amp; support plans.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {DURATIONS.map((dur) => (
            <button
              key={dur}
              onClick={() => setSelectedDuration(dur)}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition ${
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
              className="px-4 py-2 rounded-full text-sm font-semibold bg-amber-100 text-amber-800 hover:bg-amber-200 transition"
            >
              Show All Services
            </Link>
          )}
        </div>
      </div>

      {loading ? (
        <p className="text-slate-500">Loading packages...</p>
      ) : filtered.length === 0 ? (
        <div className="bg-white p-10 rounded-2xl text-center border border-slate-200 text-slate-500">
          No packages available for this filter yet.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((pkg) => {
            const msg = encodeURIComponent(
              `Hello! I am interested in the *${pkg.name}* (${pkg.duration}) package priced at *${pkg.price}*.`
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
                  <span className="text-sm text-slate-500">{DURATION_LABEL[pkg.duration] || ""}</span>
                </div>

                {pkg.description && (
                  <p className="text-sm text-slate-600 mb-4">{pkg.description}</p>
                )}

                <ul className="space-y-2.5 text-sm text-slate-700 flex-grow mb-6 pt-3 border-t border-slate-100">
                  {(pkg.features || []).map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <a
                  href={`https://wa.me/${cleanWhatsApp}?text=${msg}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 px-4 rounded-xl transition text-sm"
                >
                  <MessageCircle className="w-4 h-4" />
                  Book Package on WhatsApp
                </a>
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
