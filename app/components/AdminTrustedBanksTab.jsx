"use client";

import { useState } from "react";
import { Plus, Upload, Pencil, Trash2, Landmark } from "lucide-react";
import SafeImage from "./SafeImage";

const INPUT_CLASS =
  "w-full border border-slate-300 rounded-lg px-3 py-2 text-base sm:text-sm text-slate-900 bg-white placeholder:text-slate-400";

const EMPTY_BANK = {
  name: "",
  note: "",
  imageUrl: "",
  imagePublicId: "",
  isActive: true,
};

/** Admin tab for uploading, editing, hiding, and deleting trusted/worked-with bank logos. */
export default function AdminTrustedBanksTab({ banks, onRefresh, onNotify }) {
  const [form, setForm] = useState(EMPTY_BANK);
  const [editingId, setEditingId] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  async function handleImageUpload(e) {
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
        onNotify(data.error || "Bank image upload failed", true);
        return;
      }
      setForm((prev) => ({
        ...prev,
        imageUrl: data.imageUrl,
        imagePublicId: data.imagePublicId,
      }));
      onNotify("Bank image uploaded.");
    } catch {
      onNotify("Bank image upload failed", true);
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    onNotify("");

    try {
      const url = editingId ? `/api/trusted-bank/${editingId}` : "/api/trusted-banks";
      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          name: form.name.trim(),
          note: form.note.trim(),
          imageUrl: form.imageUrl.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error || "Failed to save bank", true);
        return;
      }

      setForm(EMPTY_BANK);
      setEditingId(null);
      await onRefresh();
      onNotify(editingId ? "Trusted bank updated." : "Trusted bank added.");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(bank) {
    const res = await fetch(`/api/trusted-bank/${bank._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !bank.isActive }),
    });
    if (res.ok) {
      await onRefresh();
      onNotify(`"${bank.name}" is now ${bank.isActive ? "hidden" : "visible on home"}.`);
    }
  }

  async function handleDelete(id) {
    if (!confirm("Delete this trusted bank?")) return;
    const res = await fetch(`/api/trusted-bank/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      onNotify(data.error || "Failed to delete bank", true);
      return;
    }
    await onRefresh();
    onNotify("Trusted bank deleted.");
  }

  function startEdit(bank) {
    setEditingId(bank._id);
    setForm({
      name: bank.name || "",
      note: bank.note || "",
      imageUrl: bank.imageUrl || "",
      imagePublicId: bank.imagePublicId || "",
      isActive: bank.isActive !== false,
    });
  }

  return (
    <div className="grid lg:grid-cols-3 gap-5 sm:gap-6">
      <form
        onSubmit={handleSubmit}
        className="min-w-0 bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 space-y-4 h-fit"
      >
        <h2 className="font-bold text-lg text-slate-900 flex items-center gap-2">
          <Plus className="w-4 h-4" />
          {editingId ? "Edit Trusted Bank" : "Add Trusted Bank"}
        </h2>

        <input
          type="text"
          placeholder="Bank Name (e.g. Nepal Bank Ltd)"
          required
          className={INPUT_CLASS}
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />

        <input
          type="text"
          placeholder="Work Note (optional, e.g. Counting Machine AMC)"
          className={INPUT_CLASS}
          value={form.note}
          onChange={(e) => setForm({ ...form, note: e.target.value })}
        />

        <div className="space-y-2">
          <label className="flex items-center justify-center gap-2 text-sm font-medium text-slate-700 cursor-pointer border border-dashed border-slate-300 rounded-lg px-3 py-2.5 hover:bg-slate-50 transition min-h-[44px]">
            <Upload className="w-4 h-4 shrink-0" />
            <span>{uploading ? "Uploading..." : "Upload Bank Logo / Image"}</span>
            <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
          </label>
          <input
            type="text"
            placeholder="Or paste Bank Image URL (https://...)"
            required
            className={INPUT_CLASS}
            value={form.imageUrl}
            onChange={(e) =>
              setForm({
                ...form,
                imageUrl: e.target.value,
                imagePublicId: "",
              })
            }
          />
        </div>

        {form.imageUrl && (
          <div className="relative h-28 w-full rounded-xl border border-slate-200 bg-slate-50 overflow-hidden p-2">
            <SafeImage
              src={form.imageUrl}
              alt={form.name || "Bank preview"}
              fill
              sizes="(max-width: 1024px) 100vw, 320px"
              className="object-contain p-2"
            />
          </div>
        )}

        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
          />
          Show on Home Page
        </label>

        <div className="flex gap-2">
          <button
            disabled={saving || uploading}
            className="flex-1 bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2.5 rounded-lg text-sm min-h-[42px]"
          >
            {saving ? "Saving..." : editingId ? "Update Bank" : "Add Bank"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY_BANK);
              }}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-700"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="min-w-0 lg:col-span-2 space-y-3">
        {banks.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-slate-500 text-sm flex flex-col items-center gap-2">
            <Landmark className="w-7 h-7 text-slate-400" />
            <span>No trusted banks added yet. Upload a bank logo using the form.</span>
          </div>
        ) : (
          banks.map((bank) => (
            <div
              key={bank._id}
              className="min-w-0 overflow-hidden bg-white p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4"
            >
              <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
                <div className="relative w-14 h-14 sm:w-16 rounded-lg border border-slate-200 bg-slate-50 shrink-0 overflow-hidden">
                  <SafeImage
                    src={bank.imageUrl}
                    alt={bank.name}
                    fill
                    sizes="64px"
                    className="object-contain p-1.5"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-slate-900 [overflow-wrap:anywhere]">{bank.name}</h3>
                    {!bank.isActive && (
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-red-100 text-red-700 shrink-0">
                        Hidden
                      </span>
                    )}
                  </div>
                  {bank.note && (
                    <p className="text-xs text-slate-500 mt-0.5 [overflow-wrap:anywhere]">{bank.note}</p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-2 shrink-0">
                <button
                  onClick={() => handleToggleActive(bank)}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-xs hover:bg-slate-100 text-slate-700 min-h-[40px]"
                >
                  {bank.isActive ? "Hide" : "Show"}
                </button>
                <button
                  onClick={() => startEdit(bank)}
                  className="p-2 border border-slate-300 rounded-lg hover:bg-slate-100 min-h-[40px] min-w-[40px] flex items-center justify-center"
                  title="Edit bank"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(bank._id)}
                  className="p-2 border border-red-200 text-red-600 rounded-lg hover:bg-red-50 min-h-[40px] min-w-[40px] flex items-center justify-center"
                  title="Delete bank"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
