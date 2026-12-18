"use client";

import { useEffect, useState } from "react";
import { Landmark } from "lucide-react";
import SafeImage from "./SafeImage";

/** Public home-page showcase of banks and organizations the business has worked with. */
export default function TrustedBanksSection() {
  const [banks, setBanks] = useState([]);

  useEffect(() => {
    let active = true;
    fetch("/api/trusted-banks", { cache: "no-store" })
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

  // Repeat short lists so a single track always fills wide screens cleanly
  const repeatCount = Math.max(1, Math.ceil(6 / banks.length));
  const repeatedBanks = Array.from({ length: repeatCount }, (_, copyIndex) =>
    banks.map((bank) => ({ bank, keyPrefix: `${copyIndex}` }))
  ).flat();
  const durationSeconds = Math.max(16, repeatedBanks.length * 3.5);

  const renderBankCard = (bank, key) => (
    <div
      key={key}
      className="w-44 sm:w-52 shrink-0 min-w-0 overflow-hidden bg-slate-50 hover:bg-white rounded-2xl border border-slate-200 p-3 sm:p-4 flex flex-col items-center text-center shadow-xs hover:shadow-md transition"
    >
      <div className="relative w-full h-16 sm:h-24 mb-2.5 sm:mb-3 bg-white rounded-xl border border-slate-100 overflow-hidden shrink-0">
        <SafeImage
          src={bank.imageUrl}
          alt={bank.name}
          fill
          sizes="(max-width: 640px) 176px, 208px"
          className="object-contain p-1.5 sm:p-2"
        />
      </div>
      <h3 className="w-full min-w-0 text-xs sm:text-sm font-bold text-slate-900 leading-snug [overflow-wrap:anywhere]">
        {bank.name}
      </h3>
      {bank.note && (
        <p className="w-full min-w-0 text-[11px] sm:text-xs text-slate-500 mt-1 leading-snug [overflow-wrap:anywhere]">
          {bank.note}
        </p>
      )}
    </div>
  );

  return (
    <section className="bg-white border-t border-slate-200 py-10 sm:py-14 px-4 overflow-hidden">
      <style>{`
        @keyframes trusted-banks-marquee {
          0% {
            transform: translate3d(0, 0, 0);
          }
          100% {
            transform: translate3d(-50%, 0, 0);
          }
        }
        .trusted-banks-track {
          animation: trusted-banks-marquee var(--marquee-duration, 24s) linear infinite;
          will-change: transform;
        }
        .trusted-banks-viewport:hover .trusted-banks-track {
          animation-play-state: paused;
        }
        @media (prefers-reduced-motion: reduce) {
          .trusted-banks-track {
            animation: none;
          }
        }
      `}</style>

      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full mb-3">
            <Landmark className="w-3.5 h-3.5" />
            Trusted Partners
          </span>
          <h2 className="text-xl sm:text-3xl font-extrabold text-slate-900 [overflow-wrap:anywhere]">
            Banks &amp; Organizations We&apos;ve Worked With
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-2">
            Trusted by financial institutions and local businesses for reliable service and maintenance.
          </p>
        </div>

        <div className="trusted-banks-viewport relative overflow-hidden py-1">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-8 sm:w-14 bg-gradient-to-r from-white to-transparent z-10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-8 sm:w-14 bg-gradient-to-l from-white to-transparent z-10"
          />

          <div
            className="trusted-banks-track flex w-max"
            style={{ "--marquee-duration": `${durationSeconds}s` }}
          >
            <div className="flex shrink-0 items-stretch gap-3 sm:gap-5 pr-3 sm:pr-5">
              {repeatedBanks.map(({ bank, keyPrefix }) =>
                renderBankCard(bank, `primary-${keyPrefix}-${bank._id}`)
              )}
            </div>
            <div
              aria-hidden="true"
              className="flex shrink-0 items-stretch gap-3 sm:gap-5 pr-3 sm:pr-5"
            >
              {repeatedBanks.map(({ bank, keyPrefix }) =>
                renderBankCard(bank, `clone-${keyPrefix}-${bank._id}`)
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
