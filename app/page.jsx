"use client";

import Link from "next/link";
import SafeImage from "./components/SafeImage";
import { useEffect, useState } from "react";
import ServiceCard from "./components/ServicesCard";
import OfferBanner from "./components/OfferBanner";
import TrustedBanksSection from "./components/TrustedBanksSection";
import { MessageCircle, MapPin, Package } from "lucide-react";

const CATEGORIES = [
  "All",
  "Money Counting Machine",
  "Printer Repair & Service",
  "Computer & Laptop",
  "CCTV Installation",
  "Photocopy Machine",
  "Office Equipment",
];

export default function HomePage() {
  const [services, setServices] = useState([]);
  const [settings, setSettings] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [servicesRes, settingsRes] = await Promise.all([
          fetch("/api/services", { cache: "no-store" }),
          fetch("/api/settings", { cache: "no-store" }),
        ]);
        const servicesData = servicesRes.ok ? await servicesRes.json() : {};
        const settingsData = settingsRes.ok ? await settingsRes.json() : {};

        setServices(servicesData.services || []);
        setSettings(settingsData.settings || null);
      } catch {
        setServices([]);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const filteredServices =
    selectedCategory === "All"
      ? services
      : services.filter((s) => s.category === selectedCategory);

  const cleanWhatsApp = (settings?.whatsappNumber || "9848109713").replace(/\D/g, "");

  return (
    <div>
      <OfferBanner whatsappNumber={settings?.whatsappNumber} />
      {/* Hero Banner */}
      <section className="bg-slate-900 text-white py-10 sm:py-14 md:py-16 px-4">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-6 sm:gap-8 items-center">
          <div>
            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold leading-tight mb-3 sm:mb-4">
              {settings?.heroTitle ||
                "Expert Automobile Electronics, CCTV & Money Counting Machine Services"}
            </h1>
            <p className="text-slate-300 text-sm sm:text-base md:text-lg mb-5 sm:mb-6">
              {settings?.heroSubtitle ||
                "Fast repairs, genuine parts, and professional installation. Message us directly on WhatsApp for instant pricing."}
            </p>
            {settings?.address && (
              <p className="flex items-start gap-2 text-amber-400 text-sm mb-5 sm:mb-6">
                <MapPin className="w-4 h-4 shrink-0 mt-0.5" /> <span>{settings.address}</span>
              </p>
            )}
            <a
              href={`https://wa.me/${cleanWhatsApp}?text=${encodeURIComponent(
                "Hello! I have a question about your repair & installation services."
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-6 py-3 rounded-xl transition min-h-[44px]"
            >
              <MessageCircle className="w-5 h-5 shrink-0" />
              Chat on WhatsApp
            </a>
          </div>

          {/* {settings?.heroImageUrl && (
            <div className="rounded-2xl overflow-hidden shadow-xl border border-slate-700">
              <img
                src={settings.heroImageUrl}
                alt="Hero Banner"
                className="w-full h-72 md:h-80 object-cover"
              />
            </div>
          )} */}
          {settings?.heroImageUrl && (
            <div className="relative h-56 sm:h-72 md:h-80 lg:h-96 w-full rounded-2xl overflow-hidden shadow-xl border border-slate-700">
              <SafeImage
                src={settings.heroImageUrl}
                alt="Hero Banner"
                fill
                loading="eager"
                priority
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          )}
        </div>
      </section>

      {/* Filter & Service Catalog */}
      <section id="services" className="max-w-7xl mx-auto px-4 py-8 sm:py-12">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6 sm:mb-8">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold transition min-h-[40px] ${selectedCategory === cat
                    ? "bg-slate-900 text-white"
                    : "bg-white text-slate-700 border border-slate-300 hover:bg-slate-100"
                  }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <Link
            href="/packages"
            prefetch={false}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold px-4 py-2.5 sm:py-2 rounded-full text-sm transition min-h-[44px] sm:min-h-[40px] shrink-0"
          >
            <Package className="w-4 h-4 shrink-0" />
            Day / Monthly / Annual Packages
          </Link>
        </div>

        {loading ? (
          <p className="text-slate-500">Loading services...</p>
        ) : filteredServices.length === 0 ? (
          <div className="bg-white p-8 sm:p-10 rounded-2xl text-center border border-slate-200 text-slate-500">
            No services listed in this category yet. Log in as Admin to add services!
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {filteredServices.map((service, index) => (
              <ServiceCard
                key={service._id}
                service={service}
                whatsappNumber={settings?.whatsappNumber}
                eager={index === 0}
              />
            ))}
          </div>
        )}
      </section>

      <TrustedBanksSection />

      {/* Floating WhatsApp Button */}
      {/* <a
        href={`https://wa.me/${cleanWhatsApp}`}
        target="_blank"
        rel="noopener noreferrer"
        title="Chat on WhatsApp"
        className="fixed bottom-6 right-6 bg-emerald-600 hover:bg-emerald-700 text-white p-4 rounded-full shadow-lg transition z-50"
      >
        <MessageCircle className="w-6 h-6" />
      </a> */}
    </div>
  );
}