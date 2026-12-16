"use client";

import { useEffect, useState } from "react";
import { Landmark } from "lucide-react";
import SafeImage from "./SafeImage";

/** Public home-page showcase of banks and organizations the business has worked with. */
export default function TrustedBanksSection() {
  const [banks, setBanks] = useState([]);

  useEffect(() => {
    let active = true;
    fetch("/api/trusted-banks")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && Array.isArray(data?.banks)) {
          setBanks(data.banks);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  if (banks.length === 0) return null;

  return (
    <section className="bg-white border-t border-slate-200 py-10 sm:py-14 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full mb-3">
            <Landmark className="w-3.5 h-3.5" />
            Trusted Partners
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Banks &amp; Organizations We&apos;ve Worked With
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-2">
            Trusted by financial institutions and local businesses for reliable service and maintenance.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-5">
          {banks.map((bank) => (
            <div
              key={bank._id}
              className="bg-slate-50 hover:bg-white rounded-2xl border border-slate-200 p-4 flex flex-col items-center text-center shadow-xs hover:shadow-md transition"
            >
              <div className="relative w-full h-20 sm:h-24 mb-3 bg-white rounded-xl border border-slate-100 overflow-hidden">
                <SafeImage
                  src={bank.imageUrl}
                  alt={bank.name}
                  fill
                  sizes="(max-width: 640px) 45vw, (max-width: 1024px) 25vw, 20vw"
                  className="object-contain p-2"
                />
              </div>
              <h3 className="text-sm font-bold text-slate-900 break-words">{bank.name}</h3>
              {bank.note && (
                <p className="text-xs text-slate-500 mt-1 break-words">{bank.note}</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
