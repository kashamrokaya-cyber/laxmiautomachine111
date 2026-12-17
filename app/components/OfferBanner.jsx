"use client";

import { useEffect, useState } from "react";
import { X, Sparkles, Check, MessageCircle } from "lucide-react";

const DISMISSED_KEY = "dismissed_offer_key";

function resolveOfferHref(ctaLink, cleanWa, defaultWaMessage) {
  const raw = (ctaLink || "").trim();
  const defaultHref = `https://wa.me/${cleanWa}?text=${defaultWaMessage}`;

  if (!raw) return defaultHref;
  if (raw.startsWith("/") && !raw.startsWith("//")) return raw;

  const maybeUrl = /^https?:\/\//i.test(raw)
    ? raw
    : /^(wa\.me|api\.whatsapp\.com)\//i.test(raw)
      ? `https://${raw}`
      : null;

  if (maybeUrl) {
    try {
      const parsed = new URL(maybeUrl);
      const host = parsed.hostname.toLowerCase();
      if (host === "wa.me" || host === "www.wa.me") {
        const text = parsed.searchParams.get("text");
        const encoded = text ? encodeURIComponent(text) : defaultWaMessage;
        return `https://wa.me/${cleanWa}?text=${encoded}`;
      }
      if (host === "api.whatsapp.com") {
        parsed.searchParams.set("phone", cleanWa);
        return parsed.toString();
      }
      return parsed.toString();
    } catch {
      return defaultHref;
    }
  }

  // Plain text (e.g. "Hello...") becomes the prefilled WhatsApp message rather than a relative route
  return `https://wa.me/${cleanWa}?text=${encodeURIComponent(raw)}`;
}

/** Reusable offer banner card used both for the home popup and the admin live preview. */
export function OfferBannerCard({ offer, whatsappNumber = "9848109713", onClose, preview = false }) {
  if (!offer) return null;

  const cleanWa = (whatsappNumber || "9848109713").replace(/\D/g, "") || "9848109713";
  const waMessage = encodeURIComponent(
    `Hello! I want to claim the offer: *${offer.title}*${offer.offerPrice ? ` (${offer.offerPrice})` : ""}.`
  );
  const targetHref = resolveOfferHref(offer.ctaLink, cleanWa, waMessage);
  const isExternal = /^https?:\/\//i.test(targetHref);

  return (
    <div
      className={`relative w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl border border-white/15 ${
        preview ? "" : "max-h-[90dvh] overflow-y-auto"
      }`}
      style={{
        backgroundColor: offer.bgColor || "#0f172a",
        color: offer.textColor || "#ffffff",
        backgroundImage: offer.bgImageUrl ? `url("${offer.bgImageUrl}")` : undefined,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {offer.bgImageUrl && <div className="absolute inset-0 bg-black/45 pointer-events-none" />}

      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close offer"
          title="Close"
          className="absolute top-3 right-3 z-20 w-9 h-9 sm:w-8 sm:h-8 rounded-full bg-black/50 hover:bg-black/75 text-white flex items-center justify-center transition"
        >
          <X className="w-5 h-5" />
        </button>
      )}

      <div className="relative z-10 p-5 sm:p-8 space-y-4">
        {offer.badgeText && (
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-amber-400 text-slate-950">
            <Sparkles className="w-3.5 h-3.5" />
            {offer.badgeText}
          </span>
        )}

        <h2 className="text-xl sm:text-3xl font-extrabold leading-tight pr-9 break-words">
          {offer.title || "Special Offer"}
        </h2>

        {offer.subtitle && <p className="text-sm sm:text-base opacity-90">{offer.subtitle}</p>}

        {(offer.offerPrice || offer.originalPrice) && (
          <div className="flex flex-wrap items-baseline gap-3 pt-1">
            {offer.offerPrice && (
              <span className="text-2xl sm:text-3xl font-extrabold text-amber-400">
                {offer.offerPrice}
              </span>
            )}
            {offer.originalPrice && (
              <span className="text-sm line-through opacity-70">{offer.originalPrice}</span>
            )}
          </div>
        )}

        {Array.isArray(offer.highlights) && offer.highlights.length > 0 && (
          <ul className="space-y-1.5 text-sm pt-1">
            {offer.highlights.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="pt-2">
          <a
            href={preview ? undefined : targetHref}
            onClick={preview ? (e) => e.preventDefault() : undefined}
            target={isExternal ? "_blank" : undefined}
            rel={isExternal ? "noopener noreferrer" : undefined}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-5 py-3 sm:py-2.5 rounded-xl text-sm transition shadow min-h-[44px]"
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span>{offer.ctaText || "Claim Offer on WhatsApp"}</span>
          </a>
        </div>
      </div>
    </div>
  );
}

/** Home-page offer popup shown when opening the site; dismissible via the top-right cross button. */
export default function OfferBanner({ whatsappNumber }) {
  const [offer, setOffer] = useState(null);

  useEffect(() => {
    let active = true;
    fetch("/api/offer", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.offer || !data.offer.isActive) return;
        const key = `${data.offer._id}:${data.offer.updatedAt || ""}`;
        try {
          if (sessionStorage.getItem(DISMISSED_KEY) === key) return;
        } catch {
          // Ignore storage errors
        }
        setOffer(data.offer);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  function handleClose() {
    if (offer) {
      const key = `${offer._id}:${offer.updatedAt || ""}`;
      try {
        sessionStorage.setItem(DISMISSED_KEY, key);
      } catch {
        // Ignore storage errors
      }
    }
    setOffer(null);
  }

  if (!offer) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <OfferBannerCard offer={offer} whatsappNumber={whatsappNumber} onClose={handleClose} />
    </div>
  );
}
