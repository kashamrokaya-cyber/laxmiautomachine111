"use client";

import { useState } from "react";
import { Plus, Upload, Trash2, X, Sparkles } from "lucide-react";
import { OfferBannerCard } from "./OfferBanner";

const INPUT_CLASS =
  "w-full border border-slate-300 rounded-lg px-3 py-2 text-base sm:text-sm text-slate-900 bg-white placeholder:text-slate-400";

const EMPTY_OFFER = {
  title: "",
  badgeText: "SPECIAL OFFER",
  subtitle: "",
  offerPrice: "",
  originalPrice: "",
  highlights: [],
  bgColor: "#0f172a",
  textColor: "#ffffff",
  bgImageUrl: "",
  bgImagePublicId: "",
  ctaText: "Claim Offer on WhatsApp",
  ctaLink: "",
  isActive: true,
};

/** Admin panel tab to configure and preview the home-page Offer Banner dynamically. */
export default function AdminOfferTab({ initialOffer, defaultWhatsApp, onRefresh, onNotify }) {
  const [form, setForm] = useState(() =>
    initialOffer ? { ...EMPTY_OFFER, ...initialOffer } : EMPTY_OFFER
  );
  const [newHighlight, setNewHighlight] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  function addHighlight() {
    const trimmed = newHighlight.trim();
    if (!trimmed) return;
    setForm((prev) => ({ ...prev, highlights: [...prev.highlights, trimmed] }));
    setNewHighlight("");
  }

  function updateHighlight(index, value) {
    setForm((prev) => ({
      ...prev,
      highlights: prev.highlights.map((item, i) => (i === index ? value : item)),
    }));
  }

  function removeHighlight(index) {
    setForm((prev) => ({
      ...prev,
      highlights: prev.highlights.filter((_, i) => i !== index),
    }));
  }

  async function handleBgUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    setUploading(true);
    onNotify("");
    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error || "Background image upload failed", true);
        return;
      }
      setForm((prev) => ({
        ...prev,
        bgImageUrl: data.imageUrl,
        bgImagePublicId: data.imagePublicId,
      }));
      onNotify("Background image uploaded. Click Save Offer Banner to apply.");
    } catch {
      onNotify("Background image upload failed", true);
    } finally {
      setUploading(false);
    }
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    onNotify("");
    try {
      const res = await fetch("/api/offer", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error || "Failed to save offer banner", true);
        return;
      }
      if (data.offer) setForm({ ...EMPTY_OFFER, ...data.offer });
      await onRefresh();
      onNotify("Offer banner saved.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!confirm("Delete the offer banner?")) return;
    const res = await fetch("/api/offer", { method: "DELETE" });
    if (res.ok) {
      setForm(EMPTY_OFFER);
      await onRefresh();
      onNotify("Offer banner deleted.");
    } else {
      const data = await res.json();
      onNotify(data.error || "Failed to delete offer banner", true);
    }
  }

  return (
    <div className="grid lg:grid-cols-2 gap-6 items-start">
      <form
        onSubmit={handleSave}
        className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold text-lg text-slate-900 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500" />
            Offer Banner Settings
          </h2>
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            />
            Active on Home
          </label>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <input
            type="text"
            placeholder="Offer Title (e.g. Festive Mega Deal)"
            required
            className={INPUT_CLASS}
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <input
            type="text"
            placeholder="Badge Text (e.g. LIMITED OFFER)"
            className={INPUT_CLASS}
            value={form.badgeText}
            onChange={(e) => setForm({ ...form, badgeText: e.target.value })}
          />
        </div>

        <textarea
          placeholder="Offer Subtitle / Description"
          rows={2}
          className={INPUT_CLASS}
          value={form.subtitle}
          onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
        />

        <div className="grid sm:grid-cols-2 gap-3">
          <input
            type="text"
            placeholder="Offer Price / Prize (e.g. Rs. 999 or 25% OFF)"
            className={INPUT_CLASS}
            value={form.offerPrice}
            onChange={(e) => setForm({ ...form, offerPrice: e.target.value })}
          />
          <input
            type="text"
            placeholder="Original Price (optional, e.g. Rs. 1500)"
            className={INPUT_CLASS}
            value={form.originalPrice}
            onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">Background Color</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={form.bgColor || "#0f172a"}
                onChange={(e) => setForm({ ...form, bgColor: e.target.value })}
                className="w-10 h-10 sm:h-9 rounded border border-slate-300 cursor-pointer shrink-0"
              />
              <input
                type="text"
                className={INPUT_CLASS}
                value={form.bgColor}
                onChange={(e) => setForm({ ...form, bgColor: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">Text Color</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={form.textColor || "#ffffff"}
                onChange={(e) => setForm({ ...form, textColor: e.target.value })}
                className="w-10 h-10 sm:h-9 rounded border border-slate-300 cursor-pointer shrink-0"
              />
              <input
                type="text"
                className={INPUT_CLASS}
                value={form.textColor}
                onChange={(e) => setForm({ ...form, textColor: e.target.value })}
              />
            </div>
          </div>
        </div>

        <div className="space-y-2 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
              <Upload className="w-4 h-4" />
              {uploading ? "Uploading..." : "Upload Background Image (optional)"}
              <input type="file" accept="image/*" className="hidden" onChange={handleBgUpload} />
            </label>
            {form.bgImageUrl && (
              <button
                type="button"
                onClick={() => setForm({ ...form, bgImageUrl: "", bgImagePublicId: "" })}
                className="text-xs text-red-600 hover:underline"
              >
                Clear Image
              </button>
            )}
          </div>
          <input
            type="text"
            placeholder="Or paste Background Image URL (https://...)"
            className={INPUT_CLASS}
            value={form.bgImageUrl}
            onChange={(e) =>
              setForm({ ...form, bgImageUrl: e.target.value, bgImagePublicId: "" })
            }
          />
        </div>

        <div className="space-y-2 border-t border-slate-100 pt-3">
          <label className="block text-sm font-semibold text-slate-800">
            Offer Highlights / Prizes ({form.highlights.length})
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Add highlight (e.g. Free CCTV Checkup)"
              className={INPUT_CLASS}
              value={newHighlight}
              onChange={(e) => setNewHighlight(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addHighlight();
                }
              }}
            />
            <button
              type="button"
              onClick={addHighlight}
              className="px-3 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold rounded-lg text-sm shrink-0 inline-flex items-center gap-1"
            >
              <Plus className="w-4 h-4" /> Add
            </button>
          </div>

          {form.highlights.length > 0 && (
            <div className="space-y-2 max-h-44 overflow-y-auto pt-1">
              {form.highlights.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    className={INPUT_CLASS}
                    value={item}
                    onChange={(e) => updateHighlight(idx, e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => removeHighlight(idx)}
                    title="Remove highlight"
                    className="p-2 border border-red-200 text-red-600 rounded-lg hover:bg-red-50 shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid sm:grid-cols-2 gap-3 border-t border-slate-100 pt-3">
          <input
            type="text"
            placeholder="Button Text (e.g. Claim Offer)"
            className={INPUT_CLASS}
            value={form.ctaText}
            onChange={(e) => setForm({ ...form, ctaText: e.target.value })}
          />
          <input
            type="text"
            placeholder="Custom Link (blank = WhatsApp)"
            className={INPUT_CLASS}
            value={form.ctaLink}
            onChange={(e) => setForm({ ...form, ctaLink: e.target.value })}
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-2 pt-1">
          <button
            disabled={saving || uploading}
            className="flex-1 bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2.5 rounded-lg text-sm min-h-[44px]"
          >
            {saving ? "Saving..." : "Save Offer Banner"}
          </button>
          <button
            type="button"
            onClick={handleDelete}
            title="Delete offer banner"
            className="px-3 py-2.5 border border-red-200 text-red-600 rounded-lg hover:bg-red-50 text-sm inline-flex items-center justify-center gap-1 min-h-[44px]"
          >
            <Trash2 className="w-4 h-4" /> Delete
          </button>
        </div>
      </form>

      <div className="space-y-3">
        <p className="text-sm font-semibold text-slate-700">Live Preview (Home Popup)</p>
        <OfferBannerCard offer={form} whatsappNumber={defaultWhatsApp} onClose={() => {}} preview />
      </div>
    </div>
  );
}
