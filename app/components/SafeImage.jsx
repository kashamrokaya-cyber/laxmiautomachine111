"use client";

import Image from "next/image";
import { useState } from "react";
import { ImageOff } from "lucide-react";

function isUsableSrc(src) {
  if (typeof src !== "string") return false;
  const trimmed = src.trim();
  return (
    trimmed.startsWith("/") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("data:image/")
  );
}

/**
 * Renders Next.js Image safely for both Cloudinary uploads and pasted external URLs,
 * falling back cleanly instead of crashing if a URL is invalid or fails to load.
 */
export default function SafeImage({ src, alt, className = "", ...props }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const cleanSrc = typeof src === "string" ? src.trim() : "";

  if (!isUsableSrc(cleanSrc) || failedSrc === cleanSrc) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-slate-100 text-slate-400 text-xs gap-1">
        <ImageOff className="w-6 h-6" />
        <span>Image unavailable</span>
      </div>
    );
  }

  const isCloudinary = cleanSrc.startsWith("https://res.cloudinary.com/");

  return (
    <Image
      src={cleanSrc}
      alt={alt}
      unoptimized={!isCloudinary}
      className={className}
      onError={() => setFailedSrc(cleanSrc)}
      {...props}
    />
  );
}
