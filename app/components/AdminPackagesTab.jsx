"use client";

import { useState } from "react";
import { Plus, Pencil, Trash2, X, Check } from "lucide-react";

const DURATIONS = ["Day", "Monthly", "Annual"];

const INPUT_CLASS =
  "w-full border border-slate-300 rounded-lg px-3 py-2 text-base sm:text-sm text-slate-900 bg-white placeholder:text-slate-400";

const EMPTY_PACKAGE = {
  name: "",
  duration: "Monthly",
  price: "",
  description: "",
  service: "",
  features: [],
  isPopular: false,
  isActive: true,
};

/** Admin panel tab for creating, editing, and deleting Day/Monthly/Annual packages and their dynamic features. */
export default function AdminPackagesTab({ services, packages, onRefresh, onNotify }) {
  const [form, setForm] = useState(EMPTY_PACKAGE);
  const [newFeature, setNewFeature] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  function addFeature() {
    const trimmed = newFeature.trim();
    if (!trimmed) return;
    setForm((prev) => ({ ...prev, features: [...prev.features, trimmed] }));
    setNewFeature("");
  }

  function updateFeature(index, value) {
    setForm((prev) => ({
      ...prev,
      features: prev.features.map((f, i) => (i === index ? value : f)),
    }));
  }

  function removeFeature(index) {
    setForm((prev) => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index),
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    onNotify("");
    try {
      const url = editingId ? `/api/package/${editingId}` : "/api/packages";
      const method = editingId ? "PUT" : "POST";
      const payload = {
        ...form,
        name: form.name.trim(),
        price: form.price.trim(),
        description: form.description.trim(),
        features: form.features.map((f) => f.trim()).filter(Boolean),
      };

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error || "Failed to save package", true);
        return;
      }

      setForm(EMPTY_PACKAGE);
      setNewFeature("");
      setEditingId(null);
      await onRefresh();
      onNotify(editingId ? "Package updated." : "Package added.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm("Delete this package?")) return;
    const res = await fetch(`/api/package/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      onNotify(data.error || "Failed to delete package", true);
      return;
    }
    await onRefresh();
    onNotify("Package deleted.");
  }

  async function handleToggleActive(pkg) {
    const res = await fetch(`/api/package/${pkg._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !pkg.isActive }),
    });
    if (res.ok) {
      await onRefresh();
      onNotify(`Package ${pkg.isActive ? "hidden" : "activated"}.`);
    }
  }

  function startEdit(pkg) {
    setEditingId(pkg._id);
    setForm({
      name: pkg.name,
      duration: pkg.duration || "Monthly",
      price: pkg.price,
      description: pkg.description || "",
      service: pkg.service?._id || "",
      features: Array.isArray(pkg.features) ? [...pkg.features] : [],
      isPopular: Boolean(pkg.isPopular),
      isActive: pkg.isActive !== false,
    });
    setNewFeature("");
  }

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 space-y-4 h-fit"
      >
        <h2 className="font-bold text-lg text-slate-900 flex items-center gap-2">
          <Plus className="w-4 h-4" />
          {editingId ? "Edit Package" : "Add Package"}
        </h2>

        <input
          type="text"
          placeholder="Package Name (e.g. Standard AMC)"
          required
          className={INPUT_CLASS}
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <select
            className={INPUT_CLASS}
            value={form.duration}
            onChange={(e) => setForm({ ...form, duration: e.target.value })}
          >
            {DURATIONS.map((dur) => (
              <option key={dur} value={dur}>
                {dur}
              </option>
            ))}
          </select>

          <input
            type="text"
            placeholder="Price (e.g. Rs. 1500)"
            required
            className={INPUT_CLASS}
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
          />
        </div>

        <select
          className={INPUT_CLASS}
          value={form.service}
          onChange={(e) => setForm({ ...form, service: e.target.value })}
        >
          <option value="">General (All Services)</option>
          {services.map((s) => (
            <option key={s._id} value={s._id}>
              {s.title}
            </option>
          ))}
        </select>

        <textarea
          placeholder="Short description (optional)"
          rows={2}
          className={INPUT_CLASS}
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />

        <div className="space-y-2 border-t border-slate-100 pt-3">
          <label className="block text-sm font-semibold text-slate-800">
            Package Features ({form.features.length})
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Add feature (e.g. 24/7 Support)"
              className={INPUT_CLASS}
              value={newFeature}
              onChange={(e) => setNewFeature(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addFeature();
                }
              }}
            />
            <button
              type="button"
              onClick={addFeature}
              className="px-3 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold rounded-lg text-sm shrink-0"
            >
              Add
            </button>
          </div>

          {form.features.length > 0 && (
            <div className="space-y-2 max-h-56 overflow-y-auto pt-1">
              {form.features.map((feat, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    className={INPUT_CLASS}
                    value={feat}
                    onChange={(e) => updateFeature(idx, e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => removeFeature(idx)}
                    title="Delete feature"
                    className="p-2 border border-red-200 text-red-600 rounded-lg hover:bg-red-50 shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-4 text-sm text-slate-700">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.isPopular}
              onChange={(e) => setForm({ ...form, isPopular: e.target.checked })}
            />
            Popular
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            />
            Active
          </label>
        </div>

        <div className="flex gap-2">
          <button
            disabled={saving}
            className="flex-1 bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2 rounded-lg text-sm"
          >
            {saving ? "Saving..." : editingId ? "Update Package" : "Add Package"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY_PACKAGE);
                setNewFeature("");
              }}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-700"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="lg:col-span-2 space-y-3">
        {packages.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-slate-500 text-sm">
            No packages yet. Add a Day, Monthly, or Annual package using the form.
          </div>
        ) : (
          packages.map((pkg) => (
            <div
              key={pkg._id}
              className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                    {pkg.duration}
                  </span>
                  {pkg.isPopular && (
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                      Popular
                    </span>
                  )}
                  {!pkg.isActive && (
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-red-100 text-red-700">
                      Hidden
                    </span>
                  )}
                  {pkg.service?.title && (
                    <span className="text-xs text-amber-600 font-medium">{pkg.service.title}</span>
                  )}
                </div>

                <h3 className="font-bold text-slate-900">
                  {pkg.name} — <span className="text-emerald-700">{pkg.price}</span>
                </h3>
                {pkg.description && <p className="text-sm text-slate-600">{pkg.description}</p>}

                {pkg.features?.length > 0 && (
                  <ul className="space-y-1 pt-1">
                    {pkg.features.map((f, i) => (
                      <li key={i} className="text-xs text-slate-600 flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="flex flex-wrap gap-2 shrink-0">
                <button
                  onClick={() => handleToggleActive(pkg)}
                  className="px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs hover:bg-slate-100 text-slate-700"
                >
                  {pkg.isActive ? "Hide" : "Activate"}
                </button>
                <button
                  onClick={() => startEdit(pkg)}
                  className="p-2 border border-slate-300 rounded-lg hover:bg-slate-100"
                  title="Edit package & features"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(pkg._id)}
                  className="p-2 border border-red-200 text-red-600 rounded-lg hover:bg-red-50"
                  title="Delete package"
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
