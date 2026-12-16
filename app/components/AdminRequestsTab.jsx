"use client";

import { useState } from "react";
import { Check, X, Trash2, Phone, Mail, User, Package } from "lucide-react";

const STATUS_BADGE = {
  pending: "bg-amber-100 text-amber-800",
  approved: "bg-emerald-100 text-emerald-800",
  rejected: "bg-red-100 text-red-700",
};

/** Admin panel tab showing user package requests with contact details and Approve/Reject actions. */
export default function AdminRequestsTab({ requests, defaultWhatsApp, onRefresh, onNotify }) {
  const [waInputs, setWaInputs] = useState({});
  const [busyId, setBusyId] = useState(null);

  async function updateStatus(reqItem, status) {
    setBusyId(reqItem._id);
    onNotify("");
    try {
      const whatsapp = (waInputs[reqItem._id] ?? defaultWhatsApp ?? "").trim();
      const res = await fetch(`/api/package-request/${reqItem._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, approvedWhatsApp: whatsapp }),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error || "Failed to update request", true);
        return;
      }
      await onRefresh();
      onNotify(
        status === "approved"
          ? `Approved "${reqItem.packageName}" for ${reqItem.userName}.`
          : `Updated request status to ${status}.`
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id) {
    if (!confirm("Delete this package request?")) return;
    const res = await fetch(`/api/package-request/${id}`, { method: "DELETE" });
    if (res.ok) {
      await onRefresh();
      onNotify("Request deleted.");
    } else {
      const data = await res.json();
      onNotify(data.error || "Failed to delete request", true);
    }
  }

  if (requests.length === 0) {
    return (
      <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-slate-500 text-sm">
        No package requests yet. Requests appear here when users click a package.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {requests.map((r) => {
        const waVal = waInputs[r._id] ?? (r.approvedWhatsApp || defaultWhatsApp || "");
        const cleanUserPhone = (r.userPhone || "").replace(/\D/g, "");
        return (
          <div
            key={r._id}
            className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
          >
            <div className="space-y-2 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`text-xs font-bold uppercase px-2.5 py-0.5 rounded-full ${
                    STATUS_BADGE[r.status] || STATUS_BADGE.pending
                  }`}
                >
                  {r.status}
                </span>
                <span className="text-xs text-slate-400">
                  {new Date(r.createdAt).toLocaleString()}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-slate-900 font-bold">
                <Package className="w-4 h-4 text-amber-500" />
                <span>{r.packageName}</span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                  {r.packageDuration}
                </span>
                <span className="text-emerald-700">{r.packagePrice}</span>
              </div>

              <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-600">
                <span className="flex items-center gap-1.5">
                  <User className="w-4 h-4 text-slate-400" />
                  <strong className="text-slate-800">{r.userName}</strong>
                </span>
                <span className="flex items-center gap-1.5 min-w-0">
                  <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="break-all">{r.userEmail}</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <Phone className="w-4 h-4 text-slate-400" />
                  {cleanUserPhone ? (
                    <a
                      href={`https://wa.me/${cleanUserPhone}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-700 font-semibold hover:underline"
                    >
                      {r.userPhone}
                    </a>
                  ) : (
                    <span className="text-slate-400">No phone provided</span>
                  )}
                </span>
              </div>

              {r.status === "approved" && r.approvedWhatsApp && (
                <p className="text-xs text-emerald-700 font-medium">
                  Approved WhatsApp shown to user: <strong>{r.approvedWhatsApp}</strong>
                </p>
              )}
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2 shrink-0 w-full lg:w-auto">
              <input
                type="text"
                placeholder="Approval WhatsApp No."
                value={waVal}
                onChange={(e) => setWaInputs((prev) => ({ ...prev, [r._id]: e.target.value }))}
                className="border border-slate-300 rounded-lg px-3 py-2 sm:py-1.5 text-base sm:text-xs text-slate-900 bg-white w-full sm:w-44 min-h-[40px] sm:min-h-[34px]"
              />
              <div className="flex items-center gap-2">
                <button
                  disabled={busyId === r._id || r.status === "approved"}
                  onClick={() => updateStatus(r, "approved")}
                  className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1 px-3 py-2 sm:py-1.5 rounded-lg text-xs font-semibold transition min-h-[40px] sm:min-h-[34px] ${
                    r.status === "approved"
                      ? "bg-emerald-100 text-emerald-700 cursor-not-allowed"
                      : "bg-emerald-600 hover:bg-emerald-700 text-white"
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                  Approve
                </button>
                <button
                  disabled={busyId === r._id || r.status === "rejected"}
                  onClick={() => updateStatus(r, "rejected")}
                  className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1 px-3 py-2 sm:py-1.5 rounded-lg text-xs font-semibold transition min-h-[40px] sm:min-h-[34px] ${
                    r.status === "rejected"
                      ? "bg-red-100 text-red-700 cursor-not-allowed"
                      : "border border-red-200 text-red-600 hover:bg-red-50"
                  }`}
                >
                  <X className="w-3.5 h-3.5" />
                  Reject
                </button>
                <button
                  onClick={() => handleDelete(r._id)}
                  title="Delete request"
                  className="p-2 sm:p-1.5 border border-slate-300 text-slate-600 rounded-lg hover:bg-slate-100 min-h-[40px] min-w-[40px] sm:min-h-[34px] sm:min-w-[34px] flex items-center justify-center"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
