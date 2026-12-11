"use client";

import Link from "next/link";
import SafeImage from "./components/SafeImage";
import { useEffect, useState } from "react";
import ServiceCard from "./components/ServicesCard";
import { MessageCircle, MapPin, Package } from "lucide-react";

const CATEGORIES = [
  "All",
  "Automobile Electronics",
  "Money Counting Machine",
  "CCTV Installation",
  "Other",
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
          fetch("/api/services"),
          fetch("/api/settings"),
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
      {/* Hero Banner */}
      <section className="bg-slate-900 text-white py-16 px-4">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-8 items-center">
          <div>
            <h1 className="text-3xl md:text-5xl font-extrabold leading-tight mb-4">
              {settings?.heroTitle ||
                "Expert Automobile Electronics, CCTV & Money Counting Machine Services"}
            </h1>
            <p className="text-slate-300 text-base md:text-lg mb-6">
              {settings?.heroSubtitle ||
                "Fast repairs, genuine parts, and professional installation. Message us directly on WhatsApp for instant pricing."}
            </p>
            {settings?.address && (
              <p className="flex items-center gap-2 text-amber-400 text-sm mb-6">
                <MapPin className="w-4 h-4" /> {settings.address}
              </p>
            )}
            <a
              href={`https://wa.me/${cleanWhatsApp}?text=${encodeURIComponent(
                "Hello! I have a question about your repair & installation services."
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-6 py-3 rounded-xl transition"
            >
              <MessageCircle className="w-5 h-5" />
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
            <div className="relative h-72 md:h-80 w-full rounded-2xl overflow-hidden shadow-xl border border-slate-700">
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
      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition ${selectedCategory === cat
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
            className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold px-4 py-2 rounded-full text-sm transition"
          >
            <Package className="w-4 h-4" />
            Day / Monthly / Annual Packages
          </Link>
        </div>

        {loading ? (
          <p className="text-slate-500">Loading services...</p>
        ) : filteredServices.length === 0 ? (
          <div className="bg-white p-10 rounded-2xl text-center border border-slate-200 text-slate-500">
            No services listed in this category yet. Log in as Admin to add services!
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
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

      {/* Floating WhatsApp Button */}
      <a
        href={`https://wa.me/${cleanWhatsApp}`}
        target="_blank"
        rel="noopener noreferrer"
        title="Chat on WhatsApp"
        className="fixed bottom-6 right-6 bg-emerald-600 hover:bg-emerald-700 text-white p-4 rounded-full shadow-lg transition z-50"
      >
        <MessageCircle className="w-6 h-6" />
      </a>
    </div>
  );
}