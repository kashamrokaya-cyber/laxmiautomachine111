import Link from "next/link";
import SafeImage from "./SafeImage";
import { MessageCircle, Package } from "lucide-react";

export default function ServiceCard({ service, whatsappNumber, eager = false }) {
  const cleanNumber = (whatsappNumber || "9848109713").replace(/\D/g, "");
  const message = encodeURIComponent(
    `Hello! I would like to ask for the price and details of:\n*Service:* ${service.title}\n*Category:* ${service.category}`
  );
  const whatsappUrl = `https://wa.me/${cleanNumber}?text=${message}`;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col">
      <div className="relative h-52 w-full bg-slate-100 overflow-hidden">
        <SafeImage
          src={service.imageUrl}
          alt={service.title}
          fill
          loading={eager ? "eager" : undefined}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover"
        />
      </div>

      <div className="p-5 flex flex-col flex-grow">
        <span className="text-xs font-semibold uppercase tracking-wider text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full w-fit mb-2">
          {service.category}
        </span>

        <h3 className="text-lg font-bold text-slate-900 mb-2">{service.title}</h3>
        <p className="text-sm text-slate-600 flex-grow mb-4">{service.description}</p>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-500">{service.priceNote}</span>

          <div className="flex items-center gap-2">
            <Link
              href={`/packages?service=${service._id}`}
              className="flex items-center gap-1 border border-slate-300 hover:bg-slate-100 text-slate-800 text-sm font-semibold px-3 py-2 rounded-lg transition"
            >
              <Package className="w-4 h-4" />
              Packages
            </Link>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold px-3.5 py-2 rounded-lg transition"
            >
              <MessageCircle className="w-4 h-4" />
              Ask Price
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}